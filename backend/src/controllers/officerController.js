const bcrypt = require('bcryptjs');
const { query } = require('../config/database');
const { logAudit } = require('../utils/auditLogger');
const { validationResult } = require('express-validator');

// GET /api/officers — solo admin
const listOfficers = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, name, badge_number, email, role, is_active, totp_enabled, last_login_at, created_at
       FROM officers ORDER BY name ASC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/officers/me — perfil propio
const getMe = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, name, badge_number, email, role, is_active, totp_enabled, last_login_at, created_at
       FROM officers WHERE id = $1`,
      [req.officer.id]
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/officers — admin crea nuevo agente
const createOfficer = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, badgeNumber, email, password, role = 'officer' } = req.body;

    const { rows: existing } = await query(
      'SELECT id FROM officers WHERE email = $1 OR badge_number = $2',
      [email.toLowerCase(), badgeNumber.toUpperCase()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Ya existe un agente con ese email o número de placa.' });
    }

    const hash = await bcrypt.hash(password, 12);
    const { rows } = await query(
      `INSERT INTO officers (name, badge_number, email, password_hash, role, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, badge_number, email, role, is_active, created_at`,
      [name.trim(), badgeNumber.toUpperCase().trim(), email.toLowerCase().trim(), hash, role, req.officer.id]
    );

    await logAudit({
      officerId: req.officer.id,
      action: 'officer.create',
      resourceType: 'officer',
      resourceId: rows[0].id,
      details: { name, badgeNumber, email, role },
      req,
    });

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/officers/:id — admin modifica agente
const updateOfficer = async (req, res, next) => {
  try {
    const { name, role, isActive } = req.body;
    const { id } = req.params;

    // Un agente no puede desactivarse a sí mismo
    if (isActive === false && id === req.officer.id) {
      return res.status(400).json({ error: 'No puedes desactivar tu propia cuenta.' });
    }

    const updates = [];
    const params = [];
    if (name !== undefined) { params.push(name.trim()); updates.push(`name = $${params.length}`); }
    if (role !== undefined) { params.push(role); updates.push(`role = $${params.length}`); }
    if (isActive !== undefined) { params.push(isActive); updates.push(`is_active = $${params.length}`); }

    if (updates.length === 0) return res.status(400).json({ error: 'No hay campos para actualizar.' });

    params.push(id);
    const { rows } = await query(
      `UPDATE officers SET ${updates.join(', ')} WHERE id = $${params.length}
       RETURNING id, name, badge_number, email, role, is_active, totp_enabled`,
      params
    );
    if (!rows[0]) return res.status(404).json({ error: 'Agente no encontrado.' });

    await logAudit({
      officerId: req.officer.id,
      action: 'officer.update',
      resourceType: 'officer',
      resourceId: id,
      details: { changes: { name, role, isActive } },
      req,
    });

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// GET /api/officers/audit — log de auditoría para admin
const getAuditLog = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, officerId } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = '';

    if (officerId) {
      params.push(officerId);
      where = `WHERE al.officer_id = $${params.length}`;
    }

    params.push(parseInt(limit));
    params.push(offset);

    const { rows } = await query(
      `SELECT al.id, al.action, al.resource_type, al.resource_id, al.details,
              al.created_at, o.name AS officer_name, o.badge_number
       FROM audit_log al
       LEFT JOIN officers o ON o.id = al.officer_id
       ${where}
       ORDER BY al.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

module.exports = { listOfficers, getMe, createOfficer, updateOfficer, getAuditLog };
