import React, { useState, useContext, useMemo, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Check, X, Eye, MapPin, RefreshCw, Calendar, CheckSquare, 
  FileText, Search, List, BarChart3 } from 'lucide-react';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';

// Composant Icône de succès animée
const AnimatedSuccessIcon = () => {
  const [isVisible, setIsVisible] = useState(false);
  React.useEffect(() => {
    setIsVisible(true);
  }, []);
  return (
    <div className="flex justify-center mb-6">
      <svg width="200" height="200" viewBox="0 0 24 24" className="w-24 h-24">
        <path
          className={`fill-green-600 transition-all duration-300 delay-200 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
          style={{
            strokeDasharray: 50,
            strokeDashoffset: isVisible ? 0 : 50,
            transition: 'stroke-dashoffset 0.3s ease-in-out 0.2s'
          }}
          d="m9.55 18l-5.7-5.7l1.425-1.425L9.55 15.15l9.175-9.175L20.15 7.4L9.55 18Z"
        />
      </svg>
    </div>
  );
};

// Composant Loader 3D
const Loader3D = () => {
  return (
    <div className="flex items-center justify-center">
      <div className="relative" style={{ transform: 'scale(2)' }}>
        <div className="w-10 h-12 relative">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="absolute"
              style={{
                left: '10px',
                opacity: 0,
                animation: `loader-${i % 2 === 1 ? 'left' : 'right'} 4s infinite`,
                animationDelay: `${(i - 1) * 1}s`
              }}
            >
              <div
                className="absolute bg-blue-600"
                style={{
                  width: '19px',
                  height: '5px',
                  transform: 'skew(0deg, -25deg)',
                  top: '14px',
                  left: '10px'
                }}
              />
              <div
                className="absolute bg-blue-500"
                style={{
                  width: '19px',
                  height: '5px',
                  transform: 'skew(0deg, 25deg)',
                  top: '14px',
                  left: '-9px'
                }}
              />
              <div
                className="absolute bg-blue-400"
                style={{
                  width: '20px',
                  height: '20px',
                  transform: 'rotate(45deg) skew(-20deg, -20deg)'
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Modal principal
const Modal = ({
  isOpen,
  onClose,
  title = '',
  children,
  loading = false,
  success = false
}) => {
  const [showContent, setShowContent] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  React.useEffect(() => {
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
  if (!isOpen && !isClosing) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className={`absolute inset-0 bg-slate-900 transition-opacity duration-500 ${isOpen && !isClosing ? 'opacity-50' : 'opacity-0'}`}
        onClick={handleClose}
      />
      <div className="relative w-full max-w-3xl">
        <div
          className={`
            bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl
            transform transition-all duration-700 ease-out
            ${isOpen && !isClosing
              ? 'scale-100 opacity-100 rotate-0'
              : 'scale-90 opacity-0 rotate-3'
            }
          `}
          onClick={(e) => e.stopPropagation()}
        >
          {loading ? (
            <div className="p-12 text-center">
              <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
                <Loader3D />
                <p className="mt-6 text-lg text-gray-600 dark:text-gray-300 font-medium">
                  Traitement en cours...
                </p>
              </div>
            </div>
          ) : success ? (
            <div className="p-12 text-center">
              <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
                <AnimatedSuccessIcon />
                <p className="mt-4 text-green-600 text-xl font-medium">
                  Opération effectuée avec succès
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className={`
                bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-6 text-white
                transform transition-all duration-600 ease-out
                ${showContent ? 'translate-x-0' : '-translate-x-full'}
              `}>
                <div className="flex justify-between h-[14px] items-center">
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
              <div className="p-8">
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

// Notification de succès
const SuccessNotification = ({
  show,
  message,
  onClose,
  type = 'success'
}) => {
  const getColorClasses = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-green-500';
    }
  };

  const getIcon = () => {
    if (type === 'success') {
      return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      );
    }
    return (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
      </svg>
    );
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

// Composant pour les résultats de recherche
const SearchResultsHeader = ({ totalItems, searchTerm, filterStatus, selectedAnnee }) => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, [totalItems, searchTerm, filterStatus, selectedAnnee]);

  if (!searchTerm && filterStatus === 'TOUS' && !selectedAnnee) return null;

  return (
    <div className={`mb-4 transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
      }`}>
      <div className="bg-gradient-to-r from-blue-300 to-blue-10 dark:from-blue-950  border-l-[5px] rounded-l-lg border-blue-500 p-4 rounded-r-lg">
        <p className="text-gray-600 dark:text-white font-semibold text-base">
          {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
          {searchTerm && ` pour "${searchTerm}"`}
          {selectedAnnee && ` pour l'année ${selectedAnnee}`}
          {filterStatus !== 'TOUS' && ` avec le statut "${filterStatus}"`}
        </p>
      </div>
    </div>
  );
};

