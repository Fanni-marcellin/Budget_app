import React, { useState, useContext, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Plus, Edit, Trash2, Eye, X } from 'lucide-react';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { toast } from 'react-toastify';

// Composant Icône de poubelle animée
const AnimatedTrashIcon = () => {
  const [isVisible, setIsVisible] = useState(false);
  
  React.useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="flex justify-center mb-6">
      <svg width="150" height="150" viewBox="0 0 48 48" className="w-20 h-20">
        <path
          className={`fill-orange-400 transition-all duration-500 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ 
            strokeDasharray: 100,
            strokeDashoffset: isVisible ? 0 : 100,
            transition: 'stroke-dashoffset 0.5s ease-in-out'
          }}
          d="M24 21.3L12.7 10L26 1.7L38.3 10z"
        />
        <path
          className={`fill-orange-300 transition-all duration-1000 delay-200 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ 
            strokeDasharray: 100,
            strokeDashoffset: isVisible ? 0 : 100,
            transition: 'stroke-dashoffset 1s ease-in-out 0.2s'
          }}
          d="M24 21.3L12.7 10L17 4.7L38.3 10z"
        />
        <path
          className={`fill-purple-400 transition-all duration-1500 delay-500 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ 
            strokeDasharray: 150,
            strokeDashoffset: isVisible ? 0 : 150,
            transition: 'stroke-dashoffset 1.5s ease-in-out 0.5s'
          }}
          d="M30.6 44H17.4c-2 0-3.7-1.4-4-3.4L9 11h30l-4.5 29.6c-.3 2-2 3.4-3.9 3.4z"
        />
        <path
          className={`fill-purple-600 transition-all duration-2000 delay-700 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ 
            strokeDasharray: 100,
            strokeDashoffset: isVisible ? 0 : 100,
            transition: 'stroke-dashoffset 2s ease-in-out 0.7s'
          }}
          d="M38 13H10c-1.1 0-2-.9-2-2s.9-2 2-2h28c1.1 0 2 .9 2 2s-.9 2-2 2z"
        />
      </svg>
    </div>
  );
};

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
          className={`fill-green-600 transition-all duration-300 delay-200 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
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

// Modal de suppression
const DeleteModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  loading = false,
  success = false,
  title = "Voulez vous vraiment supprimer ce programme ?"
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
        className={`absolute inset-0 bg-black transition-opacity duration-300 ${
          isOpen && !isClosing ? 'opacity-50' : 'opacity-0'
        }`}
        onClick={handleClose}
      />
      
      <div 
        className={`
          relative bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4
          transform transition-all duration-500 ease-out
          ${isOpen && !isClosing 
            ? 'scale-100 rotate-0 opacity-100' 
            : 'scale-75 rotate-12 opacity-0'
          }
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <div className="text-center py-8">
            <div className={`transform transition-all duration-700 delay-200 ${
              showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
            }`}>
              <Loader3D />
              <p className="mt-6 text-gray-600 dark:text-gray-300 text-lg font-medium">
                Suppression en cours...
              </p>
            </div>
          </div>
        ) : success ? (
          <div className="text-center py-8">
            <div className={`transform transition-all duration-700 delay-200 ${
              showContent ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
            }`}>
              <AnimatedSuccessIcon />
              <p className="mt-4 text-green-600 text-xl font-medium">
                Suppression effectuée
              </p>
            </div>
          </div>
        ) : (
          <>
            <AnimatedTrashIcon />
            
            <h3 className={`
              text-xl font-bold text-center text-gray-900 dark:text-white mb-4
              transform transition-all duration-500 delay-300
              ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}
            `}>
              {title}
            </h3>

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
        className={`absolute inset-0 bg-black transition-opacity duration-500 ${
          isOpen && !isClosing ? 'opacity-50' : 'opacity-0'
        }`}
        onClick={handleClose}
      />
      
      <div className="relative w-full max-w-2xl">
        <div 
          className={`
            bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-2xl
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
              <div className={`transform transition-all duration-700 delay-200 ${
                showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
              }`}>
                <Loader3D />
                <p className="mt-6 text-lg text-gray-600 dark:text-gray-300 font-medium">
                  Mise à jour en cours...
                </p>
              </div>
            </div>
          ) : success ? (
            <div className="p-12 text-center">
              <div className={`transform transition-all duration-700 delay-200 ${
                showContent ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
              }`}>
                <AnimatedSuccessIcon />
                <p className="mt-4 text-green-600 text-xl font-medium">
                  Mise à jour effectuée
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

const UserProgrammes = () => {
  const { user } = useContext(AuthContext);
  const { getAccentStyles } = useContext(ThemeContext);
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentProgramme, setCurrentProgramme] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('TOUS');
  const [highlightedId, setHighlightedId] = useState(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState('success');
  const itemsPerPage = 8;

  const typeProgrammes = [
    { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Liste des administrations' },
    { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement Économique et Social', subtitle: 'Développer des listes' },
    { value: 'SANTE', label: 'Santé', subtitle: 'Liste de santé' }
  ];

  useEffect(() => {
    const highlightParam = searchParams.get('highlight');
    if (highlightParam) {
      setHighlightedId(highlightParam);
      setTimeout(() => setHighlightedId(null), 3000);
      setTimeout(() => {
        const element = document.getElementById(`programme-${highlightParam}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  }, [searchParams]);

  const { data: programmes, isLoading: dataLoading } = useQuery({
    queryKey: ['user-programmes', user?.communeId],
    queryFn: async () => {
      const response = await axios.get('/api/programmes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: { communeId: user.communeId }
      });
      return response.data;
    },
    enabled: !!user
  });

  const showSuccessNotification = (message, type = 'success') => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 4000);
  };

  const createMutation = useMutation({
    mutationFn: (newProgramme) => {
      setIsLoading(true);
      return axios.post('/api/programmes', newProgramme, {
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
          queryClient.invalidateQueries(['user-programmes']);
          showSuccessNotification('Programme créé avec succès');
        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsLoading(false);
        showSuccessNotification(
          error.response?.data?.message || 'Erreur lors de la suppression', 
          'error'
        );
      }, 1000);
    }
  });

  const handleCreate = () => {
    setCurrentProgramme({
      typeProgramme: activeTab,
      objectifGlobal: '',
      sourceVerification: '',
      indicateur: '',
      hypothese: '',
      annee: new Date().getFullYear(),
      communeId: user.communeId
    });
    setIsViewMode(false);
    setIsModalOpen(true);
  };

  const handleEdit = (programme) => {
    if (programme.statut === 'APPROUVE') {
      toast.warning('Un programme approuvé ne peut pas être modifié');
      return;
    }
    setCurrentProgramme(programme);
    setIsViewMode(false);
    setIsModalOpen(true);
  };

  const handleView = (programme) => {
    setCurrentProgramme(programme);
    setIsViewMode(true);
    setIsModalOpen(true);
  };

  const handleDelete = (programme) => {
    setCurrentProgramme(programme);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (currentProgramme?.id) {
      deleteMutation.mutate(currentProgramme.id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    data.annee = parseInt(data.annee);
    data.communeId = user.communeId;

    if (currentProgramme.id) {
      updateMutation.mutate({ id: currentProgramme.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const { paginatedData, totalPages, totalItems } = useMemo(() => {
    if (!programmes) return { paginatedData: [], totalPages: 0, totalItems: 0 };

    const filtered = programmes.filter(programme => {
      const matchesTab = programme.typeProgramme === activeTab;
      const matchesSearch = programme.annee.toString().includes(searchTerm) ||
        programme.objectifGlobal?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'TOUS' || programme.statut === filterStatus;
      return matchesTab && matchesSearch && matchesStatus;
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
  }, [programmes, activeTab, searchTerm, filterStatus, currentPage, itemsPerPage]);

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

      <div className="p-4 sm:p-7 mt-1">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-xl sm:text-2xl font-bold dark:text-white">Mes Programmes</h1>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full sm:w-auto">
            {highlightedId && (
              <div className="bg-blue-100 border-l-4 border-blue-500 p-2 rounded w-full sm:w-auto">
                <p className="text-blue-700 text-sm font-medium">
                  Programme mis en évidence depuis la notification
                </p>
              </div>
            )}
            <Button
              onClick={handleCreate}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white transform transition-all duration-200 hover:scale-105 w-full sm:w-auto justify-center"
            >
              <Plus size={18} /> Nouveau Programme
            </Button>
          </div>
        </div>

        <div className="mb-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            {typeProgrammes.map((type) => (
              <button
                key={type.value}
                onClick={() => {
                  setActiveTab(type.value);
                  setCurrentPage(1);
                }}
                className={`px-4 sm:px-6 py-3 text-xs sm:text-sm font-medium transition-all relative whitespace-nowrap ${
                  activeTab === type.value
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                {type.label}
                {activeTab === type.value && (
                  <div
                    className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full transition-all"
                    style={getAccentStyles('background')}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <p className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-300 animate-fade-in">
            {currentTypeLabel?.subtitle}
          </p>
        </div>

        <div className="mb-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher par année ou objectif..."
                className="w-full p-3 pl-4 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all text-sm"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="p-3 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-48 text-sm"
            >
              <option value="TOUS">Tous les statuts</option>
              <option value="EN_ATTENTE">En attente</option>
              <option value="APPROUVE">Approuvé</option>
              <option value="REJETE">Rejeté</option>
            </select>
          </div>
        </div>

        {dataLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto shadow-md rounded-2xl">
              <table className="min-w-full">
                <thead className="bg-gray-100 dark:bg-slate-800 ease-in-out duration-300">
                  <tr className="border-b dark:border-gray-800">
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Année</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Objectif Global</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Indicateur</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Hypothèse</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Source Vérif.</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Statut</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Commentaire</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                  {paginatedData.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400 text-sm sm:text-lg">
                        Aucun programme disponible
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((programme) => (
                      <tr
                        key={programme.id}
                        id={`programme-${programme.id}`}
                        className={`hover:bg-gray-50 dark:hover:bg-slate-950 transition-colors duration-150 ${
                          highlightedId === programme.id ? 'bg-blue-100 dark:bg-blue-900/20' : ''
                        }`}
                      >
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">{programme.annee}</td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[120px] sm:max-w-xs truncate" title={programme.objectifGlobal}>
                            {programme.objectifGlobal}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[100px] sm:max-w-[150px] truncate" title={programme.indicateur}>
                            {programme.indicateur}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[100px] sm:max-w-[150px] truncate" title={programme.hypothese}>
                            {programme.hypothese}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[100px] sm:max-w-[150px] truncate" title={programme.sourceVerification}>
                            {programme.sourceVerification}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            programme.statut === 'APPROUVE' ? 'bg-green-100 text-green-800' :
                            programme.statut === 'REJETE' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {programme.statut}
                          </span>
                        </td>
                        <td className="px-3 sm:px-6 py-3">
                          <div className="max-w-[100px] sm:max-w-xs">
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
                        <td className="px-3 sm:px-6 py-3 whitespace-nowrap">
                          <div className="flex space-x-1 sm:space-x-2">
                            <button
                              onClick={() => handleView(programme)}
                              className="p-1.5 sm:p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                              title="Voir"
                            >
                              <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </button>
                            {programme.statut !== 'APPROUVE' && (
                              <>
                                <button
                                  onClick={() => handleEdit(programme)}
                                  className="p-1.5 sm:p-2 rounded-full bg-yellow-500 hover:bg-yellow-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                  title="Modifier"
                                >
                                  <Edit className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                </button>
                                <button
                                  onClick={() => handleDelete(programme)}
                                  className="p-1.5 sm:p-2 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                  title="Supprimer"
                                >
                                  <Trash2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage}
              totalItems={totalItems}
            />
          </>
        )}

        <Modal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          title={
            isViewMode ? 'Détails du Programme' :
            currentProgramme?.id ? 'Modifier le Programme' : 'Créer un Nouveau Programme'
          }
          loading={isLoading}
          success={showSuccess}
        >
          {isViewMode ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Type de Programme
                </label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">
                  {typeProgrammes.find(t => t.value === currentProgramme.typeProgramme)?.label}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Année
                </label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">
                  {currentProgramme.annee}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Objectif Global
                </label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">
                  {currentProgramme.objectifGlobal || 'Non défini'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Source de Vérification
                </label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">
                  {currentProgramme.sourceVerification || 'Non définie'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Indicateur
                </label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">
                  {currentProgramme.indicateur || 'Non défini'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Hypothèse
                </label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">
                  {currentProgramme.hypothese || 'Non définie'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Statut
                </label>
                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm ${
                  currentProgramme.statut === 'APPROUVE' ? 'bg-green-100 text-green-800' :
                  currentProgramme.statut === 'REJETE' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {currentProgramme.statut}
                </span>
              </div>
              {currentProgramme.commentaireAdmin && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Commentaire de l'Admin
                  </label>
                  <div className={`mt-1 p-3 rounded-lg border-l-4 ${
                    currentProgramme.statut === 'APPROUVE' ?
                    'bg-green-50 border-green-400 dark:bg-green-900/20' :
                    'bg-red-50 border-red-400 dark:bg-red-900/20'
                  }`}>
                    <p className="text-sm text-gray-900 dark:text-white">
                      {currentProgramme.commentaireAdmin}
                    </p>
                  </div>
                </div>
              )}
              <div className="pt-4 flex gap-2">
                {currentProgramme.statut !== 'APPROUVE' && (
                  <Button
                    onClick={() => {
                      setIsViewMode(false);
                    }}
                    className="bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    Modifier
                  </Button>
                )}
                <Button
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300"
                >
                  Fermer
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                  Type de Programme
                </label>
                <select
                  name="typeProgramme"
                  defaultValue={currentProgramme?.typeProgramme}
                  className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                  required
                >
                  <option value="ADMINISTRATION_COORDINATION">Administration et Coordination</option>
                  <option value="DEVELOPPEMENT_ECONOMIE_SOCIAL">Développement Économique et Social</option>
                  <option value="SANTE">Santé</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                  Année
                </label>
                <input
                  type="number"
                  name="annee"
                  defaultValue={currentProgramme?.annee || new Date().getFullYear()}
                  className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                  Objectif Global
                </label>
                <textarea
                  name="objectifGlobal"
                  defaultValue={currentProgramme?.objectifGlobal}
                  className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                  rows="3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                  Source de Vérification
                </label>
                <input
                  type="text"
                  name="sourceVerification"
                  defaultValue={currentProgramme?.sourceVerification}
                  className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                  Indicateur
                </label>
                <input
                  type="text"
                  name="indicateur"
                  defaultValue={currentProgramme?.indicateur}
                  className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                  Hypothèse
                </label>
                <input
                  type="text"
                  name="hypothese"
                  defaultValue={currentProgramme?.hypothese}
                  className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  className="bg-primary-600 hover:bg-primary-700 text-white"
                >
                  {currentProgramme?.id ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </form>
          )}
        </Modal>

        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleConfirmDelete}
          loading={isLoading}
          success={showSuccess}
          title="Voulez vous vraiment supprimer ce programme ?"
        />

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

export default UserProgrammes;