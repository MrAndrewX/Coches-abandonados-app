require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool } = require('./database');

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('🔧 Ejecutando migración de base de datos...');
    const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(sql);
    console.log('✅ Esquema creado correctamente.');

    // Crear admin inicial si no existe
    const { rows } = await client.query('SELECT COUNT(*) FROM officers');
    if (parseInt(rows[0].count) === 0) {
      const bcrypt = require('bcryptjs');
      const { v4: uuidv4 } = require('uuid');
      const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || 'Admin1234!';
      const hash = await bcrypt.hash(adminPassword, 12);
      await client.query(
        `INSERT INTO officers (id, name, badge_number, email, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, 'admin')`,
        [uuidv4(), 'Administrador Sistema', 'ADMIN-001', 'admin@policia.marratxi.es', hash]
      );
      console.log('✅ Usuario admin inicial creado.');
      console.log('   Email: admin@policia.marratxi.es');
      console.log(`   Password: ${adminPassword}`);
      console.log('   ⚠️  Cambia la contraseña en el primer inicio de sesión.');
    }

    console.log('🎉 Migración completada.');
  } catch (err) {
    console.error('❌ Error en la migración:', err);
    process.exit(1);
  } finally {
    client.release();
    pool.end();
  }
}

migrate();
