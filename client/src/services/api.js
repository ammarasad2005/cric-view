import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Skip refresh attempt if the failed request was already a refresh
      if (originalRequest.url === '/auth/refresh') {
        return Promise.reject(error);
      }

      try {
        await api.post('/auth/refresh');
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed (token expired or invalid), clear user state in UI
        // Let the AuthContext handle redirection based on state, but we could trigger an event here
        window.dispatchEvent(new Event('auth:refresh_failed'));
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
