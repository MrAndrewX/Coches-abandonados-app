const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const { listOfficers, getMe, createOfficer, updateOfficer, getAuditLog } = require('../controllers/officerController');

router.get('/me', verifyToken, getMe);
router.get('/audit', verifyToken, requireAdmin, getAuditLog);
router.get('/', verifyToken, requireAdmin, listOfficers);

router.post('/', verifyToken, requireAdmin, [
  body('name').trim().notEmpty().isLength({ max: 100 }).withMessage('Nombre requerido.'),
  body('badgeNumber').trim().notEmpty().isLength({ max: 20 }).withMessage('Número de placa requerido.'),
  body('email').isEmail().normalizeEmail().withMessage('Email válido requerido.'),
  body('password').isLength({ min: 10 }).withMessage('Contraseña mínimo 10 caracteres.'),
  body('role').optional().isIn(['admin', 'officer']),
], createOfficer);

router.patch('/:id', verifyToken, requireAdmin, [
  body('name').optional().trim().isLength({ max: 100 }),
  body('role').optional().isIn(['admin', 'officer']),
  body('isActive').optional().isBoolean(),
], updateOfficer);

module.exports = router;
