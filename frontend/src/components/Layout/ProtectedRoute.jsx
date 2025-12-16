// components/Layout/ProtectedRoute.jsx - VERSION SÉCURISÉE
import React, { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, isLoading } = useContext(AuthContext);
  const location = useLocation();

  // ============================================================
  // 1. ATTENDRE LA VÉRIFICATION DU TOKEN
  // ============================================================
  if (isLoading) {
    console.log('⏳ ProtectedRoute: Vérification en cours...');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-700 font-semibold text-lg">Vérification de l'authentification...</p>
          <p className="text-gray-500 text-sm mt-2">Veuillez patienter</p>
        </div>
      </div>
    );
  }

  // ============================================================
  // 2. ✅ BLOQUER SI PAS DE TOKEN (utilisateur non connecté)
  // ============================================================
  if (!user) {
    console.log('🚫 ProtectedRoute: Accès refusé - Pas de token');
    console.log('🔄 Redirection vers /login');
    
    // Sauvegarder l'URL demandée pour redirection après connexion
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ============================================================
  // 3. ✅ VÉRIFIER LES RÔLES AUTORISÉS
  // ============================================================
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    console.log(`🚫 ProtectedRoute: Rôle non autorisé (${user.role})`);
    
    // Redirection selon le rôle
    const redirectPath = user.role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard';
    console.log(`🔄 Redirection vers ${redirectPath}`);
    
    return <Navigate to={redirectPath} replace />;
  }

  // ============================================================
  // 4. ✅ TOUT EST OK - AUTORISER L'ACCÈS
  // ============================================================
  console.log(`✅ ProtectedRoute: Accès autorisé pour ${user.email} (${user.role})`);
  return <Outlet />;
};

export default ProtectedRoute;