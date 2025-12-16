import React, { useState, useContext, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Plus, Edit, Trash2, RefreshCw, X, Search, FileText } from 'lucide-react';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';


// Composant Icône de poubelle animée
const AnimatedTrashIcon = () => {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    setIsVisible(true);
  }, []);
  return (
    <div className="flex justify-center mb-6">
      <svg width="180" height="180" viewBox="0 0 48 48" className="w-28 h-28">
        <path
          className={`fill-orange-400 transition-all duration-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
          style={{
            strokeDasharray: 100,
            strokeDashoffset: isVisible ? 0 : 100,
            transition: 'stroke-dashoffset 0.5s ease-in-out'
          }}
          d="M24 21.3L12.7 10L26 1.7L38.3 10z"
        />
        <path
          className={`fill-orange-300 transition-all duration-1000 delay-200 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
          style={{
            strokeDasharray: 100,
            strokeDashoffset: isVisible ? 0 : 100,
            transition: 'stroke-dashoffset 1s ease-in-out 0.2s'
          }}
          d="M24 21.3L12.7 10L17 4.7L38.3 10z"
        />
        <path
          className={`fill-purple-400 transition-all duration-1500 delay-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
          style={{
            strokeDasharray: 150,
            strokeDashoffset: isVisible ? 0 : 150,
            transition: 'stroke-dashoffset 1.5s ease-in-out 0.5s'
          }}
          d="M30.6 44H17.4c-2 0-3.7-1.4-4-3.4L9 11h30l-4.5 29.6c-.3 2-2 3.4-3.9 3.4z"
        />
        <path
          className={`fill-purple-600 transition-all duration-2000 delay-700 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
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
      <svg
        width="200"
        height="200"
        viewBox="0 0 24 24"
        className="w-24 h-24"
      >
        <path
          className={`fill-green-600 transition-all duration-300 delay-200 ${isVisible ? 'opacity-100' : 'opacity-0'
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
  title = "Voulez vous vraiment supprimer cette commune ?"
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
        className={`absolute inset-0 bg-black transition-opacity duration-300 ${isOpen && !isClosing ? 'opacity-50' : 'opacity-0'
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
            <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
              }`}>
              <Loader3D />
              <p className="mt-6 text-gray-600 dark:text-gray-300 text-lg font-medium">
                Suppression en cours...
              </p>
            </div>
          </div>
        ) : success ? (
          <div className="text-center py-8">
            <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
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
        className={`absolute inset-0 bg-black transition-opacity duration-500 ${isOpen && !isClosing ? 'opacity-50' : 'opacity-0'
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
              <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
                }`}>
                <Loader3D />
                <p className="mt-6 text-lg text-gray-600 dark:text-gray-300 font-medium">
                  Traitement en cours...
                </p>
              </div>
            </div>
          ) : success ? (
            <div className="p-12 text-center">
              <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
                }`}>
                <AnimatedSuccessIcon />
                <p className="mt-4 text-green-600 text-xl font-medium">
                  Opération effectuée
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

const SearchResultsHeader = ({ totalItems, searchTerm, selectedDistrict, districts }) => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, [totalItems, searchTerm, selectedDistrict]);

  if (!searchTerm && !selectedDistrict) return null;

  const districtName = districts?.find(d => d.id === selectedDistrict)?.nomDistrict;

  return (
    <div className={`mb-4 transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
      }`}>
      <div className="bg-blue-50 dark:bg-blue-900/20 border-l-[5px] rounded-l-lg border-blue-500 p-4 rounded-r-lg">
        <p className="text-blue-700 dark:text-blue-300 font-medium">
          {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
          {searchTerm && ` pour "${searchTerm}"`}
          {districtName && ` dans le district "${districtName}"`}
        </p>
      </div>
    </div>
  );
};

// Composant EmptyState
const EmptyState = ({ searchTerm, selectedDistrict }) => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <tr>
      <td colSpan="3" className="px-6 py-16">
        <div className={`flex flex-col items-center justify-center transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}>
          <div className="relative">
            <FileText
              className={`h-24 w-24 text-gray-300 dark:text-gray-600 transform transition-all duration-500 ${isVisible ? 'scale-100 rotate-0' : 'scale-50 rotate-45'
                }`}
              style={{ transitionDelay: '200ms' }}
            />
            <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-500 ${isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
              }`} style={{ transitionDelay: '400ms' }}>
              <div className="h-32 w-32 rounded-full bg-gray-100 dark:bg-gray-800 -z-10" />
            </div>
          </div>

          <h3 className={`mt-6 text-xl font-semibold text-gray-700 dark:text-gray-300 transform transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`} style={{ transitionDelay: '300ms' }}>
            {searchTerm || selectedDistrict ? 'Aucun résultat trouvé' : 'Aucune commune disponible'}
          </h3>

          <p className={`mt-2 text-gray-500 dark:text-gray-400 text-center max-w-md transform transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`} style={{ transitionDelay: '400ms' }}>
            {searchTerm || selectedDistrict
              ? 'Essayez de modifier vos critères de recherche ou de filtrage.'
              : 'Aucune commune ne correspond à vos critères.'}
          </p>
        </div>
      </td>
    </tr>
  );
};

