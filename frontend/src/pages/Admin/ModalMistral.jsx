import React, { useState, useEffect } from 'react';
import { X, Loader2, Trash2, Check } from 'lucide-react';


// Dans Modal.jsx, ajoutez l'export de LoadingSpinner
export const LoadingSpinner = () => (
    <div className="flex items-center justify-center">
        <div className="w-12 h-12 relative">
            {[...Array(32)].map((_, i) => (
                <div
                    key={i}
                    className="absolute w-2 h-6 bg-gray-500 dark:bg-gray-600 rounded-full"
                    style={{
                        left: '50%',
                        top: 0,
                        transformOrigin: '10% 40px',
                        transform: `rotate(${i * 20}deg) translateY(-30px)`,
                        animation: `loadingSpin 4.8s linear infinite`,
                        animationDelay: `${i * 60}s`,
                    }}
                />
            ))}
            <style jsx>{`
        @keyframes loadingSpin {
          0% { opacity: 0.2; }
          20% { opacity: 1; }
          100% { opacity: 0.2; }
        }
      `}</style>
        </div>
    </div>
);


// Modal principal avec animations PowerPoint
const Modal = ({
    isOpen,
    onClose,
    title,
    children,
    type = 'default', // 'default' | 'delete' | 'success'
    loading = false,
    onConfirm,
    confirmText = 'Supprimer',
    cancelText = 'Annuler',
}) => {
    const [showContent, setShowContent] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsClosing(false);
            setTimeout(() => setShowContent(true), 500); // Délai pour l'animation du rideau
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

    if (!isOpen && !isClosing) return null;

    // Styles pour le rideau (split animation)
    const curtainStyle = {
        clipPath: isOpen && !isClosing
            ? 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'
            : 'polygon(0 0, 0 0, 0 100%, 0 100%)',
        transition: 'clip-path 0.5s ease-out',
    };

    // Modal de suppression
    if (type === 'delete') {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Overlay */}
                <div
                    className={`absolute inset-0 bg-black/10 transition-opacity duration-300 ${isOpen && !isClosing ? 'opacity-100' : 'opacity-0'}`}
                    onClick={handleClose}
                />
                {/* Modal avec animation de zoom + rotation légère */}
                <div
                    className={`relative bg-white dark:bg-slate-900 rounded-2xl p-8 
                    max-w-lg w-full mx-4 transform transition-all duration-500 ease-out
            ${isOpen && !isClosing ? 'scale-100 rotate-0' : 'scale-75 rotate-6'}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {loading ? (
                        <div className="text-center py-8">
                            <LoadingSpinner />
                            <p className="mt-4 text-gray-600 dark:text-gray-300">Suppression en cours...</p>
                        </div>
                    ) : (
                        <>
                            {/* Icône poubelle animée (comme dans votre capture) */}
                            <div className={`flex justify-center mb-6 transition-all duration-700 delay-200
                ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
                                <div className="bg-purple-100 dark:bg-purple-900 p-4 rounded-full">
                                    <Trash2 className="w-12 h-12 text-purple-600" />
                                </div>
                            </div>
                            {/* Titre avec animation de balayage */}
                            <h3 className={`text-xl font-bold text-center text-gray-900 dark:text-white mb-4
                transition-all duration-500 delay-300
                ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
                                Voulez vous vraiment supprimer cet district ?
                            </h3>
                            {/* Boutons avec animation de rebond */}
                            <div className={`flex gap-4 justify-center mt-10
                transition-all duration-600 delay-500
                ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
                                <button
                                    onClick={onConfirm}
                                    className="px-8 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md font-medium
                    transform transition-all hover:scale-105 active:scale-95"
                                >
                                    {confirmText}
                                </button>
                                <button
                                    onClick={handleClose}
                                    className="px-8 py-2 bg-slate-700 hover:bg-gray-700 text-white rounded-md font-medium
                    transform transition-all hover:scale-105 active:scale-95"
                                >
                                    {cancelText}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
    }

    // Modal par défaut (ajout/modification)
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay avec rideau */}
            <div
                className="absolute inset-0 bg-black/20 flex"
                onClick={handleClose}
            >
                <div className="w-1/2 h-full" style={curtainStyle}></div>
                <div className="w-1/2 h-full" style={{ ...curtainStyle, clipPath: isOpen && !isClosing ? 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)' : 'polygon(100% 0, 0 0, 0 100%, 100% 100%)' }}></div>
            </div>
            {/* Contenu du modal */}
            <div className="relative w-full max-w-2xl">
                <div className={`bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl
          transform transition-all duration-700 ease-out
          ${isOpen && !isClosing ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
                    {loading ? (
                        <div className="p-12 text-center">
                            <LoadingSpinner />
                            <p className="mt-6 text-lg text-gray-600 dark:text-gray-300">
                                {type === 'success' ? 'Opération réussie !' : 'Traitement en cours...'}
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Header avec dégradé */}
                            <div className={`bg-gradient-to-r from-blue-600 to-purple-600 p-2 text-white
                transition-all duration-600 ${showContent ? 'translate-x-0' : '-translate-x-full'}`}>
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xl font-bold">{title}</h3>
                                    <button onClick={handleClose} className="p-2 hover:bg-white/20 rounded-full">
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>
                            {/* Contenu avec animations en cascade */}
                            <div className="p-8">
                                <div className={`space-y-6 transition-all duration-700 delay-300
                  ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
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

// Notification de succès
export const SuccessNotification = ({ show, message, onClose }) => (
    <div className={`fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg
    flex items-center gap-3 transform transition-all duration-500
    ${show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
        <div className="bg-white/20 p-1 rounded-full">
            <Check size={20} />
        </div>
        <span className="font-medium">{message}</span>
        <button onClick={onClose} className="ml-2 hover:bg-white/20 p-1 rounded">
            <X size={16} />
        </button>
    </div>
);

export default Modal;