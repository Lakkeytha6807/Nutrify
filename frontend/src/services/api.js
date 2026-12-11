import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://nutrify-ldhh.onrender.com';
const TOKEN_KEY = 'nutrify_token';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event('nutrify-auth-change'));
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event('nutrify-auth-change'));
}

export function decodeToken(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  const token = getToken();
  if (!token) return null;
  const decoded = decodeToken(token);
  if (!decoded) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return decoded;
}

api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthRoute = requestUrl.includes('/login') || requestUrl.includes('/register');
    const isAdminOnlyDenied =
      status === 401 && error.response?.data?.message === 'Only admins are allowed';

    if (status === 401 && !isAuthRoute && !isAdminOnlyDenied) {
      removeToken();
    }
    return Promise.reject(error);
  }
);

export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateForBackend(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  return `${day}/${month}/${year}`;
}

export function calculateEntryNutrition(entry) {
  const food = entry?.foodId && typeof entry.foodId === 'object' ? entry.foodId : null;
  if (!food) {
    return { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 };
  }
  const servingSize = Number(food.servingSize) > 0 ? Number(food.servingSize) : 100;
  const quantity = Number(entry.quantity) > 0 ? Number(entry.quantity) : 0;
  const ratio = quantity / servingSize;

  return {
    calories: Math.round((Number(food.calories) || 0) * ratio * 10) / 10,
    protein: Math.round((Number(food.protein) || 0) * ratio * 10) / 10,
    carbs: Math.round((Number(food.carbs) || 0) * ratio * 10) / 10,
    fats: Math.round((Number(food.fats) || 0) * ratio * 10) / 10,
    fiber: Math.round((Number(food.fiber) || 0) * ratio * 10) / 10
  };
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback;
  if (err.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }
  if (!err.response) {
    return 'Unable to connect to the server. Please check your internet connection or try again in a moment.';
  }
  const data = err.response.data;
  if (typeof data === 'string' && data.trim()) {
    return data;
  }
  if (data?.message) {
    return data.message;
  }
  return fallback;
}

export default api;
