const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
require('dotenv').config();

const authController = {
    // Регистрация нового героя
    register: async (req, res) => {
        try {
            const { username, email, password } = req.body;

            // Валидация
            if (!username || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: '⚠️ All fields are required to create a hero!'
                });
            }

            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: '🔐 Password must be at least 6 characters!'
                });
            }

            // Проверка существующего пользователя
            const [existingUsers] = await db.query(
                'SELECT id FROM users WHERE email = ?',
                [email]
            );

            if (existingUsers.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: '👤 A hero with this email already exists!'
                });
            }

            // Хеширование пароля
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);

            // Создание пользователя
            const [result] = await db.query(
                'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
                [username, email, hashedPassword]
            );

            res.status(201).json({
                success: true,
                message: '🎉 Welcome, brave hero! Your journey begins now!',
                userId: result.insertId
            });

        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({
                success: false,
                message: '💀 The dark forces prevented registration. Try again!'
            });
        }
    },

    // Вход в систему
    login: async (req, res) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: '⚠️ Email and password are required!'
                });
            }

            // Поиск пользователя
            const [users] = await db.query(
                'SELECT * FROM users WHERE email = ?',
                [email]
            );

            if (users.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: '👻 Hero not found! Check your credentials.'
                });
            }

            const user = users[0];

            // Проверка пароля
            const isValidPassword = await bcrypt.compare(password, user.password);

            if (!isValidPassword) {
                return res.status(401).json({
                    success: false,
                    message: '🔐 Wrong password! The gates remain closed.'
                });
            }

            // Генерация JWT токена
            const token = jwt.sign(
                { 
                    id: user.id, 
                    email: user.email,
                    username: user.username 
                },
                process.env.JWT_SECRET || 'quest_secret_key',
                { expiresIn: '24h' }
            );

            res.json({
                success: true,
                message: `⚔️ Welcome back, ${user.username}! Ready for new quests?`,
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    level: user.level,
                    experience: user.experience,
                    avatar: user.avatar
                }
            });

        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({
                success: false,
                message: '💀 Login failed. The server is under attack!'
            });
        }
    },

    // Получение профиля
    getProfile: async (req, res) => {
        try {
            const [users] = await db.query(
                'SELECT id, username, email, level, experience, avatar, created_at FROM users WHERE id = ?',
                [req.user.id]
            );

            if (users.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: '👻 Hero not found!'
                });
            }

            res.json({
                success: true,
                user: users[0]
            });

        } catch (error) {
            console.error('Profile error:', error);
            res.status(500).json({
                success: false,
                message: '💀 Failed to load hero profile!'
            });
        }
    }
};

module.exports = authController;
