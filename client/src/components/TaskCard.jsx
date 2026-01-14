import React from 'react';
import { Link } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const TaskCard = ({ task, onDelete, onComplete }) => {
    const priorityIcons = {
        common: '⚪',
        rare: '🔵',
        epic: '🟣',
        legendary: '🟡'
    };

    const priorityLabels = {
        common: 'Common',
        rare: 'Rare',
        epic: 'Epic',
        legendary: 'Legendary'
    };

    const formatDate = (dateString) => {
        if (!dateString) return null;
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const isOverdue = task.reminder_date && new Date(task.reminder_date) < new Date() && task.status === 'active';

    return (
        <div className={`task-card priority-${task.priority} ${task.status === 'completed' ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}>
            <div className="task-header">
                <span className={`priority-badge priority-${task.priority}`}>
                    {priorityIcons[task.priority]} {priorityLabels[task.priority]}
                </span>
                <span className="exp-reward">+{task.experience_reward} XP</span>
            </div>

            {task.image && (
                <div className="task-image">
                    <img 
                        src={`${API_URL}/uploads/${task.image}`} 
                        alt={task.title}
                        onError={(e) => {
                            e.target.style.display = 'none';
                        }}
                    />
                </div>
            )}

            <div className="task-content">
                <h3 className="task-title">{task.title}</h3>
                {task.description && (
                    <p className="task-description">{task.description}</p>
                )}
            </div>

            {task.reminder_date && (
                <div className={`task-reminder ${isOverdue ? 'overdue' : ''}`}>
                    <span className="reminder-icon">{isOverdue ? '⚠️' : '🔔'}</span>
                    <span>{formatDate(task.reminder_date)}</span>
                </div>
            )}

            <div className="task-footer">
                {task.status === 'completed' ? (
                    <span className="status-badge completed">🏆 Completed</span>
                ) : (
                    <button 
                        className="btn btn-success btn-sm"
                        onClick={() => onComplete(task)}
                    >
                        ✓ Complete
                    </button>
                )}

                <div className="task-actions">
                    <Link 
                        to={`/task/edit/${task.id}`} 
                        className="btn btn-secondary btn-sm"
                    >
                        ✏️ Edit
                    </Link>
                    <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => onDelete(task.id)}
                    >
                        🗑️
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TaskCard;
