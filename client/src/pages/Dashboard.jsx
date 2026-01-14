import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';
import TaskCard from '../components/TaskCard';
import Reminders from '../components/Reminders';

const Dashboard = () => {
    const { user, updateUser } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all');

    const loadTasks = useCallback(async () => {
        try {
            const response = await tasksAPI.getUserTasks(user.id);
            setTasks(response.data.tasks);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load quests!');
        } finally {
            setLoading(false);
        }
    }, [user.id]);

    useEffect(() => {
        loadTasks();
    }, [loadTasks]);

    const handleDelete = async (taskId) => {
        if (!window.confirm('🗑️ Abandon this quest?')) return;
        
        try {
            await tasksAPI.deleteTask(taskId);
            setTasks(tasks.filter(t => t.id !== taskId));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete quest!');
        }
    };

    const handleComplete = async (task) => {
        try {
            const formData = new FormData();
            formData.append('status', 'completed');
            
            const response = await tasksAPI.updateTask(task.id, formData);
            
            setTasks(tasks.map(t => 
                t.id === task.id ? response.data.task : t
            ));

            if (response.data.expGained > 0) {
                updateUser({
                    ...user,
                    experience: user.experience + response.data.expGained,
                    level: Math.floor((user.experience + response.data.expGained) / 100) + 1
                });
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to complete quest!');
        }
    };

    const filteredTasks = tasks.filter(task => {
        if (filter === 'all') return true;
        if (filter === 'active') return task.status === 'active';
        if (filter === 'completed') return task.status === 'completed';
        return task.priority === filter;
    });

    const stats = {
        total: tasks.length,
        active: tasks.filter(t => t.status === 'active').length,
        completed: tasks.filter(t => t.status === 'completed').length
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner"></div>
                <p>Loading quest board...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <Reminders />
            
            <div className="dashboard-header">
                <div className="stats-panel">
                    <div className="stat-item">
                        <span className="stat-icon">📜</span>
                        <span className="stat-value">{stats.total}</span>
                        <span className="stat-label">Total Quests</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-icon">⚔️</span>
                        <span className="stat-value">{stats.active}</span>
                        <span className="stat-label">Active</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-icon">🏆</span>
                        <span className="stat-value">{stats.completed}</span>
                        <span className="stat-label">Completed</span>
                    </div>
                </div>

                <Link to="/task/new" className="btn btn-primary btn-new-quest">
                    ➕ New Quest
                </Link>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="filter-bar">
                <button 
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >All</button>
                <button 
                    className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
                    onClick={() => setFilter('active')}
                >Active</button>
                <button 
                    className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                    onClick={() => setFilter('completed')}
                >Completed</button>
                <span className="filter-divider">|</span>
                <button 
                    className={`filter-btn priority-common ${filter === 'common' ? 'active' : ''}`}
                    onClick={() => setFilter('common')}
                >Common</button>
                <button 
                    className={`filter-btn priority-rare ${filter === 'rare' ? 'active' : ''}`}
                    onClick={() => setFilter('rare')}
                >Rare</button>
                <button 
                    className={`filter-btn priority-epic ${filter === 'epic' ? 'active' : ''}`}
                    onClick={() => setFilter('epic')}
                >Epic</button>
                <button 
                    className={`filter-btn priority-legendary ${filter === 'legendary' ? 'active' : ''}`}
                    onClick={() => setFilter('legendary')}
                >Legendary</button>
            </div>

            <div className="tasks-grid">
                {filteredTasks.length === 0 ? (
                    <div className="empty-state">
                        <span className="empty-icon">🗺️</span>
                        <h3>No quests found!</h3>
                        <p>Start your adventure by creating a new quest.</p>
                        <Link to="/task/new" className="btn btn-primary">
                            Create First Quest
                        </Link>
                    </div>
                ) : (
                    filteredTasks.map(task => (
                        <TaskCard 
                            key={task.id} 
                            task={task}
                            onDelete={handleDelete}
                            onComplete={handleComplete}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default Dashboard;
