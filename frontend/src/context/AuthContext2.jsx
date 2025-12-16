// context/AuthContext.jsx - Version Corrigée avec setUser
import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Configuration axios par défaut
  axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227';

  // Vérifier le token au chargement
  useEffect(() => {
    const verifyToken = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          // Vérifier si le token est expiré
          const payload = JSON.parse(atob(token.split('.')[1]));
          const currentTime = Date.now() / 1000;
          
          if (payload.exp < currentTime) {
            localStorage.removeItem('token');
            setUser(null);
            return;
          }

          // Vérifier le token avec le serveur
          const response = await axios.get('/api/auth/verify', {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          setUser(response.data.utilisateur);
        }
      } catch (error) {
        console.error('Erreur vérification token:', error);
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    verifyToken();
  }, []);

  // Connexion
  const login = async (email, motDePasse) => {
    try {
      setIsLoading(true);
      const response = await axios.post('/api/auth/login', { email, motDePasse });
      
      const { token, utilisateur } = response.data;
      
      // Stocker le token
      localStorage.setItem('token', token);
      
      // Configurer axios pour les futures requêtes
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Mettre à jour l'état utilisateur
      setUser(utilisateur);
      
      toast.success('Connexion réussie !');
      
      // Rediriger selon le rôle
      if (utilisateur.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/user/dashboard');
      }
      
    } catch (error) {
      console.error('Erreur connexion:', error);
      const message = error.response?.data?.message || 'Erreur de connexion';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Déconnexion
  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    navigate('/login');
    toast.info('Déconnexion réussie');
  };

  // Mise à jour du profil utilisateur
  const updateUser = (updatedUserData) => {
    setUser(prevUser => ({ ...prevUser, ...updatedUserData }));
  };

  // Intercepteur axios pour gérer les erreurs 401
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401 && user) {
          // Token expiré ou invalide
          logout();
          toast.error('Session expirée. Veuillez vous reconnecter.');
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [user]);

  const value = {
    user,
    setUser: updateUser,
    isLoading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};