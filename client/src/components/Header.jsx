import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getExpProgress = () => {
        if (!user) return 0;
        return (user.experience % 100);
    };

    return (
        <header className="header">
            <div className="header-container">
                <Link to="/" className="logo">
                    <span className="logo-icon">⚔️</span>
                    <span className="logo-text">To Do Quest</span>
                </Link>

                {user && (
                    <div className="user-panel">
                        <div className="user-stats">
                            <div className="user-level">
                                <span className="level-badge">LVL {user.level}</span>
                                <span className="username">{user.username}</span>
                            </div>
                            <div className="exp-bar">
                                <div 
                                    className="exp-fill" 
                                    style={{ width: `${getExpProgress()}%` }}
                                ></div>
                                <span className="exp-text">{user.experience} XP</span>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="btn-logout">
                            🚪 Logout
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
