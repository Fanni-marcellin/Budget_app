// components/Layout/ProtectedRoute.jsx - Version Complète et Sécurisée
import React, { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, isLoading } = useContext(AuthContext);
  const location = useLocation();

  // ========================================
  // 1. CHARGEMENT - Vérification du token
  // ========================================
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="relative">
            {/* Spinner animé */}
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-gray-200 border-t-blue-600 mx-auto mb-4"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>
          <p className="text-gray-700 font-semibold text-lg">Vérification de l'authentification...</p>
          <p className="text-gray-500 text-sm mt-2">Veuillez patienter</p>
        </div>
      </div>
    );
  }

  // ========================================
  // 2. NON AUTHENTIFIÉ - Redirection login
  // ========================================
  if (!user) {
    // Sauvegarder l'URL demandée pour redirection après connexion
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ========================================
  // 3. COMPTE EN ATTENTE D'APPROBATION
  // ========================================
  if (user.statut === 'EN_ATTENTE') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 to-orange-50 p-4">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">⏳ Compte en attente</h2>
          <p className="text-gray-600 mb-2 leading-relaxed">
            Bonjour <strong className="text-gray-900">{user.nomComplet}</strong>,
          </p>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Votre compte est en cours de validation par l'administrateur de l'Hôtel des Finances.
            Vous recevrez un <strong>code d'activation par email</strong> dès que votre compte sera approuvé.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800">
              <strong>📧 Email :</strong> {user.email}
            </p>
            <p className="text-sm text-blue-800 mt-1">
              <strong>🏛️ Commune :</strong> {user.commune?.nomCommune || 'Non spécifiée'}
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('token');
              window.location.href = '/login';
            }}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg"
          >
            Retour à la connexion
          </button>
        </div>
      </div>
    );
  }

  // ========================================
  // 4. COMPTE REJETÉ
  // ========================================
  if (user.statut === 'REJETE') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-50 p-4">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">❌ Compte rejeté</h2>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Votre demande d'inscription pour la commune <strong>{user.commune?.nomCommune}</strong> a été rejetée par l'administrateur.
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-800">
              💡 <strong>Que faire ?</strong> Contactez l'Hôtel des Finances pour connaître les raisons du rejet et les démarches à suivre.
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('token');
              window.location.href = '/login';
            }}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg"
          >
            Retour à la connexion
          </button>
        </div>
      </div>
    );
  }

  // ========================================
  // 5. COMPTE BLOQUÉ PAR L'ADMIN
  // ========================================
  if (user.isBlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">🔒 Compte bloqué</h2>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Votre compte a été temporairement bloqué par l'administrateur.
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-red-800">
              <strong>⚠️ Important :</strong> Pour débloquer votre compte, veuillez contacter l'Hôtel des Finances.
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('token');
              window.location.href = '/login';
            }}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg"
          >
            Retour à la connexion
          </button>
        </div>
      </div>
    );
  }

  // ========================================
  // 6. VÉRIFICATION DES RÔLES AUTORISÉS
  // ========================================
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirection selon le rôle
    const redirectPath = user.role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  // ========================================
  // 7. TOUT EST OK - AUTORISER L'ACCÈS
  // ========================================
  return <Outlet />;
};

export default ProtectedRoute;