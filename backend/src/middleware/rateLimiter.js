const rateLimit = require('express-rate-limit');

// Límite general para la API pública (denuncias)
const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 30,
  message: { error: 'Demasiadas solicitudes. Por favor, espera unos minutos antes de intentarlo de nuevo.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Límite estricto para login (protección contra ataques de fuerza bruta)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10,
  message: { error: 'Demasiados intentos de inicio de sesión. Cuenta bloqueada temporalmente por seguridad.' },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

// Límite para subida de archivos
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 20,
  message: { error: 'Límite de subida de archivos alcanzado. Inténtalo más tarde.' },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { publicLimiter, loginLimiter, uploadLimiter };
