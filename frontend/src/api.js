import axios from 'axios';
import { getIdToken } from './firebase';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({ baseURL: BASE_URL });

// Inject Firebase ID token into every request
api.interceptors.request.use(async (config) => {
  const token = await getIdToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Unified error handler
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.error || err.response?.data?.detail || err.message;
    return Promise.reject(new Error(msg));
  }
);

// ─── Users ────────────────────────────────────────────────────────────────────
export const syncUser = () => api.post('/users/sync/');
export const getProfile = () => api.get('/users/profile/');
export const updateProfile = (data) => api.patch('/users/profile/', data);
export const getDashboardStats = () => api.get('/users/dashboard/');

// ─── Resumes ──────────────────────────────────────────────────────────────────
export const getResumes = () => api.get('/resumes/');
export const getResume = (id) => api.get(`/resumes/${id}/`);
export const getPrimaryResume = () => api.get('/resumes/primary/');
export const createResume = (data) => api.post('/resumes/', data);
export const updateResume = (id, data) => api.patch(`/resumes/${id}/`, data);
export const deleteResume = (id) => api.delete(`/resumes/${id}/`);
export const duplicateResume = (id) => api.post(`/resumes/${id}/duplicate/`);
export const setPrimaryResume = (id) => api.post(`/resumes/${id}/set-primary/`);
export const uploadResumePDF = (formData) =>
  api.post('/resumes/upload-pdf/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// ─── Analysis ─────────────────────────────────────────────────────────────────
export const analyzeResume = (data) => api.post('/analysis/analyze/', data);
export const atsKeywordMatch = (data) => api.post('/analysis/ats-match/', data);
export const skillGapAnalysis = (data) => api.post('/analysis/skill-gap/', data);
export const getAnalysisHistory = (resumeId) =>
  api.get('/analysis/history/', { params: { resume_id: resumeId } });

// ─── AI Features ──────────────────────────────────────────────────────────────
export const improveResume = (data) => api.post('/ai/improve-resume/', data);
export const enhanceBullet = (data) => api.post('/ai/enhance-bullet/', data);
export const detectWeaknesses = (data) => api.post('/ai/detect-weaknesses/', data);
export const checkGrammar = (data) => api.post('/ai/check-grammar/', data);
export const generateCoverLetter = (data) => api.post('/ai/cover-letter/', data);
export const recommendJobRoles = (data) => api.post('/ai/job-roles/', data);
export const jobApplyAssistant = (data) => api.post('/ai/job-apply/', data);
export const detectFakeResume = (data) => api.post('/ai/fake-detect/', data);
export const generatePortfolio = (data) => api.post('/ai/portfolio/', data);

// ─── Chat ─────────────────────────────────────────────────────────────────────
export const getConversations = () => api.get('/chat/conversations/');
export const createConversation = (title) =>
  api.post('/chat/conversations/', { title });
export const getConversation = (id) => api.get(`/chat/conversations/${id}/`);
export const deleteConversation = (id) => api.delete(`/chat/conversations/${id}/`);
export const sendMessage = (convId, message) =>
  api.post(`/chat/conversations/${convId}/message/`, { message });
export const quickChat = (message, context) =>
  api.post('/chat/quick/', { message, context });

export default api;
