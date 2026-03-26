const { query } = require('../config/database');

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Sin I, O, 0, 1 para evitar confusiones

const generateTrackingCode = async () => {
  for (let attempt = 0; attempt < 10; attempt++) {
    let code = 'MAR-';
    for (let i = 0; i < 7; i++) {
      code += CHARS[Math.floor(Math.random() * CHARS.length)];
    }
    const { rows } = await query('SELECT id FROM reports WHERE tracking_code = $1', [code]);
    if (rows.length === 0) return code;
  }
  throw new Error('No se pudo generar un código de seguimiento único.');
};

module.exports = { generateTrackingCode };
