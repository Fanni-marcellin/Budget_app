// components/UI/Modal.jsx - Version animée avec transitions PowerPoint
import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

// Composant LoadingSpinner
const LoadingSpinner = () => (
  <div className="flex items-center justify-center">
    <div className="relative">
      {/* Cercle principal qui tourne */}
      <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
      {/* Point central qui pulse */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
      </div>
    </div>
  </div>
);

// Composant Modal principal avec animations
const Modal = ({ 
  isOpen, 
  onClose, 
  title = '', 
  children, 
  loading = false,
  type = 'default' // 'default' | 'delete' | 'confirm'
}) => {
  const [showContent, setShowContent] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      // Animation du contenu avec délai pour l'effet rideau
      const timer = setTimeout(() => setShowContent(true), 300);
      return () => clearTimeout(timer);
    } else {
      setShowContent(false);
    }
  }, [isOpen]);

  // Fonction pour fermer avec animation
  const handleClose = () => {
    setIsClosing(true);
    setShowContent(false);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 300);
  };

  // Arrêter la propagation du clic sur le modal
  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  if (!isOpen && !isClosing) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay avec animation de fondu */}
      <div 
        className={`absolute inset-0 bg-black transition-opacity duration-500 ${
          isOpen && !isClosing ? 'opacity-50' : 'opacity-0'
        }`}
        onClick={handleClose}
      />
      
      {/* Container du modal */}
      <div className="relative w-full max-w-2xl">
        {/* Modal avec animation de rideau et effet de zoom */}
        <div 
          className={`
            bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-2xl
            transform transition-all duration-700 ease-out
            ${isOpen && !isClosing 
              ? 'scale-100 opacity-100 rotate-0' 
              : 'scale-90 opacity-0 rotate-3'
            }
          `}
          onClick={handleModalClick}
        >
          {loading ? (
            // État de chargement avec spinner
            <div className="p-12 text-center">
              <LoadingSpinner />
              <div className={`
                mt-6 transform transition-all duration-500 delay-300
                ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
              `}>
                <p className="text-lg text-gray-600 dark:text-gray-300 font-medium">
                  {type === 'delete' ? 'Suppression en cours...' : 'Mise à jour en cours...'}
                </p>
                <div className="mt-2 w-32 mx-auto bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                  <div className="bg-blue-500 h-1 rounded-full animate-pulse" style={{width: '70%'}}></div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Header avec animation de balayage */}
              <div className={`
                bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-6 text-white
                transform transition-all duration-600 ease-out
                ${showContent ? 'translate-x-0' : '-translate-x-full'}
              `}>
                <div className="flex justify-between items-center">
                  <h2 className={`
                    text-2xl font-bold transform transition-all duration-700 delay-200
                    ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
                  `}>
                    {title}
                  </h2>
                  <button
                    onClick={handleClose}
                    className={`
                      p-2 hover:bg-white/20 rounded-full transition-all duration-200
                      transform hover:scale-110 active:scale-95
                      ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
                    `}
                    style={{ transitionDelay: '400ms' }}
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              {/* Contenu principal avec animations individuelles */}
              <div className="p-8">
                {/* Animation en cascade pour le contenu */}
                <div className={`
                  transform transition-all duration-700 delay-300 ease-out
                  ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}
                `}>
                  {children}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Composant Modal de suppression avec design spécial
const DeleteModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  loading = false,
  title = "Vouler vraiment supprimer cet étudiant ?"
}) => {
  const [showContent, setShowContent] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setTimeout(() => setShowContent(true), 300);
    } else {
      setShowContent(false);
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsClosing(true);
    setShowContent(false);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 300);
  };

  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  if (!isOpen && !isClosing) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div 
        className={`absolute inset-0 bg-black transition-opacity duration-300 ${
          isOpen && !isClosing ? 'opacity-50' : 'opacity-0'
        }`}
        onClick={handleClose}
      />
      
      {/* Modal avec animation de rotation et zoom */}
      <div 
        className={`
          relative bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4
          transform transition-all duration-500 ease-out
          ${isOpen && !isClosing 
            ? 'scale-100 rotate-0 opacity-100' 
            : 'scale-75 rotate-12 opacity-0'
          }
        `}
        onClick={handleModalClick}
      >
        {loading ? (
          <div className="text-center py-8">
            <LoadingSpinner />
            <p className="mt-4 text-gray-600 dark:text-gray-300">Suppression en cours...</p>
          </div>
        ) : (
          <>
            {/* Icône de poubelle animée */}
            <div className={`
              flex justify-center mb-6 transform transition-all duration-700 delay-200
              ${showContent ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-75'}
            `}>
              <div className="bg-purple-100 dark:bg-purple-900 p-4 rounded-full">
                <svg width="60" height="60" viewBox="0 0 100 100" className="text-purple-600">
                  <defs>
                    <linearGradient id="trashGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#A855F7" />
                    </linearGradient>
                  </defs>
                  <path
                    fill="url(#trashGradient)"
                    d="M25 30h50l-4 45c0 3-2 5-5 5H34c-3 0-5-2-5-5l-4-45zM35 40v30M45 40v30M55 40v30M20 20h60v8H20zM35 15h30v5H35z"
                  />
                </svg>
              </div>
            </div>

            {/* Titre avec animation de balayage */}
            <h3 className={`
              text-xl font-bold text-center text-gray-900 dark:text-white mb-4
              transform transition-all duration-500 delay-300
              ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}
            `}>
              {title}
            </h3>

            {/* Boutons avec animation de rebond */}
            <div className={`
              flex gap-4 justify-center mt-8
              transform transition-all duration-600 delay-500
              ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}
            `}>
              <button
                onClick={onConfirm}
                className="px-8 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium
                         transform transition-all duration-200 hover:scale-105 active:scale-95
                         shadow-lg hover:shadow-xl"
              >
                Supprimer
              </button>
              <button
                onClick={handleClose}
                className="px-8 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium
                         transform transition-all duration-200 hover:scale-105 active:scale-95
                         shadow-lg hover:shadow-xl"
              >
                Annuler
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Composant de notification de succès
const SuccessNotification = ({ 
  show, 
  message, 
  onClose,
  type = 'success' // 'success' | 'error' | 'info'
}) => {
  const getColorClasses = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'info':
        return 'bg-blue-500';
      default:
        return 'bg-green-500';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        );
      case 'error':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  return (
    <div className={`
      fixed top-4 right-4 z-50 ${getColorClasses()} text-white px-6 py-4 rounded-lg shadow-lg
      flex items-center gap-3 transform transition-all duration-500 max-w-sm
      ${show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
    `}>
      <div className="bg-white/20 p-1 rounded-full flex-shrink-0">
        {getIcon()}
      </div>
      <span className="font-medium flex-1">{message}</span>
      <button 
        onClick={onClose} 
        className="ml-2 hover:bg-white/20 p-1 rounded transition-colors flex-shrink-0"
      >
        <X size={16} />
      </button>
    </div>
  );
};

// Export des composants
export default Modal;
export { DeleteModal, SuccessNotification, LoadingSpinner };