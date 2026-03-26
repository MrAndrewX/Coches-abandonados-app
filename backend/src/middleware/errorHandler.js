const errorHandler = (err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] ERROR:`, err.message);

  // Errores de validación de multer
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'El archivo es demasiado grande. Máximo 10MB.' });
  }
  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({ error: 'Demasiados archivos. Máximo 5 fotos por denuncia.' });
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ error: 'Campo de archivo no esperado.' });
  }

  // No exponer detalles internos en producción
  if (process.env.NODE_ENV === 'production') {
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }

  return res.status(500).json({ error: err.message, stack: err.stack });
};

module.exports = errorHandler;
