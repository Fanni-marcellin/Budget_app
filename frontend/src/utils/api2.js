// utils/api.js - Configuration axios corrigée
import axios from 'axios';

// Configuration de base pour axios avec les bonnes URLs
//const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227';
const API_BASE_URL = import.meta.env.PROD 
  ? 'https://budget-77s2.onrender.com'
  : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227');


// Créer une instance axios avec la configuration de base
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`, // Note: /api est ajouté ici
  timeout: 10000, // 10 secondes
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour ajouter automatiquement le token d'authentification
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs de réponse
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Fonction helper pour construire les URLs d'images
export const getImageUrl = (photoPath) => {
  if (!photoPath) return null;
  
  // Si l'URL commence déjà par http, la retourner telle quelle
  if (photoPath.startsWith('http')) {
    return photoPath;
  }
  
  // Construire l'URL complète pour les images
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227';
  const cleanPath = photoPath.startsWith('/') ? photoPath.slice(1) : photoPath;
  
  return `${baseUrl}/${cleanPath}`;
};

export default api;