const Communes = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();

  // États existants
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCommune, setCurrentCommune] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  // Nouveaux états
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState('success');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  // Récupérer les communes avec leurs districts
  const { data: communes, isLoading: dataLoading } = useQuery({
    queryKey: ['communes'],
    queryFn: async () => {
      const response = await axios.get('/api/communes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les districts pour le select
  const { data: districts } = useQuery({
    queryKey: ['districts'],
    queryFn: async () => {
      const response = await axios.get('/api/districts', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Filtrage et pagination avec useMemo
  const { paginatedData, totalPages, totalItems } = useMemo(() => {
    if (!communes) return { paginatedData: [], totalPages: 0, totalItems: 0 };

    const filtered = communes.filter(commune => {
      const matchesSearch = commune.nomCommune.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDistrict = !selectedDistrict || commune.districtId === selectedDistrict;
      return matchesSearch && matchesDistrict;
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
  }, [communes, searchTerm, selectedDistrict, currentPage, itemsPerPage]);

  // Fonction pour afficher les notifications
  const showSuccessNotification = (message, type = 'success') => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 4000);
  };

  // Créer une commune
  const createMutation = useMutation({
    mutationFn: (newCommune) => {
      setIsLoading(true);
      return axios.post('/api/communes', newCommune, {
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
          queryClient.invalidateQueries(['communes']);
          showSuccessNotification('Commune créée avec succès');
        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsLoading(false);
        showSuccessNotification(
          error.response?.data?.message || 'Erreur lors de la création',
          'error'
        );
      }, 1000);
    }
  });

  // Mettre à jour une commune
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => {
      setIsLoading(true);
      return axios.put(`/api/communes/${id}`, data, {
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
          queryClient.invalidateQueries(['communes']);
          showSuccessNotification('Commune mise à jour avec succès');
        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsLoading(false);
        showSuccessNotification(
          error.response?.data?.message || 'Erreur lors de la mise à jour',
          'error'
        );
      }, 1000);
    }
  });

  // Supprimer une commune
  const deleteMutation = useMutation({
    mutationFn: (id) => {
      setIsLoading(true);
      return axios.delete(`/api/communes/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      setTimeout(() => {
        setIsLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setIsDeleteModalOpen(false);
          queryClient.invalidateQueries(['communes']);
          showSuccessNotification('Commune supprimée avec succès');

          // Ajuster la page courante si nécessaire après suppression
          const newTotalItems = (communes?.length || 1) - 1;
          const newTotalPages = Math.ceil(newTotalItems / itemsPerPage);
          if (currentPage > newTotalPages && newTotalPages > 0) {
            setCurrentPage(newTotalPages);
          }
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
    setCurrentCommune({ nomCommune: '', districtId: '' });
    setIsModalOpen(true);
  };

  const handleEdit = (commune) => {
    setCurrentCommune(commune);
    setIsModalOpen(true);
  };

  const handleDelete = (commune) => {
    setCurrentCommune(commune);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (currentCommune?.id) {
      deleteMutation.mutate(currentCommune.id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    if (currentCommune.id) {
      updateMutation.mutate({ id: currentCommune.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedAnnee('');
        setFilterStatus('TOUS');
        setCurrentPage(1);
    };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <>
      <style jsx>{`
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
      `}</style>

      <div className="p-4 sm:p-7 ">

        {/* Titre */}
        <h1 className="text-xl sm:text-2xl font-bold dark:text-white">
          Listes de Communes
        </h1>

        {/* Ligne avec recherche, réinitialiser et nouveau district */}
        <div className="flex justify-between items-center mt-8 mb-4">
          {/* Partie gauche : recherche + réinitialiser */}
          <div className="flex items-center gap-3">
            {/* Champ de recherche */}
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher une commune..."
                className="w-full sm:w-[322px] p-3 pl-10 border border-gray-400 rounded-lg 
                    dark:bg-slate-950 dark:border-gray-600 dark:text-white 
                    focus:ring-1 focus:ring-primary-500 transition-all text-sm"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>

            {/* Bouton filtre */}
            {/* Filtre par district */}
            <select
              value={selectedDistrict}
              onChange={(e) => {
                setSelectedDistrict(e.target.value);
                setCurrentPage(1);
              }}
              className="cursor-pointer p-3 border border-gray-300 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                  dark:text-white focus:ring-2 focus:ring-primary-500 
                  transition-all md:w-48 text-sm"
            >
              <option value="">Tous les districts</option>
              {districts?.map((district) => (
                <option key={district.id} value={district.id}>
                  {district.nomDistrict}
                </option>
              ))}
            </select>

            {/* Bouton réinitialiser */}


            <button
              onClick={resetFilters}
              className="sm:w-auto px-36 sm:px-10 h-[44px] -mr-6 4 py-2 rounded bg-slate-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300  
                                hover:bg-gray-200 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-bold"
            >
              <RefreshCw size={16} />
              Réinitialiser
            </button>

            <Button
              onClick={() => {
                setSearchTerm('');
                setSelectedDistrict('');
                setCurrentPage(1);
              }}
              className="w-[200px] h-[42px] border-gray-200 bg-slate-100 text-black dark:bg-slate-900 border border-b-1
                 font-bold dark:text-white focus:outline-none focus:ring-0 hover:bg-gray-100 px-4"
            >
              Réinitialiser
            </Button>
          </div>

          {/* Partie droite : bouton Nouveau District */}
          <Button
            onClick={handleCreate}
            className="flex items-center gap-2 w-[200px] bg-primary-600 hover:bg-primary-700 text-white transform transition-all duration-200 hover:scale-105"
          >
            <Plus size={24} /> Nouvelle Commune
          </Button>
        </div>

        <SearchResultsHeader
          totalItems={totalItems}
          searchTerm={searchTerm}
          selectedDistrict={selectedDistrict}
          districts={districts}
        />

        {dataLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="rounded-2xl overflow-hidden min-w-full">
              <thead className="bg-gray-100 dark:bg-slate-800 ease-in-out duration-300">
                <tr className="border-b dark:border-gray-800 ease-in-out duration-300">
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400">
                    Nom de la Commune
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400">
                    District
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                {paginatedData.length === 0 ? (
                  <EmptyState searchTerm={searchTerm} selectedDistrict={selectedDistrict} />
                ) : (
                  paginatedData.map((commune) => (
                    <tr
                      key={commune.id}
                      className="table-row hover:bg-gray-50 dark:hover:bg-slate-950 transition-colors duration-150"
                    >

                      <td className="px-6 py-4 font-medium text-base text-gray-700 dark:text-slate-50 whitespace-nowrap ease-in-out duration-300">
                        {commune.nomCommune}
                      </td>
                      <td className="px-6 py-4 font-medium text-base text-gray-700 dark:text-slate-50 whitespace-nowrap ease-in-out duration-300">
                        {commune.district?.nomDistrict || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-base font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(commune)}
                            className="p-2 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                          >
                            <Edit size={24} />
                          </button>
                          <button
                            onClick={() => handleDelete(commune)}
                            className="p-2 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                          >
                            <Trash2 size={24} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
            totalItems={totalItems}
          />
        )}

        {/* Modal principal avec animations */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={currentCommune?.id ? 'Modifier la Commune' : 'Créer une Nouvelle Commune'}
          loading={isLoading}
          success={showSuccess}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                Nom de la Commune
              </label>
              <input
                type="text"
                name="nomCommune"
                defaultValue={currentCommune?.nomCommune}
                className="w-full p-3 border rounded-lg dark:bg-dark-700 dark:border-gray-600 
                         focus:ring-2 focus:ring-primary-500 focus:border-transparent
                         transition-all duration-200"
                placeholder="Entrez le nom de la commune"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                District
              </label>
              <select
                name="districtId"
                defaultValue={currentCommune?.districtId}
                className="w-full p-3 cursor-pointer border rounded-lg dark:bg-dark-700 dark:border-gray-600 
                         focus:ring-2 focus:ring-primary-500 focus:border-transparent
                         transition-all duration-200"
                required
              >
                <option value="">Sélectionnez un district</option>
                {districts?.map((district) => (
                  <option key={district.id} value={district.id}>
                    {district.nomDistrict}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-center gap-2 pt-4">
              <Button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="bg-gray-200 w-[150px] h-[42px]  dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 
                         transform transition-all duration-200 hover:scale-105"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-primary-600 w-[150px] h-[42px] hover:bg-primary-700 text-white transform transition-all duration-200 hover:scale-105"
                loading={isLoading}
              >
                {currentCommune?.id ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Modal de suppression avec animations */}
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleConfirmDelete}
          loading={isLoading}
          success={showSuccess}
          title={`Voulez vous vraiment supprimer la commune "${currentCommune?.nomCommune}" ?`}
        />

        {/* Notification de succès/erreur */}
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

export default Communes;