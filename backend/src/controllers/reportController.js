const { query } = require('../config/database');
const { generateTrackingCode } = require('../utils/trackingCode');
const { logAudit, hashIp } = require('../utils/auditLogger');
const { validationResult } = require('express-validator');
const path = require('path');

// POST /api/reports — ciudadano crea denuncia
const createReport = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      licensePlate, vehicleDescription, locationDescription,
      latitude, longitude, address,
      reporterName, reporterPhone, reporterEmail,
      gdprConsent,
    } = req.body;

    if (!gdprConsent || gdprConsent === 'false') {
      return res.status(400).json({ error: 'Debe aceptar la política de privacidad para enviar una denuncia.' });
    }

    const photoUrls = req.files ? req.files.map(f => {
      const rel = path.relative(process.env.UPLOAD_PATH || './uploads', f.path);
      return rel.replace(/\\/g, '/');
    }) : [];

    const trackingCode = await generateTrackingCode();
    const retentionDays = parseInt(process.env.DATA_RETENTION_DAYS || 1825);
    const anonymizeAt = new Date(Date.now() + retentionDays * 24 * 60 * 60 * 1000);
    const ip = req.ip || req.connection?.remoteAddress;

    const { rows } = await query(
      `INSERT INTO reports (
        tracking_code, license_plate, vehicle_description, location_description,
        latitude, longitude, address, photo_urls,
        reporter_name, reporter_phone, reporter_email,
        gdpr_consent, gdpr_consent_at, gdpr_ip_hash,
        data_anonymize_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW(),$13,$14)
      RETURNING id, tracking_code, status, created_at`,
      [
        trackingCode,
        licensePlate?.toUpperCase().trim() || null,
        vehicleDescription?.trim() || null,
        locationDescription.trim(),
        latitude ? parseFloat(latitude) : null,
        longitude ? parseFloat(longitude) : null,
        address?.trim() || null,
        photoUrls.length > 0 ? photoUrls : null,
        reporterName?.trim() || null,
        reporterPhone?.trim() || null,
        reporterEmail?.trim().toLowerCase() || null,
        true,
        hashIp(ip),
        anonymizeAt,
      ]
    );

    await logAudit({ action: 'report.create', resourceType: 'report', resourceId: rows[0].id, details: { trackingCode }, req });

    res.status(201).json({
      message: 'Denuncia registrada correctamente.',
      trackingCode: rows[0].tracking_code,
      status: rows[0].status,
      createdAt: rows[0].created_at,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/track/:code — seguimiento ciudadano (info pública mínima)
const trackReport = async (req, res, next) => {
  try {
    const { code } = req.params;
    const { rows } = await query(
      `SELECT tracking_code, status, vehicle_description, location_description,
              address, license_plate, created_at, updated_at, resolved_at, resolution_notes
       FROM reports WHERE tracking_code = $1`,
      [code.toUpperCase().trim()]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Código de seguimiento no encontrado.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// GET /api/reports — policías ven todas las denuncias
const listReports = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = [];

    if (status) { params.push(status); where.push(`r.status = $${params.length}`); }
    if (search) {
      params.push(`%${search}%`);
      where.push(`(r.license_plate ILIKE $${params.length} OR r.location_description ILIKE $${params.length} OR r.tracking_code ILIKE $${params.length})`);
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    params.push(parseInt(limit));
    params.push(offset);

    const { rows } = await query(
      `SELECT r.id, r.tracking_code, r.license_plate, r.vehicle_description,
              r.location_description, r.address, r.latitude, r.longitude,
              r.status, r.photo_urls, r.created_at, r.updated_at,
              r.reporter_name, r.reporter_phone, r.reporter_email,
              o.name AS assigned_officer_name, o.badge_number AS assigned_officer_badge
       FROM reports r
       LEFT JOIN officers o ON o.id = r.assigned_to
       ${whereClause}
       ORDER BY r.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const countParams = params.slice(0, params.length - 2);
    const { rows: countRows } = await query(
      `SELECT COUNT(*) FROM reports r ${whereClause}`,
      countParams
    );

    res.json({
      reports: rows,
      total: parseInt(countRows[0].count),
      page: parseInt(page),
      pages: Math.ceil(parseInt(countRows[0].count) / parseInt(limit)),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/:id — detalle completo para policías
const getReport = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT r.*, o.name AS assigned_officer_name, o.badge_number AS assigned_officer_badge,
              o.email AS assigned_officer_email
       FROM reports r
       LEFT JOIN officers o ON o.id = r.assigned_to
       WHERE r.id = $1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Denuncia no encontrada.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/reports/:id — actualizar estado/notas
const updateReport = async (req, res, next) => {
  try {
    const { status, officerNotes, resolutionNotes, assignedTo } = req.body;
    const { id } = req.params;

    const { rows: current } = await query('SELECT status FROM reports WHERE id = $1', [id]);
    if (!current[0]) return res.status(404).json({ error: 'Denuncia no encontrada.' });

    const updates = [];
    const params = [];

    if (status) {
      params.push(status); updates.push(`status = $${params.length}`);
      if (status === 'resolved') {
        updates.push('resolved_at = NOW()');
      }
    }
    if (officerNotes !== undefined) { params.push(officerNotes); updates.push(`officer_notes = $${params.length}`); }
    if (resolutionNotes !== undefined) { params.push(resolutionNotes); updates.push(`resolution_notes = $${params.length}`); }
    if (assignedTo !== undefined) { params.push(assignedTo || null); updates.push(`assigned_to = $${params.length}`); }

    if (updates.length === 0) return res.status(400).json({ error: 'No hay campos para actualizar.' });

    params.push(id);
    const { rows } = await query(
      `UPDATE reports SET ${updates.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params
    );

    await logAudit({
      officerId: req.officer.id,
      action: 'report.update',
      resourceType: 'report',
      resourceId: id,
      details: { previousStatus: current[0].status, newStatus: status, assignedTo },
      req,
    });

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/stats — estadísticas para dashboard
const getStats = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT
        COUNT(*) FILTER (WHERE status = 'pending') AS pending,
        COUNT(*) FILTER (WHERE status = 'reviewing') AS reviewing,
        COUNT(*) FILTER (WHERE status = 'resolved') AS resolved,
        COUNT(*) FILTER (WHERE status = 'closed') AS closed,
        COUNT(*) FILTER (WHERE status = 'invalid') AS invalid,
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') AS last_7_days,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') AS last_30_days
       FROM reports`
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/reports/anonymize — tarea GDPR: anonimizar denuncias antiguas
const anonymizeOldReports = async (req, res, next) => {
  try {
    const { rows } = await query(
      `UPDATE reports SET
        reporter_name = NULL, reporter_phone = NULL, reporter_email = NULL,
        gdpr_ip_hash = NULL, data_anonymize_at = NULL
       WHERE data_anonymize_at IS NOT NULL AND data_anonymize_at <= NOW()
       AND reporter_name IS NOT NULL OR reporter_phone IS NOT NULL OR reporter_email IS NOT NULL
       RETURNING id`
    );
    await logAudit({ officerId: req.officer.id, action: 'gdpr.anonymize_batch', details: { count: rows.length }, req });
    res.json({ message: `${rows.length} denuncias anonimizadas correctamente.`, count: rows.length });
  } catch (err) {
    next(err);
  }
};

module.exports = { createReport, trackReport, listReports, getReport, updateReport, getStats, anonymizeOldReports };
