const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статические файлы (загруженные изображения)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Маршруты
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Главная страница API
app.get('/api', (req, res) => {
    res.json({
        message: '⚔️ Welcome to To Do Quest API!',
        version: '1.0.0',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                profile: 'GET /api/auth/profile'
            },
            tasks: {
                getUserTasks: 'GET /api/tasks/user/:userId',
                createTask: 'POST /api/tasks/user/:userId',
                getTask: 'GET /api/tasks/:taskId',
                updateTask: 'PUT /api/tasks/:taskId',
                deleteTask: 'DELETE /api/tasks/:taskId',
                reminders: 'GET /api/tasks/reminders'
            }
        }
    });
});

// Обработка ошибок Multer
app.use((err, req, res, next) => {
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
            success: false,
            message: '📦 File too large! Maximum size is 5MB.'
        });
    }
    if (err.message) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
    next(err);
});

// 404 обработчик
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: '🗺️ Route not found! You wandered off the map.'
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`
    ⚔️  ═══════════════════════════════════════════ ⚔️
    
        🏰 TO DO QUEST SERVER IS RUNNING! 🏰
        
        🌐 Port: ${PORT}
        📡 API: http://localhost:${PORT}/api
        
        Ready to accept quests from brave heroes!
    
    ⚔️  ═══════════════════════════════════════════ ⚔️
    `);
});
