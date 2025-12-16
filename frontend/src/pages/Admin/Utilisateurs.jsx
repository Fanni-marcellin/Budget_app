// pages/Admin/Utilisateurs.jsx - Gestion des utilisateurs pour l'admin
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  Users, UserCheck, UserX, Clock, Mail, MapPin, Calendar, Search,
  Filter, MoreHorizontal, Check, X, Eye, RotateCcw, Trash2, Lock, Unlock
} from 'lucide-react';
import Button from '../../components/UI/Button';
import Card from '../../components/UI/Card';
import Pagination from '../../components/UI/Pagination';
import { toast } from 'react-toastify';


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

// Modal principal de gérer dynamiquement l'espace
const Modal = ({ isOpen, onClose, title = '', children, loading = false, success = false }) => {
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
      <div className={`relative w-full ${loading || success ? 'max-w-md' : 'max-w-2xl'}`}>
        <div
          className={`bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl transform transition-all duration-700 ease-out ${isOpen && !isClosing ? 'scale-100 opacity-100 rotate-0' : 'scale-90 opacity-0 rotate-3'
            }`}
          onClick={(e) => e.stopPropagation()}
        >
          {loading ? (
            <div className="p-12 text-center">
              <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
                <Loader3D />
                <p className="mt-6 text-lg text-gray-600 dark:text-gray-300 font-bold">Traitement en cours...</p>
              </div>
            </div>
          ) : success ? (
            <div className="p-12 text-center">
              <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
                <AnimatedSuccessIcon />
                <p className="mt-4 text-green-600 text-2xl font-medium">Opération effectuée avec succès</p>
              </div>
            </div>
          ) : (
            <>
              <div className={`bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-6 text-white transform transition-all duration-600 ease-out ${showContent ? 'translate-x-0' : '-translate-x-full'
                }`}>
                <div className="flex justify-between h-[14px] items-center">
                  <h2 className={`text-2xl font-bold transform transition-all duration-700 delay-200 ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`}>
                    {title}
                  </h2>
                  <button
                    onClick={handleClose}
                    className={`p-2 hover:bg-white/20 rounded-full transition-all duration-200 transform hover:scale-110 active:scale-95 ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                      }`}
                    style={{ transitionDelay: '400ms' }}
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
              <div className="p-8 max-h-[80vh] overflow-y-auto">
                <div className={`transform transition-all duration-700 delay-300 ease-out ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                  }`}>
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

// Icône de poubelle animée
const AnimatedTrashIcon = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [bounce, setBounce] = useState(false);

  React.useEffect(() => {
    const timer1 = setTimeout(() => setIsVisible(true), 100);
    const timer2 = setTimeout(() => setBounce(true), 800);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="flex justify-center mb-6">
      <div className={`transform transition-all duration-500 ${bounce ? 'animate-bounce' : ''}`}>
        <svg
          width="120"
          height="120"
          viewBox="0 0 48 48"
          className={`w-24 h-24 transform transition-all duration-700 ${isVisible ? 'scale-100 rotate-0' : 'scale-0 rotate-180'}`}
        >
          <path
            className={`fill-red-500 transition-all duration-700 delay-100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
            d="M38 13H10c-1.1 0-2-.9-2-2s.9-2 2-2h28c1.1 0 2 .9 2 2s-.9 2-2 2z"
          />
          <path
            className={`fill-red-600 transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6'}`}
            d="M24 21.3L12.7 10L26 1.7L38.3 10z"
          />
          <path
            className={`fill-red-400 transition-all duration-700 delay-300 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}
            d="M30.6 44H17.4c-2 0-3.7-1.4-4-3.4L9 11h30l-4.5 29.6c-.3 2-2 3.4-3.9 3.4z"
          />
          <line
            className={`stroke-red-700 transition-all duration-700 delay-400 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
            x1="20" y1="15" x2="18" y2="40"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            className={`stroke-red-700 transition-all duration-700 delay-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
            x1="24" y1="15" x2="24" y2="40"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            className={`stroke-red-700 transition-all duration-700 delay-600 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
            x1="28" y1="15" x2="30" y2="40"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className={`absolute mt-[95px] text-center transition-all duration-700 delay-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <div className="flex items-center gap-2 justify-center">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse delay-100"></div>
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse delay-200"></div>
        </div>
      </div>
    </div>
  );
};

// Modal de suppression animée
const DeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
  success = false,
  title = "Voulez-vous vraiment supprimer cet élément ?"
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
        className={`absolute inset-0 bg-black transition-opacity duration-300 ${isOpen && !isClosing ? 'opacity-50' : 'opacity-0'}`}
        onClick={handleClose}
      />
      <div
        className={`relative bg-white dark:bg-slate-900 rounded-2xl p-8 max-w-md w-full mx-4 transform transition-all duration-500 ease-out ${isOpen && !isClosing ? 'scale-100 rotate-0 opacity-100' : 'scale-75 rotate-12 opacity-0'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <div className="text-center py-8">
            <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
              <Loader3D />
              <p className="mt-6 text-gray-600 dark:text-gray-300 text-lg font-medium">
                Suppression en cours...
              </p>
            </div>
          </div>
        ) : success ? (
          <div className="text-center py-8">
            <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
              <AnimatedSuccessIcon />
              <p className="mt-4 text-green-600 text-xl font-medium">
                Suppression effectuée
              </p>
            </div>
          </div>
        ) : (
          <>
            <AnimatedTrashIcon />
            <h3 className={`text-xl font-bold text-center text-gray-900 dark:text-white mb-4 transform transition-all duration-500 delay-300 ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
              {title}
            </h3>
            <div className={`flex gap-4 justify-center mt-8 transform transition-all duration-600 delay-500 ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
              <button
                onClick={onConfirm}
                className="px-10 h-[42px] bg-red-500 hover:bg-red-600 text-white rounded font-medium transform transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
              >
                Supprimer
              </button>
              <button
                onClick={handleClose}
                className="px-12 h-[42px] bg-gray-600 dark:bg-gray-800 hover:bg-gray-700 text-white rounded font-medium transform transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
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

// Bannière de résultats de recherche
const SearchResultsHeader = ({ totalItems, searchTerm, statusFilter, roleFilter }) => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, [totalItems, searchTerm, statusFilter, roleFilter]);

  if (!searchTerm && statusFilter === 'TOUS' && roleFilter === 'TOUS') return null;

  const filters = [];
  if (searchTerm) filters.push(`"${searchTerm}"`);
  if (statusFilter !== 'TOUS') filters.push(`statut: ${statusFilter}`);
  if (roleFilter !== 'TOUS') filters.push(`rôle: ${roleFilter}`);

  return (
    <div className={`mb-4 transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
      <div className="bg-gradient-to-r from-blue-300 to-blue-10 dark:from-blue-950 border-l-[5px] rounded-l-lg border-blue-500 p-4 rounded-r-lg">
        <p className="text-gray-600 dark:text-white font-semibold text-base">
          {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
          {filters.length > 0 && ` pour ${filters.join(', ')}`}
        </p>
      </div>
    </div>
  );
};

// État vide amélioré
const EmptyState = () => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <tr>
      <td colSpan="7" className="px-6 py-16">
        <div className={`flex flex-col items-center justify-center transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
          <div className="relative mb-8">
            <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} style={{ transitionDelay: '400ms' }}>
              <div className="h-48 w-48 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 animate-pulse" />
            </div>
            <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${isVisible ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} style={{ transitionDelay: '300ms' }}>
              <div className="h-36 w-36 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 dark:from-blue-800/30 dark:to-purple-800/30" />
            </div>
            <div className="relative z-10">
              <Users
                className={`h-28 w-28 text-blue-400 dark:text-blue-500 transform transition-all duration-700 ${isVisible ? 'scale-100 rotate-0' : 'scale-50 rotate-45'}`}
                style={{ transitionDelay: '200ms' }}
                strokeWidth={1.5}
              />
            </div>
            <UserCheck
              className={`absolute -top-4 -right-4 h-8 w-8 text-purple-400 dark:text-purple-500 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100 rotate-12' : '-translate-y-4 opacity-0 rotate-45'}`}
              style={{ transitionDelay: '500ms' }}
            />
            <Mail
              className={`absolute -bottom-4 -left-4 h-8 w-8 text-blue-400 dark:text-blue-500 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100 -rotate-12' : 'translate-y-4 opacity-0 -rotate-45'}`}
              style={{ transitionDelay: '600ms' }}
            />
          </div>
          <h3 className={`text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '300ms' }}>
            Aucun utilisateur trouvé
          </h3>
          <p className={`text-gray-600 dark:text-gray-400 text-center max-w-2xl text-lg leading-relaxed mb-6 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '400ms' }}>
            Aucun utilisateur ne correspond aux{' '}
            <span className="font-semibold text-blue-600 dark:text-blue-400">critères de recherche</span> ou aux{' '}
            <span className="font-semibold text-purple-600 dark:text-purple-400">filtres sélectionnés</span>.
          </p>
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '500ms' }}>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-blue-100 dark:border-blue-900/30 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Search className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Recherche</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Essayez une autre recherche
              </p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-purple-100 dark:border-purple-900/30 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Filter className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Filtres</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Modifiez les filtres appliqués
              </p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-pink-100 dark:border-pink-900/30 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg">
                  <RotateCcw className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  Réinitialiser
                </h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Réinitialisez tous les filtres
              </p>
            </div>
          </div>
          <div className={`mt-8 inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-lg transform transition-all duration-700 hover:scale-105 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '600ms' }}>
            <RotateCcw className="h-5 w-5" />
            <span className="font-medium">Cliquez sur Réinitialiser pour tout afficher</span>
          </div>
        </div>
      </td>
    </tr>
  );
};


const AdminUtilisateurs = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('TOUS');
  const [roleFilter, setRoleFilter] = useState('TOUS');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState(''); // 'APPROVE' ou 'REJECT'
  const [commentaire, setCommentaire] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [actionType, setActionType] = useState(''); // 'delete', 'block'
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  const queryClient = useQueryClient();

  // Récupérer tous les utilisateurs
  const { data: utilisateurs = [], isLoading: dataLoading, error } = useQuery({
    queryKey: ['admin-utilisateurs', { status: statusFilter, role: roleFilter, search: searchTerm }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'TOUS') params.append('statut', statusFilter);
      if (roleFilter !== 'TOUS') params.append('role', roleFilter);

      const response = await axios.get(`/api/utilisateurs?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    refetchInterval: 3000 // Actualiser toutes les 30 secondes
  });

  // Récupérer les utilisateurs en attente spécifiquement
  const { data: utilisateursEnAttente = [] } = useQuery({
    queryKey: ['utilisateurs-en-attente'],
    queryFn: async () => {
      const response = await axios.get('/api/utilisateurs/en-attente', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    refetchInterval: 5000 // Plus fréquent pour les nouveaux comptes
  });


  const approveUserMutation = useMutation({
    mutationFn: async ({ userId, commentaire }) => {
      setIsModalLoading(true);
      const response = await axios.post(`/api/utilisateurs/${userId}/approve`,
        { commentaire },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      return response.data;
    },
    onSuccess: (data) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setShowApprovalModal(false);
          setCommentaire('');
          setSelectedUser(null);
          // À ajouter dans TOUTES les mutations (6 au total)
          queryClient.refetchQueries(['admin-utilisateurs']);
          queryClient.invalidateQueries(['admin-utilisateurs']);
          queryClient.invalidateQueries(['utilisateurs-en-attente']);
          queryClient.invalidateQueries(['notifications']);
          toast.success(`Utilisateur ${data.utilisateur.nomComplet} approuvé avec succès`);
        }, 1000);
      }, 800);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);
        toast.error(error.response?.data?.message || 'Erreur lors de l\'approbation');
      }, 500);
    }
  });



  const rejectUserMutation = useMutation({
    mutationFn: async ({ userId, commentaire }) => {
      setIsModalLoading(true);
      const response = await axios.post(`/api/utilisateurs/${userId}/reject`,
        { commentaire },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      return response.data;
    },
    onSuccess: (data) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setShowApprovalModal(false);
          setCommentaire('');
          setSelectedUser(null);
          // À ajouter dans TOUTES les mutations (6 au total)
          queryClient.refetchQueries(['admin-utilisateurs']);
          queryClient.invalidateQueries(['admin-utilisateurs']);
          queryClient.invalidateQueries(['utilisateurs-en-attente']);
          queryClient.invalidateQueries(['notifications']);
          toast.success(`Utilisateur ${data.utilisateur.nomComplet} rejeté`);
        }, 1000);
      }, 800);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);
        toast.error(error.response?.data?.message || 'Erreur lors du rejet');
      }, 500);
    }
  });


  const reactivateUserMutation = useMutation({
    mutationFn: async (userId) => {
      setIsModalLoading(true);
      const response = await axios.post(`/api/utilisateurs/${userId}/reactivate`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    onSuccess: (data) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          // À ajouter dans TOUTES les mutations (6 au total)
          queryClient.refetchQueries(['admin-utilisateurs']);
          queryClient.invalidateQueries(['admin-utilisateurs']);
          queryClient.invalidateQueries(['utilisateurs-en-attente']);
          toast.success(`Utilisateur ${data.utilisateur.nomComplet} réactivé`);
        }, 1000);
      }, 800);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);
        toast.error(error.response?.data?.message || 'Erreur lors de la réactivation');
      }, 500);
    }
  });


  const blockUserMutation = useMutation({
    mutationFn: async ({ userId, commentaire }) => {
      setIsModalLoading(true);
      const response = await axios.post(`/api/utilisateurs/${userId}/block`,
        { commentaire },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      return response.data;
    },
    onSuccess: () => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setShowBlockModal(false);
          setCommentaire('');
          setSelectedUser(null);
          // À ajouter dans TOUTES les mutations (6 au total)
          queryClient.refetchQueries(['admin-utilisateurs']);
          queryClient.invalidateQueries(['admin-utilisateurs']);
          toast.success('Utilisateur bloqué');
        }, 1000);
      }, 800);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);
        toast.error(error.response?.data?.message || 'Erreur');
      }, 500);
    }
  });


  const unblockUserMutation = useMutation({
    mutationFn: async (userId) => {
      setIsModalLoading(true);
      const response = await axios.post(`/api/utilisateurs/${userId}/unblock`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    onSuccess: () => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          // À ajouter dans TOUTES les mutations (6 au total)
          queryClient.refetchQueries(['admin-utilisateurs']);
          queryClient.invalidateQueries(['admin-utilisateurs']);
          toast.success('Utilisateur débloqué');
        }, 1000);
      }, 800);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);
        toast.error(error.response?.data?.message || 'Erreur');
      }, 500);
    }
  });


  const deleteUserMutation = useMutation({
    mutationFn: async ({ userId, commentaire }) => {
      setIsModalLoading(true);
      const response = await axios.delete(`/api/utilisateurs/${userId}`,
        {
          data: { commentaire },
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }
      );
      return response.data;
    },
    onSuccess: () => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setShowDeleteModal(false);
          setCommentaire('');
          setSelectedUser(null);
          // À ajouter dans TOUTES les mutations (6 au total)
          queryClient.refetchQueries(['admin-utilisateurs']);
          queryClient.invalidateQueries(['admin-utilisateurs']);
          toast.success('Utilisateur supprimé');
        }, 1000);
      }, 500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);
        toast.error(error.response?.data?.message || 'Erreur');
      }, 500);
    }
  });


  // Filtrage et pagination avec useMemo
  const { paginatedData, totalPages, totalItems } = React.useMemo(() => {
    if (!utilisateurs) return { paginatedData: [], totalPages: 0, totalItems: 0 };

    const filtered = utilisateurs.filter(user => {
      const matchesSearch = user.nomComplet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.commune?.nomCommune?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'TOUS' || user.statut === statusFilter;
      const matchesRole = roleFilter === 'TOUS' || user.role === roleFilter;

      return matchesSearch && matchesStatus && matchesRole;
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
  }, [utilisateurs, searchTerm, statusFilter, roleFilter, currentPage, itemsPerPage]);

  const handleApprovalAction = (user, action) => {
    setSelectedUser(user);
    setApprovalAction(action);
    setShowApprovalModal(true);
  };

  const handleApprovalSubmit = () => {
    if (approvalAction === 'REJECT' && !commentaire.trim()) {
      toast.error('Un commentaire est obligatoire pour rejeter une inscription');
      return;
    }

    if (approvalAction === 'APPROVE') {
      approveUserMutation.mutate({ userId: selectedUser.id, commentaire });
    } else if (approvalAction === 'REJECT') {
      rejectUserMutation.mutate({ userId: selectedUser.id, commentaire });
    }
  };

  const getStatusBadge = (statut) => {
    const styles = {
      'ACTIF': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'EN_ATTENTE': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'REJETE': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
    };

    const labels = {
      'ACTIF': 'Actif',
      'EN_ATTENTE': 'En attente',
      'REJETE': 'Rejeté'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[statut]}`}>
        {labels[statut]}
      </span>
    );
  };

  const getRoleBadge = (role) => {
    return role === 'ADMIN' ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">
        Admin
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
        Commune
      </span>
    );
  };

  if (error) {
    return (
      <div className="p-6">
        <Card>
          <div className="text-center py-8">
            <X className="mx-auto h-12 w-12 text-red-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              Erreur de chargement
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              {error.response?.data?.message || 'Impossible de charger les utilisateurs'}
            </p>
          </div>
        </Card>
      </div>
    );
  }



  const handleAction = (user, action) => {
    setSelectedUser(user);
    if (action === 'view') {
      setShowViewModal(true);
    } else if (action === 'delete') {
      setActionType('delete');
      setShowDeleteModal(true);
    } else if (action === 'block') {
      setActionType('block');
      setShowBlockModal(true);
    }
  };

  const handleDeleteSubmit = () => {
    if (!commentaire.trim()) {
      toast.error('Un commentaire est obligatoire');
      return;
    }
    deleteUserMutation.mutate({ userId: selectedUser.id, commentaire });
  };

  const handleBlockSubmit = () => {
    if (!commentaire.trim()) {
      toast.error('Un commentaire est obligatoire');
      return;
    }
    // ✅ Appeler la mutation sans fermer le modal
    // La mutation s'occupera de fermer le modal après les animations
    blockUserMutation.mutate({ userId: selectedUser.id, commentaire });
  };




  return (
    <>

      {/* Style CSS pour animations - AJOUTER ICI */}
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

      <div className="p-4 sm:p-7">
        {/* En-tête */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl sm:text-2xl -mt-1 font-bold text-gray-900 dark:text-white">
              Liste des Utilisateurs
            </h1>
            <p className="text-gray-600 mt-4 font-bold dark:text-gray-400">
              Opérations essentielles dédiées au contrôle complet des comptes utilisateurs
            </p>
          </div>
        </div>

        {/* NOUVELLE ZONE DE RECHERCHE AMÉLIORÉE */}
        <div className="mb-4 mt-5">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Champ de recherche avec icône */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher par nom, email ou commune..."
                className="w-full sm:w-[400px] h-[43px] p-3 pl-10 border border-b-2 border-gray-500 rounded dark:bg-slate-950
              dark:border-gray-600 dark:text-white focus:ring-1 focus:ring-blue-500 transition-all text-sm"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);  // ✅ AJOUTER
                }}
              />
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>

            <div className="flex items-center gap-4">
              {/* Filtre Statut */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);  // ✅ AJOUTER
                }}
                className="cursor-pointer h-[44px] p-3 border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
              dark:text-white focus:ring-2 focus:ring-blue-500 transition-all md:w-48 text-sm"
              >
                <option value="TOUS">Tous les statuts</option>
                <option value="EN_ATTENTE">En attente</option>
                <option value="ACTIF">Actifs</option>
                <option value="REJETE">Rejetés</option>
              </select>

              {/* Filtre Rôle */}
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);  // ✅ AJOUTER
                }}
                className="cursor-pointer h-[44px] p-3 border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
              dark:text-white focus:ring-2 focus:ring-blue-500 transition-all md:w-48 text-sm"
              >
                <option value="TOUS">Tous les rôles</option>
                <option value="ADMIN">Administrateurs</option>
                <option value="USER">Communes</option>
              </select>

              {/* Bouton Réinitialiser */}
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('TOUS');
                  setRoleFilter('TOUS');
                  setCurrentPage(1);  // ✅ AJOUTER cette ligne
                }}
                className="sm:w-auto px-6 sm:px-10 h-[45px] py-2 rounded bg-slate-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300  
              hover:bg-gray-200 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-bold"
              >
                <RotateCcw size={16} />
                Réinitialiser
              </button>
            </div>
          </div>
        </div>

        {/* Bannière de résultats */}
        <SearchResultsHeader
          totalItems={totalItems}
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          roleFilter={roleFilter}
        />

        {/* Liste des utilisateurs */}
        {error ? (
          <Card>
            <div className="text-center py-8">
              <X className="mx-auto h-12 w-12 text-red-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
                Erreur de chargement
              </h3>
              <p className="mt-1 text-gray-500 dark:text-gray-400">
                {error.response?.data?.message || 'Impossible de charger les utilisateurs'}
              </p>
            </div>
          </Card>
        ) : dataLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="rounded-2xl overflow-hidden min-w-full">
              <thead className="bg-gray-100 dark:bg-slate-800 ease-in-out duration-300">
                <tr className="border-b dark:border-gray-800 ease-in-out duration-300">
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400">
                    Utilisateur
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400">
                    Rôle
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400">
                    Commune/District
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400">
                    Créé le
                  </th>
                  <th className="px-6 py-3 text-right text-sm font-bold text-gray-600 dark:text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                {paginatedData.length === 0 ? (
                  <EmptyState />
                ) : (
                  paginatedData.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-slate-950 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            {user.photoUrl ? (
                              <img
                                src={`http://localhost:3227${user.photoUrl}`}
                                alt={user.nomComplet}
                                className="h-10 w-10 rounded-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.parentElement.innerHTML = `
                                  <div class="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                                    <span class="text-sm font-medium text-white">${user.nomComplet.charAt(0).toUpperCase()}</span>
                                  </div>
                                `;
                                }}
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                                <span className="text-sm font-medium text-white">
                                  {user.nomComplet.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {user.nomComplet}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">{user.email}</div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        {getRoleBadge(user.role)}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {user.role === 'ADMIN' ? (
                          'Hôtel des Finances'
                        ) : (
                          <div>
                            <div>{user.commune?.nomCommune || 'Non définie'}</div>
                            {user.commune?.district && (
                              <div className="text-xs text-gray-400">
                                {user.commune.district.nomDistrict}
                              </div>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(user.statut)}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          {/* Bouton Voir */}
                          <button
                            onClick={() => handleAction(user, 'view')}
                            className="p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                            title="Voir les détails"
                          >
                            <Eye className="w-[18px] h-[18px]" />
                          </button>

                          {/* Boutons Approuver/Rejeter */}
                          {user.statut === 'EN_ATTENTE' && user.activationCode === null && (
                            <>
                              <button
                                onClick={() => handleApprovalAction(user, 'APPROVE')}
                                className="p-2 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                title="Approuver"
                              >
                                <Check className="w-[18px] h-[18px]" />
                              </button>
                              <button
                                onClick={() => handleApprovalAction(user, 'REJECT')}
                                className="p-2 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                title="Rejeter"
                              >
                                <X className="w-[18px] h-[18px]" />
                              </button>
                            </>
                          )}

                          {/* Message si approuvé mais pas activé */}
                          {user.statut === 'ACTIF' && user.activationCode !== null && (
                            <span className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                              ⏳ En attente d'activation
                            </span>
                          )}

                          {/* Bouton Bloquer */}
                          {user.statut === 'ACTIF' && !user.isBlocked && user.activationCode === null && (
                            <button
                              onClick={() => handleAction(user, 'block')}
                              className="p-2 rounded-full bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                              title="Bloquer"
                            >
                              <Lock className="w-[18px] h-[18px]" />
                            </button>
                          )}

                          {/* Bouton Débloquer */}
                          {user.isBlocked && (
                            <button
                              onClick={() => unblockUserMutation.mutate(user.id)}
                              disabled={unblockUserMutation.isPending}
                              className="p-2 rounded-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                              title="Débloquer"
                            >
                              <Unlock className="w-[18px] h-[18px]" />
                            </button>
                          )}

                          {/* Bouton Réactiver */}
                          {user.statut === 'REJETE' && (
                            <button
                              onClick={() => reactivateUserMutation.mutate(user.id)}
                              disabled={reactivateUserMutation.isPending}
                              className="p-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                              title="Réactiver"
                            >
                              <RotateCcw className="w-[18px] h-[18px]" />
                            </button>
                          )}

                          {/* Bouton Supprimer */}
                          <button
                            onClick={() => handleAction(user, 'delete')}
                            className="p-2 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                            title="Supprimer"
                          >
                            <Trash2 className="w-[18px] h-[18px]" />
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

        {/* Pagination */}
        {totalPages > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
            itemsPerPage={itemsPerPage}
            totalItems={totalItems}
          />
        )}



        {/* Modal Affichage Détails */}
        <Modal
          isOpen={showViewModal}
          onClose={() => {
            setShowViewModal(false);
            setSelectedUser(null);
          }}
          title="Détails de l'utilisateur"
        >
          <div className="space-y-6">
            {/* Photo centrée en haut */}
            <div className="flex justify-center -mt-4">
              {selectedUser?.photoUrl ? (
                <img
                  src={`http://localhost:3227${selectedUser.photoUrl}`}
                  alt={selectedUser.nomComplet}
                  className="w-40 h-40 rounded-full object-cover border-4 border-blue-500 shadow-xl"
                  onError={(e) => {
                    // Si l'image ne charge pas, afficher l'initiale
                    e.target.style.display = 'none';
                    const parent = e.target.parentElement;
                    parent.innerHTML = `
              <div class="w-40 h-40 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center border-4 border-blue-500 shadow-xl">
                <span class="text-5xl font-bold text-white">${selectedUser.nomComplet.charAt(0).toUpperCase()}</span>
              </div>
            `;
                  }}
                />
              ) : (
                <div className="w-40 h-40 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center border-4 border-blue-500 shadow-xl">
                  <span className="text-5xl font-bold text-white">
                    {selectedUser?.nomComplet?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>

            {/* Infos en cartes colorées */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">Nom complet</p>
                <p className="text-base text-gray-900 dark:text-white font-semibold">{selectedUser?.nomComplet}</p>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                <p className="text-sm font-medium text-purple-600 dark:text-purple-400 mb-1">Email</p>
                <p className="text-base text-gray-900 dark:text-white font-semibold break-all">{selectedUser?.email}</p>
              </div>

              <div className="bg-pink-50 dark:bg-pink-900/20 p-4 rounded-lg">
                <p className="text-sm font-medium text-pink-600 dark:text-pink-400 mb-1">Téléphone</p>
                <p className="text-base text-gray-900 dark:text-white font-semibold">{selectedUser?.telephone || 'Non renseigné'}</p>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <p className="text-sm font-medium text-green-600 dark:text-green-400 mb-1">Rôle</p>
                <div className="mt-1">
                  {selectedUser?.role && getRoleBadge(selectedUser.role)}
                </div>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                <p className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-1">Statut</p>
                <div className="mt-1">
                  {selectedUser?.statut && getStatusBadge(selectedUser.statut)}
                </div>
              </div>

              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-1">Bloqué</p>
                <p className="text-base text-gray-900 dark:text-white font-semibold">
                  {selectedUser?.isBlocked ? '🔒 Oui' : '✅ Non'}
                </p>
              </div>

              {selectedUser?.commune && (
                <>
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-lg">
                    <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-1">Commune</p>
                    <p className="text-base text-gray-900 dark:text-white font-semibold">{selectedUser.commune.nomCommune}</p>
                  </div>
                  <div className="bg-teal-50 dark:bg-teal-900/20 p-4 rounded-lg">
                    <p className="text-sm font-medium text-teal-600 dark:text-teal-400 mb-1">District</p>
                    <p className="text-base text-gray-900 dark:text-white font-semibold">{selectedUser.commune.district?.nomDistrict}</p>
                  </div>
                </>
              )}

              <div className="bg-cyan-50 dark:bg-cyan-900/20 p-4 rounded-lg">
                <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400 mb-1">Inscrit le</p>
                <p className="text-base text-gray-900 dark:text-white font-semibold">
                  {selectedUser?.createdAt && new Date(selectedUser.createdAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>

            <div className="flex justify-center mt-6">
              <Button
                onClick={() => {
                  setShowViewModal(false);
                  setSelectedUser(null);
                }}
                className="bg-gray-600 text-white w-[180px] hover:bg-gray-700"
              >
                Fermer
              </Button>
            </div>
          </div>
        </Modal>

        {/* Modal Suppression AVEC COMMENTAIRE */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedUser(null);
            setCommentaire('');
          }}
          title="⚠️ Supprimer l'utilisateur"
          loading={isModalLoading}
          success={showSuccess}
        >
          <div className="space-y-4">
            {/* Icône de warning */}
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                <Trash2 className="w-10 h-10 text-red-600 dark:text-red-400" />
              </div>
            </div>

            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border-l-4 border-red-500">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Êtes-vous sûr de vouloir supprimer <strong className="text-red-600 dark:text-red-400">{selectedUser?.nomComplet}</strong> ?
              </p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-2 font-medium">
                ⚠️ Cette action est irréversible.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Motif de suppression *
              </label>
              <textarea
                value={commentaire}
                onChange={(e) => setCommentaire(e.target.value)}
                rows={4}
                className="w-full p-3 border rounded-lg dark:bg-slate-800 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-red-500"
                placeholder="Expliquez pourquoi vous supprimez cet utilisateur..."
                required
              />
            </div>

            <div className="flex justify-center gap-3 pt-4">
              <Button
                onClick={() => {
                  setShowDeleteModal(false);
                  setCommentaire('');
                  setSelectedUser(null);
                }}
                className="bg-gray-600 text-white dark:bg-gray-700 w-[150px] hover:bg-gray-700"
              >
                Annuler
              </Button>
              <Button
                onClick={handleDeleteSubmit}
                disabled={isModalLoading}
                className="bg-red-600 w-[150px] hover:bg-red-700 text-white"
              >
                Supprimer
              </Button>
            </div>
          </div>
        </Modal>

        {/* Modal Blocage */}
        <Modal
          isOpen={showBlockModal}
          onClose={() => {
            setShowBlockModal(false);
            setCommentaire('');
            setSelectedUser(null);
          }}
          title="🔒 Bloquer l'utilisateur"
          loading={isModalLoading}
          success={showSuccess}
        >
          <div className="space-y-4">
            <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg border-l-4 border-orange-500">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Bloquer <strong className="text-orange-600 dark:text-orange-400">{selectedUser?.nomComplet}</strong> ?
                Cette personne ne pourra plus se connecter.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Motif du blocage *
              </label>
              <textarea
                value={commentaire}
                onChange={(e) => setCommentaire(e.target.value)}
                rows={4}
                className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-orange-500"
                placeholder="Expliquez pourquoi vous bloquez cet utilisateur..."
                required
              />
            </div>

            <div className="flex justify-center gap-3 pt-4">
              <Button
                onClick={() => {
                  setShowBlockModal(false);
                  setCommentaire('');
                }}
                className="bg-gray-600 text-white dark:bg-gray-700 w-[150px] hover:bg-gray-700"
              >
                Annuler
              </Button>
              <Button
                onClick={handleBlockSubmit}
                disabled={isModalLoading}
                className="bg-orange-600 w-[150px] hover:bg-orange-700 text-white"
              >
                Bloquer
              </Button>
            </div>
          </div>
        </Modal>

        {/* Modal d'approbation/rejet */}
        <Modal
          isOpen={showApprovalModal}
          onClose={() => {
            setShowApprovalModal(false);
            setCommentaire('');
            setSelectedUser(null);
          }}
          title={approvalAction === 'APPROVE' ? '✅ Approuver l\'utilisateur' : '❌ Rejeter l\'utilisateur'}
          loading={isModalLoading}
          success={showSuccess}
        >
          <div className="space-y-4">
            <div className={`${approvalAction === 'APPROVE'
              ? 'bg-green-50 dark:bg-green-900/20 border-green-500'
              : 'bg-red-50 dark:bg-red-900/20 border-red-500'
              } p-4 rounded-lg border-l-4`}>
              <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <p><strong className="text-gray-900 dark:text-white">Nom :</strong> {selectedUser?.nomComplet}</p>
                <p><strong className="text-gray-900 dark:text-white">Email :</strong> {selectedUser?.email}</p>
                <p><strong className="text-gray-900 dark:text-white">Commune :</strong> {selectedUser?.commune?.nomCommune}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {approvalAction === 'APPROVE' ? 'Message de bienvenue (optionnel)' : 'Motif du rejet *'}
              </label>
              <textarea
                value={commentaire}
                onChange={(e) => setCommentaire(e.target.value)}
                rows={4}
                className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500"
                placeholder={approvalAction === 'APPROVE'
                  ? 'Message personnalisé pour l\'utilisateur...'
                  : 'Expliquez pourquoi cette inscription est rejetée...'
                }
                required={approvalAction === 'REJECT'}
              />
            </div>

            <div className="flex justify-center gap-3 pt-4">
              <Button
                onClick={() => {
                  setShowApprovalModal(false);
                  setCommentaire('');
                  setSelectedUser(null);
                }}
                className="bg-gray-200 dark:bg-gray-700 w-[150px] hover:bg-gray-300"
              >
                Annuler
              </Button>
              <Button
                onClick={handleApprovalSubmit}
                disabled={isModalLoading}
                className={`w-[150px] ${approvalAction === 'APPROVE'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
                  } text-white`}
              >
                {approvalAction === 'APPROVE' ? 'Approuver' : 'Rejeter'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </>
  );
};
export default AdminUtilisateurs;