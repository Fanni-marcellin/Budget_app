import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900">
      <div className="bg-white dark:bg-dark-800 p-8 rounded-lg shadow-md text-center">
        <div className="flex justify-center mb-4">
          <AlertTriangle className="text-yellow-500" size={64} />
        </div>
        <h1 className="text-2xl font-bold mb-2 dark:text-white">404 - Page non trouvée</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          La page que vous cherchez n'existe pas ou a été déplacée.
        </p>
        <Link
          to="/"
          className="px-4 py-2 bg-[var(--button-primary)] text-white rounded hover:bg-opacity-90"
        >
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
};

export default NotFound;