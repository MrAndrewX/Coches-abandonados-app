const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { publicLimiter, uploadLimiter } = require('../middleware/rateLimiter');
const { verifyToken, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createReport, trackReport, listReports,
  getReport, updateReport, getStats, anonymizeOldReports,
} = require('../controllers/reportController');

// Rutas públicas (ciudadanos)
router.post('/',
  publicLimiter,
  uploadLimiter,
  upload.array('photos', 5),
  [
    body('locationDescription').trim().notEmpty().withMessage('La ubicación es obligatoria.')
      .isLength({ max: 500 }).withMessage('Descripción demasiado larga.'),
    body('gdprConsent').custom(v => v === 'true' || v === true).withMessage('Debe aceptar la política de privacidad.'),
    body('licensePlate').optional().trim().isLength({ max: 20 }),
    body('vehicleDescription').optional().trim().isLength({ max: 1000 }),
    body('reporterEmail').optional({ checkFalsy: true }).isEmail().normalizeEmail(),
    body('reporterPhone').optional().trim().isLength({ max: 20 }),
    body('reporterName').optional().trim().isLength({ max: 100 }),
    body('latitude').optional({ checkFalsy: true }).isFloat({ min: -90, max: 90 }),
    body('longitude').optional({ checkFalsy: true }).isFloat({ min: -180, max: 180 }),
  ],
  createReport
);

router.get('/track/:code', publicLimiter, trackReport);

// Rutas protegidas (policías)
router.get('/stats', verifyToken, getStats);
router.get('/', verifyToken, listReports);
router.get('/:id', verifyToken, getReport);
router.patch('/:id', verifyToken, [
  body('status').optional().isIn(['pending', 'reviewing', 'resolved', 'closed', 'invalid']),
  body('officerNotes').optional().trim().isLength({ max: 5000 }),
  body('resolutionNotes').optional().trim().isLength({ max: 2000 }),
], updateReport);

// GDPR: tarea de anonimización (solo admin)
router.post('/gdpr/anonymize', verifyToken, requireAdmin, anonymizeOldReports);

module.exports = router;
