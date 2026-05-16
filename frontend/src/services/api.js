import axios from 'axios';

const api = axios.create({
  baseURL: 'https://ai-resume-platform-bk13.onrender.com/api',
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
};

// User
export const userAPI = {
  updateProfile: (data) => api.put('/users/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changePassword: (data) => api.put('/users/change-password', data),
  deleteAccount: () => api.delete('/users/account'),
};

// Resume
export const resumeAPI = {
  getAll: () => api.get('/resume'),
  create: (data) => api.post('/resume', data),
  getOne: (id) => api.get(`/resume/${id}`),
  update: (id, data) => api.put(`/resume/${id}`, data),
  delete: (id) => api.delete(`/resume/${id}`),
  share: (id) => api.post(`/resume/${id}/share`),
  getPublic: (publicId) => api.get(`/resume/public/${publicId}`),
  duplicate: (id) => api.post(`/resume/${id}/duplicate`),
};

// AI
export const aiAPI = {
  analyzeResume: (data) => api.post('/ai/analyze-resume', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  generateContent: (data) => api.post('/ai/generate-content', data),
  generateQuestions: (data) => api.post('/ai/generate-questions', data),
  evaluateAnswer: (data) => api.post('/ai/evaluate-answer', data),
  chat: (data) => api.post('/ai/chat', data),
  createChatSession: (data) => api.post('/ai/chat/sessions', data),
  getChatSessions: () => api.get('/ai/chat/sessions'),
  getChatSession: (id) => api.get(`/ai/chat/sessions/${id}`),
};

// Interview
export const interviewAPI = {
  start: (data) => api.post('/interview', data),
  getAll: () => api.get('/interview'),
  getOne: (id) => api.get(`/interview/${id}`),
  submitAnswer: (id, data) => api.put(`/interview/${id}/answer`, data),
  complete: (id, data) => api.put(`/interview/${id}/complete`, data),
  delete: (id) => api.delete(`/interview/${id}`),
};

// Dashboard
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};

// Questions
export const questionsAPI = {
  getAll: (params) => api.get('/questions', { params }),
  getSaved: () => api.get('/questions/saved'),
  toggleSave: (id) => api.put(`/questions/${id}/save`),
  create: (data) => api.post('/questions', data),
  delete: (id) => api.delete(`/questions/${id}`),
};

// Admin
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleBan: (id) => api.put(`/admin/users/${id}/ban`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getAnalytics: () => api.get('/admin/analytics'),
  broadcast: (data) => api.post('/admin/notify', data),
};

// Notifications
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export default api;
