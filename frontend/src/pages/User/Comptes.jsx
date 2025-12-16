//pages/User/Comptes.jsx - Interface User Complète (CRUD) avec Animations
import React, { useState, useContext, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  Plus, Edit, Trash2, Search, FileBarChart, Eye, X, TrendingUp, TrendingDown,
  AlertTriangle, ChevronDown, ChevronUp, Info, BarChart3, Calendar, RefreshCw
} from 'lucide-react';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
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
              <div className="absolute bg-blue-600" style={{ width: '19px', height: '5px', transform: 'skew(0deg, -25deg)', top: '14px', left: '10px' }} />
              <div className="absolute bg-blue-500" style={{ width: '19px', height: '5px', transform: 'skew(0deg, 25deg)', top: '14px', left: '-9px' }} />
              <div className="absolute bg-blue-400" style={{ width: '20px', height: '20px', transform: 'rotate(45deg) skew(-20deg, -20deg)' }} />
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
      {/* ✅ Taille dynamique selon loading/success ou formulaire */}
      <div className={`relative w-full ${loading || success ? 'max-w-md' : 'max-w-3xl'}`}>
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

// ========== Modal de suppression animée ==========
const DeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
  success = false,
  title = "Voulez-vous vraiment supprimer ce compte ?"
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
          relative bg-white dark:bg-slate-900 rounded-2xl p-8 max-w-md w-full mx-4
          transform transition-all duration-500 ease-out
          ${isOpen && !isClosing ? 'scale-100 rotate-0 opacity-100' : 'scale-75 rotate-12 opacity-0'}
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
              flex gap-4 justify-center mt-8 transform transition-all duration-600 delay-500
              ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}
            `}>
              <button
                onClick={onConfirm}
                className="px-10 h-[42px] bg-red-500 hover:bg-red-600 text-white rounded font-medium
                transform transition-all duration-200 hover:scale-105 active:scale-95
                shadow-lg hover:shadow-xl"
              >
                Supprimer
              </button>
              <button
                onClick={handleClose}
                className="px-12 h-[42px] bg-gray-600 dark:bg-gray-800 hover:bg-gray-700 text-white rounded font-medium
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

// ========== NOUVEAU : Icône de poubelle animée ==========
const AnimatedTrashIcon = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [bounce, setBounce] = useState(false);

  useEffect(() => {
    // Première animation : apparition progressive
    const timer1 = setTimeout(() => setIsVisible(true), 100);
    // Deuxième animation : rebond après apparition
    const timer2 = setTimeout(() => setBounce(true), 800);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="flex justify-center mb-6">
      <div className={`transform transition-all duration-500 ${bounce ? 'animate-bounce' : ''
        }`}>
        <svg
          width="120"
          height="120"
          viewBox="0 0 48 48"
          className={`w-24 h-24 transform transition-all duration-700 ${isVisible ? 'scale-100 rotate-0' : 'scale-0 rotate-180'
            }`}
        >
          {/* Couvercle */}
          <path
            className={`fill-red-500 transition-all duration-700 delay-100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
              }`}
            d="M38 13H10c-1.1 0-2-.9-2-2s.9-2 2-2h28c1.1 0 2 .9 2 2s-.9 2-2 2z"
          />

          {/* Poignée */}
          <path
            className={`fill-red-600 transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6'
              }`}
            d="M24 21.3L12.7 10L26 1.7L38.3 10z"
          />

          {/* Corps de la poubelle */}
          <path
            className={`fill-red-400 transition-all duration-700 delay-300 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
              }`}
            d="M30.6 44H17.4c-2 0-3.7-1.4-4-3.4L9 11h30l-4.5 29.6c-.3 2-2 3.4-3.9 3.4z"
          />

          {/* Lignes verticales */}
          <line
            className={`stroke-red-700 transition-all duration-700 delay-400 ${isVisible ? 'opacity-100' : 'opacity-0'
              }`}
            x1="20" y1="15" x2="18" y2="40"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            className={`stroke-red-700 transition-all duration-700 delay-500 ${isVisible ? 'opacity-100' : 'opacity-0'
              }`}
            x1="24" y1="15" x2="24" y2="40"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            className={`stroke-red-700 transition-all duration-700 delay-600 ${isVisible ? 'opacity-100' : 'opacity-0'
              }`}
            x1="28" y1="15" x2="30" y2="40"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Texte animé sous l'icône */}
      <div className={`absolute mt-[95px] text-center transition-all duration-700 delay-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
        <div className="flex items-center gap-2 justify-center">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse delay-100"></div>
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse delay-200"></div>
        </div>
      </div>
    </div>
  );
};


