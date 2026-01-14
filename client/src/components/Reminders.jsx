import React, { useState, useEffect } from 'react';
import { tasksAPI } from '../services/api';

const Reminders = () => {
    const [reminders, setReminders] = useState([]);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const loadReminders = async () => {
            try {
                const response = await tasksAPI.getReminders();
                setReminders(response.data.reminders);
            } catch (err) {
                console.error('Failed to load reminders');
            }
        };

        loadReminders();
        
        // Обновляем каждые 5 минут
        const interval = setInterval(loadReminders, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    if (reminders.length === 0 || !visible) return null;

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = date - now;
        
        if (diff < 0) return 'Overdue!';
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        
        if (hours > 0) return `in ${hours}h ${minutes}m`;
        return `in ${minutes}m`;
    };

    return (
        <div className="reminders-panel">
            <div className="reminders-header">
                <h3>🔔 Upcoming Reminders</h3>
                <button 
                    className="btn-close"
                    onClick={() => setVisible(false)}
                >×</button>
            </div>
            <div className="reminders-list">
                {reminders.slice(0, 5).map(reminder => (
                    <div key={reminder.id} className={`reminder-item priority-${reminder.priority}`}>
                        <span className="reminder-title">{reminder.title}</span>
                        <span className="reminder-time">{formatTime(reminder.reminder_date)}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Reminders;
