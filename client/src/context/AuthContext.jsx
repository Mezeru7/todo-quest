import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('questToken');
        const savedUser = localStorage.getItem('questUser');
        
        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
            // Проверяем актуальность токена
            authAPI.getProfile()
                .then(res => {
                    setUser(res.data.user);
                    localStorage.setItem('questUser', JSON.stringify(res.data.user));
                })
                .catch(() => {
                    logout();
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        const response = await authAPI.login({ email, password });
        const { token, user } = response.data;
        
        localStorage.setItem('questToken', token);
        localStorage.setItem('questUser', JSON.stringify(user));
        setUser(user);
        
        return response.data;
    };

    const register = async (username, email, password) => {
        const response = await authAPI.register({ username, email, password });
        return response.data;
    };

    const logout = () => {
        localStorage.removeItem('questToken');
        localStorage.removeItem('questUser');
        setUser(null);
    };

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem('questUser', JSON.stringify(updatedUser));
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
