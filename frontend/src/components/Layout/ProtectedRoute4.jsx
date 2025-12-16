import React, { useContext, useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, isLoading } = useContext(AuthContext);
  const [showLoading, setShowLoading] = useState(true);

  // Délai 10 minutes = 600000 ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoading(false);
    }, 6000); // 10 min

    return () => clearTimeout(timer);
  }, []);

  // Mampiseho loading mandritra ny 10 min
  if (isLoading || showLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-gray-200 border-t-blue-600 mx-auto mb-4"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
          </div>
          <p className="text-gray-700 font-semibold text-lg">Vérification de l'authentification...</p>
          <p className="text-gray-500 text-sm mt-2">Veuillez patienter</p>
        </div>
      </div>
    );
  }

  // Raha tsy misy user → miditra @ login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Vérification rôle user
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={user.role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard'}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
