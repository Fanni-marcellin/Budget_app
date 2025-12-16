// context/AuthContext.jsx - VERSION SÉCURISÉE ET CORRIGÉE
import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // ✅ Commence à true
  const navigate = useNavigate();

  // Configuration axios par défaut
  axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227';

  // ============================================================
  // ✅ CORRECTION PRINCIPALE : Vérifier le token au chargement
  // ============================================================
  useEffect(() => {
    const verifyToken = async () => {
      console.log('🔐 Vérification du token JWT...');
      
      try {
        const token = localStorage.getItem('token');
        
        // ✅ CAS 1 : Pas de token → utilisateur non connecté
        if (!token) {
          console.log('❌ Aucun token trouvé');
          setUser(null);
          setIsLoading(false); // ✅ IMPORTANT : passer à false
          return;
        }

        // ✅ CAS 2 : Token présent → vérifier s'il est valide
        console.log('✅ Token trouvé, vérification en cours...');

        // Décoder le token pour vérifier l'expiration
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          const currentTime = Date.now() / 1000;
          
          // Token expiré
          if (payload.exp < currentTime) {
            console.log('⏰ Token expiré');
            localStorage.removeItem('token');
            setUser(null);
            setIsLoading(false); // ✅ CORRECTION : passer à false
            return;
          }
        } catch (decodeError) {
          console.error('❌ Erreur décodage token:', decodeError);
          localStorage.removeItem('token');
          setUser(null);
          setIsLoading(false); // ✅ CORRECTION : passer à false
          return;
        }

        // ✅ CAS 3 : Vérifier le token avec le serveur
        const response = await axios.get('/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        console.log('✅ Token valide, utilisateur connecté:', response.data.utilisateur.email);
        setUser(response.data.utilisateur);
        
      } catch (error) {
        console.error('❌ Erreur vérification token:', error.message);
        
        // Token invalide ou erreur serveur
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
        
      } finally {
        // ✅ TOUJOURS passer isLoading à false
        console.log('✅ Vérification terminée');
        setIsLoading(false);
      }
    };

    verifyToken();
  }, []); // ✅ Exécuté UNE SEULE FOIS au montage

  // ============================================================
  // Connexion
  // ============================================================
  const login = async (email, motDePasse) => {
    try {
      setIsLoading(true);
      console.log('🔑 Tentative de connexion:', email);
      
      const response = await axios.post('/api/auth/login', { email, motDePasse });
      
      const { token, utilisateur } = response.data;
      
      // Stocker le token
      localStorage.setItem('token', token);
      
      // Configurer axios pour les futures requêtes
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Mettre à jour l'état utilisateur
      setUser(utilisateur);
      
      console.log('✅ Connexion réussie:', utilisateur.email);
      toast.success('Connexion réussie !');
      
      // Rediriger selon le rôle
      if (utilisateur.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/user/dashboard');
      }
      
    } catch (error) {
      console.error('❌ Erreur connexion:', error);
      const message = error.response?.data?.message || 'Erreur de connexion';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================
  // Déconnexion
  // ============================================================
  const logout = () => {
    console.log('🚪 Déconnexion de l\'utilisateur');
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    navigate('/login');
    toast.info('Déconnexion réussie');
  };

  // ============================================================
  // Mise à jour du profil utilisateur
  // ============================================================
  const updateUser = (updatedUserData) => {
    setUser(prevUser => ({ ...prevUser, ...updatedUserData }));
  };

  // ============================================================
  // Intercepteur axios pour gérer les erreurs 401
  // ============================================================
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401 && user) {
          console.log('🔒 Session expirée (401)');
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

  // ============================================================
  // Valeur du contexte
  // ============================================================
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