import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const TaskForm = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const { user } = useAuth();
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('common');
    const [reminderDate, setReminderDate] = useState('');
    const [image, setImage] = useState(null);
    const [currentImage, setCurrentImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit) {
            loadTask();
        }
    }, [id]);

    const loadTask = async () => {
        try {
            const response = await tasksAPI.getTask(id);
            const task = response.data.task;
            setTitle(task.title);
            setDescription(task.description || '');
            setPriority(task.priority);
            if (task.reminder_date) {
                const date = new Date(task.reminder_date);
                setReminderDate(date.toISOString().slice(0, 16));
            }
            if (task.image) {
                setCurrentImage(task.image);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load quest!');
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError('📦 Image too large! Maximum 5MB.');
                return;
            }
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!title.trim()) {
            setError('⚠️ Quest title is required!');
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            formData.append('priority', priority);
            if (reminderDate) {
                formData.append('reminder_date', reminderDate);
            }
            if (image) {
                formData.append('image', image);
            }

            if (isEdit) {
                await tasksAPI.updateTask(id, formData);
            } else {
                await tasksAPI.createTask(user.id, formData);
            }

            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save quest!');
        } finally {
            setLoading(false);
        }
    };

    const expRewards = {
        common: 10,
        rare: 25,
        epic: 50,
        legendary: 100
    };

    return (
        <div className="task-form-page">
            <div className="task-form-card">
                <div className="form-header">
                    <h1>{isEdit ? '✏️ Edit Quest' : '📜 New Quest'}</h1>
                    <p>{isEdit ? 'Modify your quest details' : 'Create a new adventure'}</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit} className="quest-form">
                    <div className="form-group">
                        <label htmlFor="title">🎯 Quest Title</label>
                        <input
                            type="text"
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="What needs to be done?"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">📝 Description</label>
                        <textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Quest details (optional)"
                            rows="4"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="priority">⚔️ Priority</label>
                            <select
                                id="priority"
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                            >
                                <option value="common">⚪ Common (+10 XP)</option>
                                <option value="rare">🔵 Rare (+25 XP)</option>
                                <option value="epic">🟣 Epic (+50 XP)</option>
                                <option value="legendary">🟡 Legendary (+100 XP)</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="reminder">🔔 Reminder</label>
                            <input
                                type="datetime-local"
                                id="reminder"
                                value={reminderDate}
                                onChange={(e) => setReminderDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="image">🖼️ Quest Image</label>
                        <div className="image-upload">
                            <input
                                type="file"
                                id="image"
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                            <label htmlFor="image" className="upload-label">
                                {preview || currentImage ? 'Change Image' : 'Choose Image'}
                            </label>
                        </div>
                        
                        {(preview || currentImage) && (
                            <div className="image-preview">
                                <img 
                                    src={preview || `${API_URL}/uploads/${currentImage}`} 
                                    alt="Preview" 
                                />
                                {preview && (
                                    <button 
                                        type="button"
                                        className="btn-remove-image"
                                        onClick={() => {
                                            setImage(null);
                                            setPreview(null);
                                        }}
                                    >×</button>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="exp-preview">
                        <span>🏆 Reward: </span>
                        <span className={`exp-value priority-${priority}`}>
                            +{expRewards[priority]} XP
                        </span>
                    </div>

                    <div className="form-actions">
                        <button 
                            type="button" 
                            className="btn btn-secondary"
                            onClick={() => navigate('/')}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading 
                                ? '⏳ Saving...' 
                                : isEdit ? '💾 Update Quest' : '✨ Create Quest'
                            }
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskForm;
