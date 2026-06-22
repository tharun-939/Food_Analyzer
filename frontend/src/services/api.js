import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_URL,
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export const getAuthToken = () => localStorage.getItem('smartfoodie_token');

export const saveAuthToken = (token) => {
  localStorage.setItem('smartfoodie_token', token);
  setAuthToken(token);
};

export const removeAuthToken = () => {
  localStorage.removeItem('smartfoodie_token');
  setAuthToken(null);
};

export const getErrorMessage = (error) => {
  if (!error) return 'Unknown error';
  if (error.response?.data?.detail) return error.response.data.detail;
  if (error.response?.data?.message) return error.response.data.message;
  if (error.message) return error.message;
  return 'Server error. Please try again.';
};

export default api;
