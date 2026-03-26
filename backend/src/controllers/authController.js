const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const { query } = require('../config/database');
const { logAudit } = require('../utils/auditLogger');

const generateTokens = (officer) => {
  const accessToken = jwt.sign(
    { sub: officer.id, role: officer.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m', issuer: 'marratxi-policia' }
  );
  const refreshToken = crypto.randomBytes(48).toString('hex');
  return { accessToken, refreshToken };
};

const saveRefreshToken = async (officerId, refreshToken, req) => {
  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const { hashIp } = require('../utils/auditLogger');
  const ip = req ? (req.ip || req.connection?.remoteAddress) : null;
  await query(
    `INSERT INTO refresh_tokens (officer_id, token_hash, expires_at, ip_hash)
     VALUES ($1, $2, $3, $4)`,
    [officerId, tokenHash, expiresAt, hashIp(ip)]
  );
  return tokenHash;
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password, totpCode } = req.body;

    const { rows } = await query(
      'SELECT id, name, badge_number, email, password_hash, role, is_active, totp_enabled, totp_secret FROM officers WHERE email = $1',
      [email.trim().toLowerCase()]
    );

    const officer = rows[0];

    // Siempre comparar contraseña para evitar timing attacks
    const dummyHash = '$2a$12$invalidhashfortimingnormalization.....';
    const passwordMatch = officer
      ? await bcrypt.compare(password, officer.password_hash)
      : await bcrypt.compare(password, dummyHash);

    if (!officer || !passwordMatch || !officer.is_active) {
      await logAudit({ action: 'auth.login_failed', details: { email }, req });
      return res.status(401).json({ error: 'Credenciales incorrectas o cuenta desactivada.' });
    }

    // Verificar 2FA si está habilitado
    if (officer.totp_enabled) {
      if (!totpCode) {
        return res.status(200).json({ requireTotp: true, message: 'Se requiere código de autenticación de dos factores.' });
      }
      const verified = speakeasy.totp.verify({
        secret: officer.totp_secret,
        encoding: 'base32',
        token: totpCode,
        window: 2, // ±60 segundos de tolerancia
      });
      if (!verified) {
        await logAudit({ officerId: officer.id, action: 'auth.totp_failed', req });
        return res.status(401).json({ error: 'Código 2FA incorrecto o expirado.' });
      }
    }

    const { accessToken, refreshToken } = generateTokens(officer);
    await saveRefreshToken(officer.id, refreshToken, req);
    await query('UPDATE officers SET last_login_at = NOW() WHERE id = $1', [officer.id]);
    await logAudit({ officerId: officer.id, action: 'auth.login_success', req });

    res.json({
      accessToken,
      refreshToken,
      officer: {
        id: officer.id,
        name: officer.name,
        badgeNumber: officer.badge_number,
        email: officer.email,
        role: officer.role,
        totpEnabled: officer.totp_enabled,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/refresh
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'Refresh token requerido.' });

    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const { rows } = await query(
      `SELECT rt.officer_id, o.role, o.is_active FROM refresh_tokens rt
       JOIN officers o ON o.id = rt.officer_id
       WHERE rt.token_hash = $1 AND rt.expires_at > NOW() AND rt.revoked_at IS NULL`,
      [tokenHash]
    );

    if (!rows[0] || !rows[0].is_active) {
      return res.status(401).json({ error: 'Sesión inválida o expirada.' });
    }

    // Rotar el refresh token (one-time use)
    await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1', [tokenHash]);
    const officer = { id: rows[0].officer_id, role: rows[0].role };
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(officer);
    await saveRefreshToken(officer.id, newRefreshToken, req);

    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
      await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1', [tokenHash]);
    }
    await logAudit({ officerId: req.officer?.id, action: 'auth.logout', req });
    res.json({ message: 'Sesión cerrada correctamente.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/2fa/setup  — genera el secreto y QR
const setup2FA = async (req, res, next) => {
  try {
    const secret = speakeasy.generateSecret({
      name: `Policia Marratxí (${req.officer.email})`,
      issuer: 'Ajuntament Marratxí',
      length: 32,
    });

    // Guardamos el secreto aunque no esté habilitado aún (se activa al verificar)
    await query('UPDATE officers SET totp_secret = $1 WHERE id = $2', [secret.base32, req.officer.id]);

    const qrDataUrl = await qrcode.toDataURL(secret.otpauth_url);
    await logAudit({ officerId: req.officer.id, action: 'auth.2fa_setup_initiated', req });

    res.json({
      secret: secret.base32,
      qrCode: qrDataUrl,
      message: 'Escanea el código QR con tu aplicación autenticadora (Google Authenticator, Authy, etc.) y luego verifica con un código.',
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/2fa/verify — activa el 2FA
const verify2FA = async (req, res, next) => {
  try {
    const { totpCode } = req.body;
    const { rows } = await query('SELECT totp_secret FROM officers WHERE id = $1', [req.officer.id]);
    if (!rows[0]?.totp_secret) {
      return res.status(400).json({ error: 'Primero debes iniciar la configuración del 2FA.' });
    }

    const verified = speakeasy.totp.verify({
      secret: rows[0].totp_secret,
      encoding: 'base32',
      token: totpCode,
      window: 2,
    });

    if (!verified) {
      return res.status(400).json({ error: 'Código incorrecto. Asegúrate de que tu dispositivo tiene la hora correcta.' });
    }

    await query('UPDATE officers SET totp_enabled = TRUE WHERE id = $1', [req.officer.id]);
    await logAudit({ officerId: req.officer.id, action: 'auth.2fa_enabled', req });

    res.json({ message: 'Autenticación de dos factores activada correctamente.' });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/2fa/disable — solo admin puede deshabilitar 2FA de otro agente
const disable2FA = async (req, res, next) => {
  try {
    const targetId = req.params.officerId || req.officer.id;
    await query('UPDATE officers SET totp_enabled = FALSE, totp_secret = NULL WHERE id = $1', [targetId]);
    await logAudit({ officerId: req.officer.id, action: 'auth.2fa_disabled', resourceType: 'officer', resourceId: targetId, req });
    res.json({ message: '2FA desactivado correctamente.' });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/change-password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { rows } = await query('SELECT password_hash FROM officers WHERE id = $1', [req.officer.id]);
    const valid = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!valid) return res.status(400).json({ error: 'Contraseña actual incorrecta.' });

    const hash = await bcrypt.hash(newPassword, 12);
    await query('UPDATE officers SET password_hash = $1 WHERE id = $2', [hash, req.officer.id]);
    // Revocar todos los refresh tokens activos (forzar re-login)
    await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE officer_id = $1 AND revoked_at IS NULL', [req.officer.id]);
    await logAudit({ officerId: req.officer.id, action: 'auth.password_changed', req });

    res.json({ message: 'Contraseña actualizada. Por favor, inicia sesión de nuevo.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { login, refresh, logout, setup2FA, verify2FA, disable2FA, changePassword };
