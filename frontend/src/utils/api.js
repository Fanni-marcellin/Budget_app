// utils/api.js - Configuration universelle
import axios from 'axios';

// ===== DÉTECTION AUTOMATIQUE DE L'ENVIRONNEMENT =====
const API_BASE_URL = import.meta.env.PROD 
  ? window.location.origin  // En production, utilise l'URL actuelle
  : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227');

console.log('🔧 API Configuration:', {
  mode: import.meta.env.MODE,
  isProd: import.meta.env.PROD,
  baseURL: API_BASE_URL
});

// Instance axios
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 30000, // 30 secondes pour Render
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

// Intercepteur requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('❌ Erreur requête:', error);
    return Promise.reject(error);
  }
);

// Intercepteur réponses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('❌ API Error:', {
      status: error.response?.status,
      message: error.message,
      url: error.config?.url
    });
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// ===== HELPER POUR LES IMAGES (CORRIGÉ) =====
export const getImageUrl = (photoPath) => {
  if (!photoPath) return null;
  
  // Si l'URL commence par http, la retourner telle quelle
  if (photoPath.startsWith('http')) {
    return photoPath;
  }
  
  // En production, utiliser window.location.origin
  // En développement, utiliser localhost:3227
  const baseUrl = import.meta.env.PROD
    ? window.location.origin
    : 'http://localhost:3227';
  
  // Nettoyer le chemin
  const cleanPath = photoPath.startsWith('/') ? photoPath.slice(1) : photoPath;
  
  const fullUrl = `${baseUrl}/${cleanPath}`;
  console.log('🖼️ Image URL:', { photoPath, baseUrl, fullUrl });
  
  return fullUrl;
};

export default api;