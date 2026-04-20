import axios from 'axios';

// In Vite, environment variables are exposed via import.meta.env
const API_URL = import.meta.env?.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const fetchServers = () => api.get('/servers');
export const fetchServer = (id) => api.get(`/servers/${id}`);
export const fetchFleetSummary = (hours = 24) => api.get(`/metrics/fleet/summary?hours=${hours}`);
export const fetchServerMetrics = (serverId, hours = 24) => api.get(`/metrics/${serverId}?hours=${hours}`);
export const fetchFleetServers = () => api.get('/metrics/fleet/servers');
export const fetchRecommendations = () => api.get('/optimizer/recommendations');

export const applyRecommendation = (serverId, action) => 
  api.post(`/optimizer/apply/${serverId}`, { action });

export const seedDatabase = () => api.post('/seed');

export default api;
