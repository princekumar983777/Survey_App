import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'https://surveyappbackend.vercel.app/api';

const api = axios.create({ baseURL });

// Attach the JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize error shape so callers can just read `error.message`.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
    const details = error.response?.data?.details;
    return Promise.reject({ message, details, status: error.response?.status });
  }
);

export default api;