// ✅ CODE CORRIGÉ EmptyState amélioré pour les rapports
const EmptyState = () => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <tr>
      <td colSpan="8" className="px-6 py-16">
        <div className={`flex flex-col items-center justify-center transform transition-all duration-700 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}>
          {/* Cercles d'arrière-plan animés */}
          <div className="relative mb-8">
            <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${
              isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`} style={{ transitionDelay: '400ms' }}>
              <div className="h-48 w-48 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 animate-pulse" />
            </div>

            <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${
              isVisible ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`} style={{ transitionDelay: '300ms' }}>
              <div className="h-36 w-36 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 dark:from-blue-800/30 dark:to-purple-800/30" />
            </div>

            {/* Icône FileText animée */}
            <div className="relative z-10">
              <CheckSquare
                className={`h-28 w-28 text-blue-400 dark:text-blue-500 transform transition-all duration-700 ${
                  isVisible ? 'scale-100 rotate-0' : 'scale-50 rotate-45'
                }`}
                style={{ transitionDelay: '200ms' }}
                strokeWidth={1.5}
              />
            </div>

            {/* Icônes décoratives flottantes */}
            <Calendar
              className={`absolute -top-4 -right-4 h-8 w-8 text-purple-400 dark:text-purple-500 transform transition-all duration-700 ${
                isVisible ? 'translate-y-0 opacity-100 rotate-12' : '-translate-y-4 opacity-0 rotate-45'
              }`}
              style={{ transitionDelay: '500ms' }}
            />
            <BarChart3
              className={`absolute -bottom-4 -left-4 h-8 w-8 text-blue-400 dark:text-blue-500 transform transition-all duration-700 ${
                isVisible ? 'translate-y-0 opacity-100 -rotate-12' : 'translate-y-4 opacity-0 -rotate-45'
              }`}
              style={{ transitionDelay: '600ms' }}
            />
          </div>

          {/* Titre avec gradient */}
          <h3 className={`text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 transform transition-all duration-700 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`} style={{ transitionDelay: '300ms' }}>
            Aucune donnée disponible
          </h3>

          {/* Description */}
          <p className={`text-gray-600 dark:text-gray-400 text-center max-w-2xl text-lg leading-relaxed mb-6 transform transition-all duration-700 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`} style={{ transitionDelay: '400ms' }}>
            Aucun programme n'a été trouvé pour la commune{' '}
            <span className="font-semibold text-blue-600 dark:text-blue-400">sélectionnée</span> et l'année{' '}
            <span className="font-semibold text-purple-600 dark:text-purple-400">choisie</span>.
          </p>

          {/* Cartes d'aide */}
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl transform transition-all duration-700 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`} style={{ transitionDelay: '500ms' }}>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-blue-100 dark:border-blue-900/30 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Vérifiez l'année</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Essayez une autre année dans le filtre ci-dessus
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-purple-100 dark:border-purple-900/30 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <MapPin className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Changez la commune</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Sélectionnez une autre commune existante
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-pink-100 dark:border-pink-900/30 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg">
                  <FileText className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Consulter des données</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Visualiser une autre action par type de programme
              </p>
            </div>
          </div>

          {/* Badge informatif */}
          <div className={`mt-8 inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-lg transform transition-all duration-700 hover:scale-105 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`} style={{ transitionDelay: '600ms' }}>
            <RefreshCw className="h-5 w-5" />
            <span className="font-medium">Essayez de modifier vos filtres</span>
          </div>
        </div>
      </td>
    </tr>
  );
};


