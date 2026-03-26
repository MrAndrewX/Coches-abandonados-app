const jwt = require('jsonwebtoken');
const { query } = require('../config/database');

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticación requerido.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { rows } = await query(
      'SELECT id, name, badge_number, email, role, is_active, totp_enabled FROM officers WHERE id = $1',
      [decoded.sub]
    );

    if (!rows[0] || !rows[0].is_active) {
      return res.status(401).json({ error: 'Agente no encontrado o cuenta desactivada.' });
    }

    req.officer = rows[0];
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Sesión expirada. Por favor, vuelve a iniciar sesión.', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ error: 'Token inválido.' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.officer || req.officer.role !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado. Se requieren privilegios de administrador.' });
  }
  next();
};

module.exports = { verifyToken, requireAdmin };
