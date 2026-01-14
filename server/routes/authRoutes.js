const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// POST /api/auth/register - Регистрация
router.post('/register', authController.register);

// POST /api/auth/login - Вход
router.post('/login', authController.login);

// GET /api/auth/profile - Профиль (защищенный)
router.get('/profile', authMiddleware, authController.getProfile);

module.exports = router;
