import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Интерцептор для добавления токена
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('questToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Интерцептор для обработки ошибок
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('questToken');
            localStorage.removeItem('questUser');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile')
};

// Tasks API
export const tasksAPI = {
    getUserTasks: (userId) => api.get(`/tasks/user/${userId}`),
    createTask: (userId, formData) => api.post(`/tasks/user/${userId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getTask: (taskId) => api.get(`/tasks/${taskId}`),
    updateTask: (taskId, formData) => api.put(`/tasks/${taskId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    deleteTask: (taskId) => api.delete(`/tasks/${taskId}`),
    getReminders: () => api.get('/tasks/reminders')
};

export default api;
