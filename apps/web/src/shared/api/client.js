import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_STORAGE_KEY = 'trackops_auth_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Fetch an attached PDF resume via authenticated API request and return a Blob URL
 * so viewing/downloading works reliably even across origins or without third-party cookies.
 */
export async function fetchResumeBlob(applicationId, { download = false } = {}) {
  const response = await api.get(`/applications/${applicationId}/resume`, {
    params: download ? { download: 'true' } : undefined,
    responseType: 'blob',
  });
  return response.data;
}

export default api;