const AdminProgrammes = () => {
  const { user } = useContext(AuthContext);
  const { getAccentStyles } = useContext(ThemeContext);
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProgramme, setCurrentProgramme] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('TOUS');
  const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState('success');
  const [selectedCommune, setSelectedCommune] = useState('');
  const itemsPerPage = 7;
  const [highlightedId, setHighlightedId] = useState(null);
  const [selectedAnnee, setSelectedAnnee] = useState('');


  // ✅ AJOUTER CETTE LIGNE
  const socketRef = useRef(null);

  // ✅ NOUVEAU useEffect pour Socket.IO côté ADMIN
  useEffect(() => {
    const getSocketUrl = () => {
      if (import.meta.env.PROD) {
        return window.location.origin;
      }
      return import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227';
    };

    socketRef.current = io(getSocketUrl(), {
      auth: { token: localStorage.getItem('token') },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('✅ Socket.IO Admin connecté');
    });

    if (user?.role === 'ADMIN') {
      socket.emit('join_room', {
        userId: user.id,
        role: user.role
      });

      // ✅ Écouter les nouveaux programmes (notification uniquement)
      socket.on('nouveau_programme', (data) => {
        console.log('📥 Nouveau programme soumis:', data);

        // ⚠️ PAS d'invalidation manuelle ici, React Query gère automatiquement
        // Les données se rafraîchiront automatiquement grâce à refetchInterval
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [user]); // ⚠️ Retirer queryClient des dépendances


  const typeProgrammes = [
    { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Liste des programmes d\'administration et coordination' },
    { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement socio-économique et culturel', subtitle: 'Liste des programmes de développement socio-économique et culturel' },
    { value: 'SANTE', label: 'Santé', subtitle: 'Liste des programmes de santé' }
  ];

  const { data: programmes, isLoading: dataLoading } = useQuery({
    queryKey: ['admin-programmes'],
    queryFn: async () => {
      const response = await axios.get('/api/programmes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    // ✅ AJOUTEZ ces options pour rafraîchissement automatique
    refetchInterval: 3000, // Rafraîchir toutes les 3 secondes
    refetchOnWindowFocus: true, // Rafraîchir quand l'admin revient sur l'onglet
    refetchIntervalInBackground: true, // Continuer à rafraîchir même en arrière-plan
  });

  const { data: communes } = useQuery({
    queryKey: ['communes'],
    queryFn: async () => {
      const response = await axios.get('/api/communes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, commentaire }) => {
      setIsLoading(true);
      return axios.put(`/api/programmes/${id}/approve`, { commentaire }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      setTimeout(() => {
        setIsLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setIsModalOpen(false);
          queryClient.invalidateQueries(['admin-programmes']);
          toast.success("Programme approuvé avec succès !", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            theme: "colored",
          });
        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsLoading(false);
        toast.error(
          error.response?.data?.message || "Erreur lors de l'approbation"
        );
      }, 1000);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, commentaire }) => {
      setIsLoading(true);
      return axios.put(`/api/programmes/${id}/reject`, { commentaire }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      setTimeout(() => {
        setIsLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setIsModalOpen(false);
          queryClient.invalidateQueries(['admin-programmes']);
          toast.error("Programme rejeté !", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            theme: "colored",
          });

        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsLoading(false);
        toast.error(
          error.response?.data?.message || 'Erreur lors du rejet',
          'error'
        );
      }, 1000);
    }
  });

  const handleApprove = (programme) => {
    setCurrentProgramme({ ...programme, action: 'approve' });
    setIsModalOpen(true);
  };

  const handleReject = (programme) => {
    setCurrentProgramme({ ...programme, action: 'reject' });
    setIsModalOpen(true);
  };

  const handleView = (programme) => {
    setCurrentProgramme({ ...programme, action: 'view' });
    setIsModalOpen(true);
  };

  const handleSubmitAction = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const commentaire = formData.get('commentaire');

    if (currentProgramme.action === 'approve') {
      approveMutation.mutate({ id: currentProgramme.id, commentaire });
    } else if (currentProgramme.action === 'reject') {
      if (!commentaire || commentaire.trim() === '') {
        toast.error('Un commentaire est obligatoire pour rejeter un programme');
        return;
      }
      rejectMutation.mutate({ id: currentProgramme.id, commentaire });
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCommune('');
    setFilterStatus('TOUS');
    setCurrentPage(1);
    setSelectedAnnee('');
  };

  // Filtrage et pagination avec useMemo
  const { paginatedData, totalPages, totalItems } = useMemo(() => {
    if (!programmes) return { paginatedData: [], totalPages: 0, totalItems: 0 };

    const filtered = programmes.filter(programme => {
      const matchesTab = programme.typeProgramme === activeTab;
      const matchesSearch = programme.commune?.nomCommune.toLowerCase().includes(searchTerm.toLowerCase()) ||
        programme.annee.toString().includes(searchTerm);
      const matchesStatus = filterStatus === 'TOUS' || programme.statut === filterStatus;
      const matchesCommune = !selectedCommune || programme.commune?.id === selectedCommune;
      console.log('Selected Commune:', selectedCommune);
      console.log('Programme Commune ID:', programme.commune?.id);

      // ✅ AJOUTEZ CETTE NOUVELLE LIGNE
      const matchesAnnee = !selectedAnnee || programme.annee.toString() === selectedAnnee;

      return matchesTab && matchesSearch && matchesStatus && matchesCommune && matchesAnnee;
    });

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginated = filtered.slice(startIndex, endIndex);
    const pages = Math.ceil(filtered.length / itemsPerPage);

    return {
      paginatedData: paginated,
      totalPages: pages,
      totalItems: filtered.length
    };
  }, [programmes, activeTab, searchTerm, filterStatus, selectedCommune, currentPage, itemsPerPage, selectedAnnee]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const currentTypeLabel = typeProgrammes.find(t => t.value === activeTab);

  return (
    <>
      <style>{`
        @keyframes loader-left {
          0% { z-index: 20; opacity: 0; transform: translate(-20px, -6px); }
          20% { z-index: 10; opacity: 1; transform: translate(0px, 0px); }
          40% { z-index: 9; transform: translate(0px, 4px); }
          60% { z-index: 8; transform: translate(0px, 8px); }
          80% { z-index: 7; opacity: 1; transform: translate(0px, 12px); }
          100% { z-index: 5; transform: translate(0px, 30px); opacity: 0; }
        }
        @keyframes loader-right {
          0% { z-index: 20; opacity: 0; transform: translate(20px, -6px); }
          20% { z-index: 10; opacity: 1; transform: translate(0px, 0px); }
          40% { z-index: 9; transform: translate(0px, 4px); }
          60% { z-index: 8; transform: translate(0px, 8px); }
          80% { z-index: 7; opacity: 1; transform: translate(0px, 12px); }
          100% { z-index: 5; transform: translate(0px, 30px); opacity: 0; }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>

      {/*<div className="p-4 sm:p-7">*/}
      <div className="p-4 sm:p-6 lg:p-7 max-w-[1920px] mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-4">
          <h1 className="text-xl sm:text-2xl -mt-1 font-bold dark:text-white">
            Validation des Programmes
          </h1>
        </div>

        {/* Onglets de navigation */}
        <div className="mb-2 border-b border-gray-50 dark:border-gray-950 overflow-x-auto">
          <div className="flex -space-x-7 min-w-max">
            {typeProgrammes.map((type) => (
              <button
                key={type.value}
                onClick={() => {
                  setActiveTab(type.value);
                  setCurrentPage(1);
                }}
                className={`-left-5 px-4 sm:px-6 py-3 text-md sm:text-md font-medium transition-all relative whitespace-nowrap ${activeTab === type.value
                  ? 'text-gray-900 dark:text-white'
                  : 'text-gray-600 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
              >
                {type.label}
                {activeTab === type.value && (
                  <div
                    className="absolute bottom-1 left-5 right-5 h-1 rounded-t-full transition-all"
                    style={getAccentStyles('background')}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Sous-titre animé */}
        <div className="mb-4">
          <p className="text-base text-lg font-normal text-gray-950 dark:text-gray-300 animate-fade-in">
            {currentTypeLabel?.subtitle}
          </p>
        </div>

        <div className="mb-4">
          <div className="flex flex-col md:flex-row items-center gap-4">
            {/* Champ recherche avec icône */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher par commune ou année..."
                className="w-full sm:w-[322px] h-[45px] p-3 pl-10 border border-b-2 border-gray-500 rounded
                dark:bg-slate-950 dark:border-gray-600 dark:text-white focus:ring-1 focus:ring-primary-500 transition-all text-sm"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
              {/* Icône positionnée */}
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>

            <input
              type="number"
              placeholder="Année (ex: 2025)"
              value={selectedAnnee}
              onChange={(e) => {
                setSelectedAnnee(e.target.value);
                setCurrentPage(1);
              }}
              className="-mr-1 p-3 border border-b-2 border-gray-400 bg-white rounded dark:bg-slate-900 dark:border-gray-600
              dark:text-white focus:ring-1 focus:ring-primary-500 transition-all md:w-36 text-sm h-[44px] "
            />
            {/* Filtre par commune */}
            <select
              value={selectedCommune}
              onChange={(e) => {
                setSelectedCommune(e.target.value);
                setCurrentPage(1);
              }}
              className="cursor-pointer -mr-1 p-3 h-[44px] border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-48 text-sm"
            >
              <option value="">Toutes les communes</option>
              {communes?.map((commune) => (
                <option key={commune.id} value={commune.id}>
                  {commune.nomCommune}
                </option>
              ))}
            </select>

            {/* Filtre par statut */}
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="cursor-pointer -mr-1 p-3 border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                 dark:text-white focus:ring-2 focus:ring-primary-500  transition-all md:w-40 text-sm"
            >
              <option value="TOUS">Tous les statuts</option>
              <option value="EN_ATTENTE">En attente</option>
              <option value="APPROUVE">Approuvé</option>
              <option value="REJETE">Rejeté</option>
            </select>



            {/* Bouton reinitialiser */}
            <button
              onClick={resetFilters}
              className="sm:w-auto px-36 sm:px-10 h-[45px] py-2 rounded bg-slate-200 dark:bg-slate-800 text-gray-700 
              dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-bold"
            >
              <RefreshCw size={16} />
              Réinitialiser
            </button>
          </div>
        </div>

        <SearchResultsHeader
          totalItems={totalItems}
          searchTerm={searchTerm}
          filterStatus={filterStatus}
          selectedAnnee={selectedAnnee}
        />

        {dataLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl shadow-sm">
              <table className="min-w-full">
                <thead className="bg-gray-100 dark:bg-slate-800 ease-in-out duration-300">
                  <tr className="border-b dark:border-gray-800">
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Année</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Commune</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Objectif Global</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Indicateur Impact</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Hypothèse</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Source Vérification</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Statut</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Recommandation</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap sticky right-0 bg-gray-100 dark:bg-slate-800">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                  {paginatedData.length === 0 ? (
                    <EmptyState searchTerm={searchTerm} filterStatus={filterStatus} />
                  ) : (
                    paginatedData.map((programme) => (

                      <tr
                        key={programme.id}
                        id={`programme-${programme.id}`} // AJOUTEZ CECI
                        className={`hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors duration-150 ${highlightedId === programme.id ? 'bg-yellow-10 dark:bg-yellow-900/20' : ''
                          }`}>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Calendar size={16} className="text-green-500" />
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {programme.annee}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1">
                              <MapPin size={16} className="text-purple-600" />
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {programme.commune?.nomCommune || 'N/A'}
                              </span>
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {programme.commune?.district?.nomDistrict}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[200px]">
                            <div className="truncate" title={programme.objectifGlobal}>
                              {programme.objectifGlobal || '-'}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[150px] truncate" title={programme.indicateur}>
                            {programme.indicateur || '-'}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[150px] truncate" title={programme.hypothese}>
                            {programme.hypothese || '-'}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[150px] truncate" title={programme.sourceVerification}>
                            {programme.sourceVerification || '-'}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${programme.statut === 'APPROUVE' ? 'bg-green-100 text-green-800' :
                            programme.statut === 'REJETE' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                            {programme.statut}
                          </span>
                        </td>
                        <td className="px-3 sm:px-6 py-3">
                          <div className="max-w-[150px]">
                            {programme.commentaireAdmin ? (
                              <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate block" title={programme.commentaireAdmin}>
                                {programme.commentaireAdmin.length > 30
                                  ? programme.commentaireAdmin.substring(0, 30) + '...'
                                  : programme.commentaireAdmin}
                              </span>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 whitespace-nowrap sticky right-0 bg-white dark:bg-slate-950">
                          <div className="flex space-x-1 sm:space-x-2">
                            {programme.statut === 'EN_ATTENTE' && (
                              <>
                                <button
                                  onClick={() => handleApprove(programme)}
                                  className="p-1.5 sm:p-2 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                  title="Approuver"
                                >
                                  <Check className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                </button>
                                <button
                                  onClick={() => handleReject(programme)}
                                  className="p-1.5 sm:p-2 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                  title="Rejeter"
                                >
                                  <X className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleView(programme)}
                              className="p-1.5 sm:p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                              title="Voir"
                            >
                              <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {totalPages > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                itemsPerPage={itemsPerPage}
                totalItems={totalItems}
              />
            )}
          </>
        )}

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={
            currentProgramme?.action === 'view' ? 'Détails du Programme' :
              currentProgramme?.action === 'approve' ? 'Approuver le Programme' : 'Rejeter le Programme'
          }
          loading={isLoading}
          success={showSuccess}
        >
          {currentProgramme?.action === 'view' ? (
            <div className="space-y-4">
              {/* Ligne 1: Type et Commune */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-md font-semibold mb-1 text-gray-900 dark:text-gray-300">Commune</h3>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-purple-500" />
                    <span className="text-md text-orange-700 dark:text-orange-200">
                      {currentProgramme.commune?.nomCommune}
                    </span>
                  </div>
                  <p className="text-sm text-yellow-800 dark:text-yellow-100 mt-1">
                    District : {currentProgramme.commune?.district?.nomDistrict}
                  </p>
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Type de Programme</h3>
                  <div className="flex items-center gap-2">
                    <List size={18} className="text-purple-500" />
                    <p className="text-sm text-gray-900 dark:text-white">
                      {typeProgrammes.find(t => t.value === currentProgramme.typeProgramme)?.label}
                    </p>
                  </div>
                </div>
              </div>

              {/* Ligne 2: Année et Statut */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-pink-50 dark:bg-pink-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Année</h3>
                  <div className="flex items-center gap-2">
                    <Calendar size={18} className="text-green-500" />
                    <span className="text-sm text-gray-900 dark:text-white">{currentProgramme.annee}</span>
                  </div>
                </div>
                <div className="bg-slate-100 dark:bg-slate-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Statut</h3>
                  <span className={`px-3 py-1 rounded-full text-sm ${currentProgramme.statut === 'APPROUVE' ? 'bg-green-100 text-green-800' :
                    currentProgramme.statut === 'REJETE' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                    {currentProgramme.statut}
                  </span>
                </div>
              </div>

              {/* Ligne 3: Objectif Global */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h3 className="text-sm font-semibold mb-2 text-blue-800 dark:text-blue-300">Objectif Global</h3>
                <p className="text-sm text-gray-900 dark:text-white">
                  {currentProgramme.objectifGlobal || 'Non défini'}
                </p>
              </div>

              {/* Ligne 4: Indicateur et Source */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-300">Indicateur Impact</h3>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {currentProgramme.indicateur || 'Non défini'}
                  </p>
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-orange-700 dark:text-orange-300">Source de Vérification</h3>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {currentProgramme.sourceVerification || 'Non définie'}
                  </p>
                </div>
              </div>

              {/* Ligne 5: Hypothèse */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                <h3 className="text-sm font-semibold mb-2 text-yellow-800 dark:text-yellow-300">Hypothèse</h3>
                <p className="text-sm text-gray-900 dark:text-white">
                  {currentProgramme.hypothese || 'Non définie'}
                </p>
              </div>

              {currentProgramme.commentaireAdmin && (
                <div className={`mt-1 p-4 rounded-lg border-l-4 ${currentProgramme.statut === 'APPROUVE'
                  ? 'bg-green-50 border-green-400 dark:bg-green-900/20'
                  : 'bg-red-50 border-red-400 dark:bg-red-900/20'
                  }`}>
                  <h1 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                    Recommandation
                  </h1>
                  {/* REMPLACEZ la balise <p> par : */}
                  <div className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap break-words max-h-60 overflow-y-auto">
                    {currentProgramme.commentaireAdmin}
                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <Button onClick={() =>
                  setIsModalOpen(false)}
                  className="bg-gray-600 text-white dark:bg-slate-800 w-[185px] hover:bg-gray-700">
                  Fermer
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitAction} className="space-y-4">
              <div>
                <label className="block text-xl font-medium mb-1 dark:text-gray-300">
                  Recommandation {currentProgramme?.action === 'reject' && '(obligatoire)'}
                </label>
                <textarea
                  name="commentaire"
                  className="w-full p-2 border border-b-2 border-gray-500 dark:border-gray-300 rounded-lg dark:bg-slate-800 dark:border-gray-600 dark:text-white"
                  rows="6"
                  required={currentProgramme?.action === 'reject'}
                  placeholder="Ajoutez un commentaire..."
                />
              </div>
              <div className="flex justify-center gap-4">
                <Button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-[170px] bg-gray-600 h-[43px] text-white dark:bg-slate-800 hover:bg-slate-700"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  className={currentProgramme?.action === 'approve'
                    ? 'w-[162px] bg-green-500 hover:bg-green-600 text-white'
                    : 'w-[162px] bg-red-500 hover:bg-red-600 text-white'
                  }
                >
                  {currentProgramme?.action === 'approve' ? 'Approuver' : 'Rejeter'}
                </Button>
              </div>
            </form>
          )}
        </Modal>
        <SuccessNotification
          show={showNotification}
          message={notificationMessage}
          type={notificationType}
          onClose={() => setShowNotification(false)}
        />
      </div>
    </>
  );
};
export default AdminProgrammes;