// Composant pour les résultats de recherche
const SearchResultsHeader = ({ totalItems, searchTerm, hasFilters }) => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, [totalItems, searchTerm, hasFilters]);

  if (!searchTerm && !hasFilters) return null;

  return (
    <div className={`mb-4 transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
     <div className="bg-gradient-to-r from-blue-300 to-blue-10 dark:from-blue-950  border-l-[5px] rounded-l-lg border-blue-500 p-4 rounded-r-lg">
        <p className="text-gray-600 dark:text-white font-semibold text-base">
          {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
          {searchTerm && ` pour "${searchTerm}"`}
        </p>
      </div>
    </div>
  );
};


// Composant EmptyState avec amélioration
const EmptyState = ({ searchTerm, hasFilters }) => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <tr>
      <td colSpan="8" className="px-6 py-16">
        <div className={`flex flex-col items-center justify-center transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}>
          {/* Cercles d'arrière-plan animés */}
          <div className="relative mb-8">
            <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
              }`} style={{ transitionDelay: '400ms' }}>
              <div className="h-48 w-48 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 animate-pulse" />
            </div>

            <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${isVisible ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
              }`} style={{ transitionDelay: '300ms' }}>
              <div className="h-36 w-36 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 dark:from-blue-800/30 dark:to-purple-800/30" />
            </div>

            {/* Icône TrendingUp animée */}
            <div className="relative z-10">
              <FileBarChart
                className={`h-28 w-28 text-blue-400 dark:text-blue-500 transform transition-all duration-700 ${isVisible ? 'scale-100 rotate-0' : 'scale-50 rotate-45'
                  }`}
                style={{ transitionDelay: '200ms' }}
                strokeWidth={1.5}
              />
            </div>
          </div>

          {/* Titre avec gradient */}
          <h3 className={`text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`} style={{ transitionDelay: '300ms' }}>
            {searchTerm || hasFilters ? 'Aucun résultat trouvé' : 'Aucune recette disponible'}
          </h3>

          {/* Description */}
          <p className={`text-gray-600 dark:text-gray-400 text-center max-w-2xl text-lg leading-relaxed mb-6 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`} style={{ transitionDelay: '400ms' }}>
            {searchTerm || hasFilters
              ? 'Essayez de modifier vos critères de recherche ou de filtrage.'
              : 'Commencez par créer votre première recette en cliquant sur le bouton "Nouvelle Recette".'}
          </p>

          {/* Cartes d'aide */}
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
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
                  <FileBarChart className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Créez un compte</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Ajoutez une nouvelle compte via le bouton ci-dessus
              </p>
            </div>
          </div>

          {/* Badge informatif */}
          <div className={`mt-8 inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-lg transform transition-all duration-700 hover:scale-105 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`} style={{ transitionDelay: '600ms' }}>
            <RefreshCw className="h-5 w-5" />
            <span className="font-medium">Essayez de modifier vos filtres</span>
          </div>
        </div>
      </td>
    </tr>
  );
};


// Fonction de formatage pour Ariary
const formatAriary = (amount) => {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' Ar';
};

