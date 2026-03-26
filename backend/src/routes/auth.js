const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { loginLimiter } = require('../middleware/rateLimiter');
const { verifyToken, requireAdmin } = require('../middleware/auth');
const {
  login, refresh, logout,
  setup2FA, verify2FA, disable2FA, changePassword,
} = require('../controllers/authController');

const passwordRules = body('newPassword')
  .isLength({ min: 10 }).withMessage('La contraseña debe tener al menos 10 caracteres.')
  .matches(/[A-Z]/).withMessage('Debe contener al menos una mayúscula.')
  .matches(/[a-z]/).withMessage('Debe contener al menos una minúscula.')
  .matches(/[0-9]/).withMessage('Debe contener al menos un número.')
  .matches(/[^A-Za-z0-9]/).withMessage('Debe contener al menos un carácter especial.');

router.post('/login', loginLimiter, [
  body('email').isEmail().normalizeEmail().withMessage('Email inválido.'),
  body('password').notEmpty().withMessage('Contraseña requerida.'),
], login);

router.post('/refresh', refresh);
router.post('/logout', verifyToken, logout);

router.get('/2fa/setup', verifyToken, setup2FA);
router.post('/2fa/verify', verifyToken, [
  body('totpCode').isLength({ min: 6, max: 6 }).isNumeric().withMessage('El código TOTP debe tener 6 dígitos.'),
], verify2FA);
router.post('/2fa/disable/:officerId?', verifyToken, requireAdmin, disable2FA);

router.post('/change-password', verifyToken, [
  body('currentPassword').notEmpty(),
  passwordRules,
], changePassword);

module.exports = router;
