require('dotenv').config();
const app = require('./app');
const { pool } = require('./config/database');

const PORT = process.env.PORT || 3001;

const start = async () => {
  try {
    // Verificar conexión a la base de datos
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    console.log('✅ Conexión a PostgreSQL establecida.');

    app.listen(PORT, () => {
      console.log(`🚔 Servidor Policia Local Marratxí escuchando en puerto ${PORT}`);
      console.log(`   Entorno: ${process.env.NODE_ENV || 'development'}`);
      console.log(`   GDPR: Retención de datos = ${process.env.DATA_RETENTION_DAYS || 1825} días`);
    });
  } catch (err) {
    console.error('❌ Error al iniciar el servidor:', err.message);
    process.exit(1);
  }
};

start();
