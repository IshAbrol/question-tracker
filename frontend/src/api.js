import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
};

export const questionsAPI = {
  getFields: () => api.get('/questions/fields'),
  getQuestionsByField: (field, page = 1, per_page = 20) =>
    api.get('/questions/by-field', { params: { field, page, per_page } }),
};

export const progressAPI = {
  updateProgress: (questionId, isChecked) =>
    api.post('/progress/update', { question_id: questionId, is_checked: isChecked }),
  getStats: () => api.get('/progress/stats'),
};

export const adminAPI = {
  getAllUsers: () => api.get('/admin/users'),
  createUser: (username, password, role = 'user') =>
    api.post('/admin/users', { username, password }, { params: { role } }),
  updateUserRole: (userId, role) =>
    api.post(`/admin/users/${userId}/role`, { role }),
  getUserProgress: (userId) =>
    api.get(`/admin/users/${userId}/progress`),
  deleteUser: (userId) =>
    api.delete(`/admin/users/${userId}`),
};

export default api;
