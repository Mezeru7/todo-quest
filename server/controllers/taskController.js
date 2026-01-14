const db = require('../config/database');
const fs = require('fs');
const path = require('path');

const taskController = {
    // Получить все задачи пользователя
    getUserTasks: async (req, res) => {
        try {
            const userId = req.params.id;

            // Проверка доступа
            if (parseInt(userId) !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: '🛡️ You cannot view other heroes quests!'
                });
            }

            const [tasks] = await db.query(
                `SELECT * FROM tasks WHERE user_id = ? ORDER BY 
                 CASE priority 
                    WHEN 'legendary' THEN 1 
                    WHEN 'epic' THEN 2 
                    WHEN 'rare' THEN 3 
                    ELSE 4 
                 END, created_at DESC`,
                [userId]
            );

            res.json({
                success: true,
                message: `📜 Found ${tasks.length} quests!`,
                tasks
            });

        } catch (error) {
            console.error('Get tasks error:', error);
            res.status(500).json({
                success: false,
                message: '💀 Failed to load quest board!'
            });
        }
    },

    // Создать новую задачу
    createTask: async (req, res) => {
        try {
            const userId = req.params.id;
            const { title, description, priority, reminder_date } = req.body;

            if (parseInt(userId) !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: '🛡️ You cannot create quests for other heroes!'
                });
            }

            if (!title) {
                return res.status(400).json({
                    success: false,
                    message: '⚠️ Quest title is required!'
                });
            }

            // Расчет награды опыта по приоритету
            const expRewards = {
                'common': 10,
                'rare': 25,
                'epic': 50,
                'legendary': 100
            };

            const image = req.file ? req.file.filename : null;
            const taskPriority = priority || 'common';
            const expReward = expRewards[taskPriority] || 10;

            const [result] = await db.query(
                `INSERT INTO tasks (user_id, title, description, image, priority, reminder_date, experience_reward) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [userId, title, description, image, taskPriority, reminder_date || null, expReward]
            );

            const [newTask] = await db.query('SELECT * FROM tasks WHERE id = ?', [result.insertId]);

            res.status(201).json({
                success: true,
                message: '🎯 New quest added to your board!',
                task: newTask[0]
            });

        } catch (error) {
            console.error('Create task error:', error);
            res.status(500).json({
                success: false,
                message: '💀 Failed to create quest!'
            });
        }
    },

    // Получить задачу по ID
    getTaskById: async (req, res) => {
        try {
            const taskId = req.params.id;

            const [tasks] = await db.query(
                'SELECT * FROM tasks WHERE id = ?',
                [taskId]
            );

            if (tasks.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: '👻 Quest not found!'
                });
            }

            const task = tasks[0];

            if (task.user_id !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: '🛡️ This quest belongs to another hero!'
                });
            }

            res.json({
                success: true,
                task
            });

        } catch (error) {
            console.error('Get task error:', error);
            res.status(500).json({
                success: false,
                message: '💀 Failed to load quest details!'
            });
        }
    },

    // Обновить задачу
    updateTask: async (req, res) => {
        try {
            const taskId = req.params.id;
            const { title, description, priority, status, reminder_date } = req.body;

            // Проверка существования задачи
            const [existingTasks] = await db.query(
                'SELECT * FROM tasks WHERE id = ?',
                [taskId]
            );

            if (existingTasks.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: '👻 Quest not found!'
                });
            }

            const task = existingTasks[0];

            if (task.user_id !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: '🛡️ This quest belongs to another hero!'
                });
            }

            // Обработка изображения
            let image = task.image;
            if (req.file) {
                // Удаление старого изображения
                if (task.image) {
                    const oldImagePath = path.join(__dirname, '../uploads', task.image);
                    if (fs.existsSync(oldImagePath)) {
                        fs.unlinkSync(oldImagePath);
                    }
                }
                image = req.file.filename;
            }

            // Если задача выполнена - начисляем опыт
            let expGained = 0;
            if (status === 'completed' && task.status !== 'completed') {
                expGained = task.experience_reward;
                await db.query(
                    'UPDATE users SET experience = experience + ? WHERE id = ?',
                    [expGained, req.user.id]
                );

                // Проверка повышения уровня (каждые 100 опыта)
                const [userData] = await db.query('SELECT experience FROM users WHERE id = ?', [req.user.id]);
                const newLevel = Math.floor(userData[0].experience / 100) + 1;
                await db.query('UPDATE users SET level = ? WHERE id = ?', [newLevel, req.user.id]);
            }

            await db.query(
                `UPDATE tasks SET title = ?, description = ?, image = ?, priority = ?, status = ?, reminder_date = ? WHERE id = ?`,
                [
                    title || task.title,
                    description !== undefined ? description : task.description,
                    image,
                    priority || task.priority,
                    status || task.status,
                    reminder_date !== undefined ? reminder_date : task.reminder_date,
                    taskId
                ]
            );

            const [updatedTask] = await db.query('SELECT * FROM tasks WHERE id = ?', [taskId]);

            res.json({
                success: true,
                message: status === 'completed' 
                    ? `🏆 Quest completed! +${expGained} XP earned!` 
                    : '✨ Quest updated successfully!',
                task: updatedTask[0],
                expGained
            });

        } catch (error) {
            console.error('Update task error:', error);
            res.status(500).json({
                success: false,
                message: '💀 Failed to update quest!'
            });
        }
    },

    // Удалить задачу
    deleteTask: async (req, res) => {
        try {
            const taskId = req.params.id;

            const [tasks] = await db.query(
                'SELECT * FROM tasks WHERE id = ?',
                [taskId]
            );

            if (tasks.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: '👻 Quest not found!'
                });
            }

            const task = tasks[0];

            if (task.user_id !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: '🛡️ This quest belongs to another hero!'
                });
            }

            // Удаление изображения
            if (task.image) {
                const imagePath = path.join(__dirname, '../uploads', task.image);
                if (fs.existsSync(imagePath)) {
                    fs.unlinkSync(imagePath);
                }
            }

            await db.query('DELETE FROM tasks WHERE id = ?', [taskId]);

            res.json({
                success: true,
                message: '🗑️ Quest abandoned and removed from board!'
            });

        } catch (error) {
            console.error('Delete task error:', error);
            res.status(500).json({
                success: false,
                message: '💀 Failed to delete quest!'
            });
        }
    },

    // Получить напоминания
    getReminders: async (req, res) => {
        try {
            const [reminders] = await db.query(
                `SELECT * FROM tasks 
                 WHERE user_id = ? 
                 AND reminder_date IS NOT NULL 
                 AND reminder_date <= DATE_ADD(NOW(), INTERVAL 24 HOUR)
                 AND status = 'active'
                 ORDER BY reminder_date ASC`,
                [req.user.id]
            );

            res.json({
                success: true,
                message: `🔔 You have ${reminders.length} upcoming reminders!`,
                reminders
            });

        } catch (error) {
            console.error('Get reminders error:', error);
            res.status(500).json({
                success: false,
                message: '💀 Failed to load reminders!'
            });
        }
    }
};

module.exports = taskController;
