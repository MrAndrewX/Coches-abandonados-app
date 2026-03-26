const crypto = require('crypto');
const { query } = require('../config/database');

const hashIp = (ip) => {
  if (!ip) return null;
  return crypto.createHash('sha256').update(ip + process.env.JWT_SECRET).digest('hex');
};

const logAudit = async ({ officerId = null, action, resourceType = null, resourceId = null, details = {}, req = null }) => {
  try {
    const ip = req ? (req.ip || req.connection?.remoteAddress) : null;
    const userAgent = req ? req.get('User-Agent') : null;
    await query(
      `INSERT INTO audit_log (officer_id, action, resource_type, resource_id, details, ip_hash, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [officerId, action, resourceType, resourceId || null, JSON.stringify(details), hashIp(ip), userAgent?.substring(0, 500)]
    );
  } catch (err) {
    // El log de auditoría nunca debe interrumpir el flujo principal
    console.error('Error escribiendo log de auditoría:', err.message);
  }
};

module.exports = { logAudit, hashIp };