const UserComptes = () => {
  const { user } = useContext(AuthContext);
  const { getAccentStyles } = useContext(ThemeContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [currentCompte, setCurrentCompte] = useState(null);
  const [selectedCompte, setSelectedCompte] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('RECETTE');
  const [showRules, setShowRules] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [compteToDelete, setCompteToDelete] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);  // ✅ Nouveau nom
  const [showSuccess, setShowSuccess] = useState(false);

  // Récupérer les comptes
  const { data: comptes, isLoading } = useQuery({
    queryKey: ['user-comptes', user?.communeId, selectedType],
    queryFn: async () => {
      const response = await axios.get(`/api/comptes?typeCompte=${selectedType}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    enabled: !!user
  });

  // Créer un compte
  const createMutation = useMutation({
    mutationFn: (newCompte) => {
      setIsModalLoading(true);
      return axios.post('/api/comptes', newCompte, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setIsModalOpen(false);
          setCurrentCompte(null);  // ✅ AJOUTÉ
          queryClient.invalidateQueries(['user-comptes']);
          toast.success('Compte créée avec succès');
        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);  // ✅ AJOUTÉ
        toast.error(error.response?.data?.message || 'Erreur lors de la création');
      }, 1000);
    }
  });

  // Mettre à jour un compte
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => {
      setIsModalLoading(true);
      return axios.put(`/api/comptes/${id}`, data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setIsModalOpen(false);
          setCurrentCompte(null);  // ✅ AJOUTÉ
          queryClient.invalidateQueries(['user-comptes']);
          toast.success('Compte mise à jour avec succès');
        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);  // ✅ AJOUTÉ
        toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
      }, 1000);
    }
  });

  // Supprimer un compte
  const deleteMutation = useMutation({
    mutationFn: (id) => {
      setIsModalLoading(true);
      return axios.delete(`/api/comptes/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setIsDeleteModalOpen(false);
          setCompteToDelete(null);  // ✅ AJOUTÉ
          queryClient.invalidateQueries(['user-comptes']);
          toast.success('Compte supprimée avec succès');
        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);  // ✅ AJOUTÉ
        setCompteToDelete(null);  // ✅ AJOUTÉ
        toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
      }, 1000);
    }
  });

  const handleCreate = () => {
    setCurrentCompte({
      numero: '',
      nomCategorie: '',
      typeCompte: selectedType
    });
    setIsModalOpen(true);
  };
  
  const handleEdit = (compte) => {
    setCurrentCompte({ ...compte });
    setIsModalOpen(true);
  };

  const handleViewDetails = (compte) => {
    setSelectedCompte(compte);
    setIsDetailModalOpen(true);
  };

  const handleDelete = (compte) => {
    setCompteToDelete(compte);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (compteToDelete?.id) {
      deleteMutation.mutate(compteToDelete.id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    if (!data.numero || !data.nomCategorie || !data.typeCompte) {
      toast.error('Tous les champs sont obligatoires');
      return;
    }

    const numero = parseInt(data.numero);
    if (isNaN(numero) || numero < 10 || numero > 99) {
      toast.error('Le numéro de compte doit être exactement 2 chiffres (10-99)');
      return;
    }

    data.numero = numero;

    if (currentCompte?.id) {
      updateMutation.mutate({ id: currentCompte.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Filtrer et paginer
  const { filteredComptes, totalPages, totalItems } = useMemo(() => {
    let filtered = comptes?.filter(compte => {
      const matchesSearch =
        compte.nomCategorie.toLowerCase().includes(searchTerm.toLowerCase()) ||
        compte.numero.toString().includes(searchTerm);
      return matchesSearch;
    }) || [];

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginated = filtered.slice(startIndex, endIndex);

    return {
      filteredComptes: paginated,
      totalPages: Math.ceil(filtered.length / itemsPerPage),
      totalItems: filtered.length
    };
  }, [comptes, searchTerm, currentPage, itemsPerPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Statistiques
  const stats = useMemo(() => {
    const allComptes = comptes || [];
    return {
      total: allComptes.length,
      recettes: allComptes.filter(c => c.typeCompte === 'RECETTE').length,
      depenses: allComptes.filter(c => c.typeCompte === 'DEPENSE').length,
      totalElements: allComptes.reduce((sum, c) => sum + c._count.recettes + c._count.depenses, 0),
      totalCompteAdmin: allComptes.reduce((sum, c) => sum + (c.totalCompteAdministratif || 0), 0),
      totalBudget: allComptes.reduce((sum, c) => sum + (c.totalBudget || 0), 0)
    };
  }, [comptes]);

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
        @keyframes slide-down {
          from { opacity: 0; max-height: 0; transform: translateY(-10px); }
          to { opacity: 1; max-height: 500px; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out; }
        .animate-slide-down { animation: slide-down 0.4s ease-out forwards; }
      `}</style>

      <div className="p-4 sm:p-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-6 gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Liste des Comptes
            </h1>
            <p className="text-gray-600 font-bold dark:text-gray-300 ml-2 mt-4">
              Liste des comptes par types de recettes et de dépenses
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setIsStatsModalOpen(true)}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
            >
              <BarChart3 size={18} /> Statistiques
            </Button>
          </div>
        </div>

        {/* Bouton Règles importantes avec animation */}
        <div className="mb-4">
          <button
            onClick={() => setShowRules(!showRules)}
            className="w-full sm:w-auto flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 
                       border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 
                       dark:hover:bg-blue-900/30 transition-all duration-200 -mt-4"
          >
            <Info size={20} className="text-blue-600 dark:text-blue-400" />
            <span className="font-medium text-blue-800 dark:text-blue-300">
              Règles importantes pour les comptes
            </span>
            {showRules ? (
              <ChevronUp size={20} className="text-blue-600 dark:text-blue-400 ml-auto" />
            ) : (
              <ChevronDown size={20} className="text-blue-600 dark:text-blue-400 ml-auto" />
            )}
          </button>

          {showRules && (
            <div className="mt-2 animate-slide-down overflow-hidden">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="text-blue-700 dark:text-blue-400 text-sm space-y-2">
                  <p className="flex items-start gap-2">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                    <span>Le numéro de compte doit être exactement 2 chiffres (ex: 10, 22, 45, 80)</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                    <span>Les comptes DEPENSE contiendront vos dépenses (numéros 3-4 chiffres commençant par le compte)</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                    <span>Les comptes RECETTE contiendront vos recettes (numéros 3-4 chiffres commençant par le compte)</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                    <span>Exemple : Compte 10 → Dépenses 101, 1011, 1025, etc.</span>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Filtres */}
        <div className="mb-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher par nom ou numéro..."
                className="w-full sm:w-[300px] h-[44px] p-3 pl-10 border border-b-2 border-gray-500 rounded
                           dark:bg-slate-950 dark:border-gray-600 dark:text-white 
                           focus:ring-1 focus:ring-primary-500 transition-all text-sm"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            </div>

            {/* Boutons de type */}
            <button
              onClick={() => {
                setSelectedType('RECETTE');
                setCurrentPage(1);
              }}
              className={`-mr-[16px] h-[41px] font-bold mt-1 px-6 rounded-l-lg transition-all ${selectedType === 'RECETTE'
                ? 'text-white shadow-lg'
                : 'bg-gray-200 border dark:border-gray-500 dark:bg-slate-800 text-gray-700 dark:text-gray-300'
                }`}
              style={selectedType === 'RECETTE' ? getAccentStyles('background') : {}}
            >
              RECETTES
            </button>
            <button
              onClick={() => {
                setSelectedType('DEPENSE');
                setCurrentPage(1);
              }}
              className={`mr-[280px] h-[41px] mt-1 px-6 rounded-r-lg font-bold transition-all ${selectedType === 'DEPENSE'
                ? 'text-white shadow-lg'
                : 'bg-gray-200 border dark:border-gray-500 dark:bg-slate-800 text-gray-700 dark:text-gray-300'
                }`}
              style={selectedType === 'DEPENSE' ? getAccentStyles('background') : {}}
            >
              DÉPENSES
            </button>

            <button
              onClick={resetFilters}
              className="w-full sm:w-auto px-36 sm:px-14 h-[44px] py-2 rounded bg-slate-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300  
              hover:bg-gray-200 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-bold"
            >
              <RefreshCw size={16} />
              Réinitialiser
            </button>

            <Button
              onClick={handleCreate}
              className="flex rounded items-center w-[200px] h-[42px] gap-2 bg-primary-600 hover:bg-primary-700 text-white"
            >
              <Plus size={18} /> Nouveau Compte
            </Button>
          </div>
        </div>

        {/* Header de résultats */}
        <SearchResultsHeader
          totalItems={totalItems}
          searchTerm={searchTerm}
          hasFilters={false} />

        {/* Tableau */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl shadow-sm">
              <table className="min-w-full">
                <thead className="bg-gray-100 dark:bg-slate-800 ease-in-out duration-300">
                  <tr className="border-b dark:border-gray-800">
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Numéro</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Nom Catégorie</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Compte Administratif</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Budget Prévisionnels</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Nombre Éléments</th>
                    <th className="px-3 sm:px-6 py-3 text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 sticky right-0 bg-gray-100 dark:bg-slate-800">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                  {filteredComptes.length === 0 ? (
                    <EmptyState searchTerm={searchTerm} hasFilters={false} typeCompte={selectedType} />
                  ) : (
                    filteredComptes.map((compte) => (
                      <tr key={compte.id} className="hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-blue-600 dark:text-blue-400">{compte.numero}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 max-w-[240px] truncate dark:text-white">{compte.nomCategorie}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-medium text-green-600 dark:text-green-400">
                            {compte.totalCompteAdministratif ? new Intl.NumberFormat('fr-FR').format(compte.totalCompteAdministratif) : '0'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                            {compte.totalBudget ? new Intl.NumberFormat('fr-FR').format(compte.totalBudget) : '0'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${selectedType === 'RECETTE'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                            {selectedType === 'RECETTE' ? compte._count.recettes : compte._count.depenses}
                          </span>
                        </td>
                        <td className="px-6 py-4 sticky right-0 bg-white dark:bg-slate-950">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleViewDetails(compte)}
                              className="p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white transform transition-all duration-200 hover:scale-110"
                              title="Voir"
                            >
                              <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </button>
                            <button
                              onClick={() => handleEdit(compte)}
                              className="p-2 rounded-full bg-green-500 hover:bg-green-600 text-white transform transition-all duration-200 hover:scale-110"
                              title="Modifier"
                            >
                              <Edit className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </button>
                            <button
                              onClick={() => handleDelete(compte)}
                              disabled={compte._count.recettes > 0 || compte._count.depenses > 0}
                              className={`p-2 rounded-full text-white transform transition-all duration-200 ${compte._count.recettes > 0 || compte._count.depenses > 0
                                ? 'bg-red-400 cursor-not-allowed'
                                : 'bg-red-500 hover:bg-red-600 hover:scale-110'
                                }`}
                              title={compte._count.recettes > 0 || compte._count.depenses > 0 ? 'Impossible de supprimer (éléments associés)' : 'Supprimer'}
                            >
                              <Trash2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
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

        {/* Modal Créer/Modifier avec animations */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentCompte(null);
            setIsModalLoading(false);  // ✅ AJOUTÉ
            setShowSuccess(false);  // ✅ AJOUTÉ
          }}
          title={currentCompte?.id ? 'Modifier le Compte' : 'Créer un Nouveau Compte'}
          loading={isModalLoading}  // ✅ CORRIGÉ
          success={showSuccess}  // ✅ CORRIGÉ
        //loading={createMutation.isPending || updateMutation.isPending}
        //success={false}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Numéro de Compte (2 chiffres)
              </label>
              <input
                type="number"
                name="numero"
                min="10"
                max="99"
                defaultValue={currentCompte?.numero}
                className="w-[700px] p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 
                           focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-800 dark:text-white"
                placeholder="Ex: 10, 22, 45..."
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Le numéro doit être exactement 2 chiffres (10-99)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Nom de la Catégorie
              </label>
              <input
                type="text"
                name="nomCategorie"
                defaultValue={currentCompte?.nomCategorie}
                className="w-[700px] p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 
                           focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-800 dark:text-white"
                placeholder="Ex: Fournitures, Technologie, Taxes foncières..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Type de Compte
              </label>
              <select
                name="typeCompte"
                defaultValue={currentCompte?.typeCompte}
                className="w-[700px] p-3 cursor-pointer border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 
                           focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-800 dark:text-white"
                required
              >
                <option value="">Sélectionnez un type</option>
                <option value="RECETTE">Recette</option>
                <option value="DEPENSE">Dépense</option>
              </select>
            </div>

            <div className="flex justify-center gap-3 pt-4 dark:border-gray-600">
              <Button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setCurrentCompte(null);
                }}
                className="bg-gray-600 text-white dark:bg-slate-800 w-[180px] h-[40px] font-bold hover:bg-gray-700"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 w-[180px] h-[40px] font-bold text-white"
              >
                {currentCompte?.id ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Modal Détails avec animations */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          //title={`Détails du Compte: ${selectedCompte?.numero || ''} - ${selectedCompte?.nomCategorie || ''}`}
          title={`Détails du Compte`}
          loading={false}
          success={false}
        >
          {selectedCompte && (
            <div className="space-y-6">
              {/* Informations de base */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Numéro</h3>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{selectedCompte.numero}</p>
                </div>
                <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Type de Compte</h3>
                  <div className="flex items-center gap-2">
                    {selectedCompte.typeCompte === 'RECETTE' ? (
                      <TrendingUp size={20} className="text-green-500" />
                    ) : (
                      <TrendingDown size={20} className="text-red-500" />
                    )}
                    <span className="font-medium">{selectedCompte.typeCompte}</span>
                  </div>
                </div>
              </div>
              {/* Catégorie */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-yellow-800 dark:text-yellow-300">Nom de la Catégorie</h3>
                  <p className="text-lg font-medium text-gray-900 maw-w-[100px] truncate dark:text-white">{selectedCompte.nomCategorie}</p>
                </div>
                <div className={`p-4 rounded-lg ${selectedCompte.typeCompte === 'RECETTE'
                  ? 'bg-green-50 dark:bg-green-900/20'
                  : 'bg-red-50 dark:bg-red-900/20'
                  }`}>
                  <h3 className={`font-semibold mb-2 ${selectedCompte.typeCompte === 'RECETTE'
                    ? 'text-green-800 dark:text-green-300'
                    : 'text-red-800 dark:text-red-300'
                    }`}>
                    {selectedCompte.typeCompte === 'RECETTE' ? 'Recettes' : 'Dépenses'}
                  </h3>
                  <p className={`text-2xl font-bold ${selectedCompte.typeCompte === 'RECETTE'
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                    }`}>
                    {selectedCompte.typeCompte === 'RECETTE' ? selectedCompte._count.recettes : selectedCompte._count.depenses}
                  </p>
                  <p className={`text-sm ${selectedCompte.typeCompte === 'RECETTE'
                    ? 'text-green-700 dark:text-green-300'
                    : 'text-red-700 dark:text-red-300'
                    }`}>
                    éléments associés
                  </p>
                </div>
              </div>

              {/* Montants agrégés */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Compte Administratif Total</h3>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {selectedCompte.totalCompteAdministratif ?
                      formatAriary(selectedCompte.totalCompteAdministratif) : '0 Ar'}
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Budget Total</h3>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {selectedCompte.totalBudget ?
                      formatAriary(selectedCompte.totalBudget) : '0 Ar'}
                  </p>
                </div>
              </div>
              {/* Règles de numérotation */}
              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Règles de Numérotation</h3>
                <p className="text-purple-700 dark:text-purple-300 text-sm">
                  Les {selectedCompte.typeCompte === 'RECETTE' ? 'recettes' : 'dépenses'} de ce compte
                  doivent avoir des numéros commençant par <strong>{selectedCompte.numero}</strong>
                </p>
                <div className="mt-2 text-xs text-purple-600 dark:text-purple-400">
                  <p>Exemples valides : {selectedCompte.numero}1, {selectedCompte.numero}01, {selectedCompte.numero}25, {selectedCompte.numero}125</p>
                </div>
              </div>
              {/* Métadonnées */}
              <div className="bg-gray-100 dark:bg-slate-800 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Créé le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedCompte.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Modifié le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedCompte.updatedAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <Button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="bg-gray-200 dark:bg-slate-800 w-[185px] hover:bg-gray-300"
                >
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </Modal>


        {/* Modal Statistiques */}
        <Modal
          isOpen={isStatsModalOpen}
          onClose={() => setIsStatsModalOpen(false)}
          title="Statistiques de Mes Comptes"
          loading={false}
          success={false}
        >
          <div className="space-y-6">
            {/* Vue d'ensemble */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.total}</p>
                <p className="text-blue-800 dark:text-blue-300 text-sm">Total Comptes</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.recettes}</p>
                <p className="text-green-800 dark:text-green-300 text-sm">Recettes</p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.depenses}</p>
                <p className="text-red-800 dark:text-red-300 text-sm">Dépenses</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.totalElements}</p>
                <p className="text-purple-800 dark:text-purple-300 text-sm">Éléments Totaux</p>
              </div>
            </div>

            {/* Montants globaux */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Total Compte Administratif</h3>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatAriary(stats.totalCompteAdmin)}
                </p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Total Budget</h3>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {formatAriary(stats.totalBudget)}
                </p>
              </div>
            </div>

            {/* Résumé */}
            <div className="bg-gray-100 dark:bg-slate-800 p-4 rounded-lg">
              <h3 className="font-bold mb-3 text-gray-800 dark:text-white">Résumé Global</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Comptes de Recettes:</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">{stats.recettes}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Comptes de Dépenses:</span>
                  <span className="font-semibold text-red-600 dark:text-red-400">{stats.depenses}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-300 dark:border-gray-600">
                  <span className="text-gray-600 dark:text-gray-300">Total éléments associés:</span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">{stats.totalElements}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <Button
              onClick={() => setIsStatsModalOpen(false)}
              className="bg-gray-600 text-white font-bold dark:bg-slate-800 w-[185px] hover:bg-gray-700"
            >
              Fermer
            </Button>
          </div>
        </Modal>
        {/* Modal de Suppression */}
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setCompteToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
          loading={isModalLoading}  // ✅ Changez ici
          success={showSuccess}
          title={`Voulez-vous vraiment supprimer le compte "${compteToDelete?.nomCategorie || 'cette compte'}" ?`}
        />
      </div>
    </>
  );
};

export default UserComptes;