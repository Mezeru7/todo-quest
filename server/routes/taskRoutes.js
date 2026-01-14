const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/auth');
const upload = require('../config/multer');

// Все маршруты защищены авторизацией
router.use(authMiddleware);

// GET /api/tasks/reminders - Получить напоминания
router.get('/reminders', taskController.getReminders);

// GET /api/tasks/user/:id - Получить все задачи пользователя
router.get('/user/:id', taskController.getUserTasks);

// POST /api/tasks/user/:id - Создать задачу
router.post('/user/:id', upload.single('image'), taskController.createTask);

// GET /api/tasks/:id - Получить задачу по ID
router.get('/:id', taskController.getTaskById);

// PUT /api/tasks/:id - Обновить задачу
router.put('/:id', upload.single('image'), taskController.updateTask);

// DELETE /api/tasks/:id - Удалить задачу
router.delete('/:id', taskController.deleteTask);

module.exports = router;
