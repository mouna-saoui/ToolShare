import axios from 'axios';

const STORAGE_KEY = 'toolshare_token';

export const getStoredToken = () =>
  localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);

export const setStoredToken = (token, remember = false) => {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
  if (!token) return;
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(STORAGE_KEY, token);
};

export const clearStoredToken = () => {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
};

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
