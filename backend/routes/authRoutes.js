const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  register, login, logout, getMe, forgotPassword, resetPassword, verifyEmail,
} = require('../controllers/authController');
const { protect } = require('../middlewares/auth');
const { handleValidation, registerRules, loginRules } = require('../utils/validators');

// Stricter limiter for auth endpoints to slow down brute force / credential stuffing
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts, please try again later' },
});

router.post('/register', authLimiter, registerRules, handleValidation, register);
router.post('/login', authLimiter, loginRules, handleValidation, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/verify-email/:token', verifyEmail);

module.exports = router;
