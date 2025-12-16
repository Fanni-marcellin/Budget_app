import React, { useState, useContext, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  RefreshCw, TrendingDown, Plus, Edit, Trash2, Search, Activity, Calendar, Target, AlertTriangle, Eye, X, FileText, List
} from 'lucide-react';
import Card from '../../components/UI/Card';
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

// Modal principal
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
      {/* ✅ MODIFIÉ : Deux tailles différentes selon loading/success ou formulaire */}
      <div className={`relative w-full ${loading || success ? 'max-w-md' : 'max-w-3xl'}`}>
        <div
          className={`bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl transform transition-all duration-700 ease-out ${isOpen && !isClosing ? 'scale-100 opacity-100 rotate-0' : 'scale-90 opacity-0 rotate-3'
            }`}
          onClick={(e) => e.stopPropagation()}
        >
          {loading ? (
            <div className="p-12 text-center">  {/* ✅ Gardé p-12 pour centrage parfait */}
              <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
                <Loader3D />
                <p className="mt-6 text-lg text-gray-600 dark:text-gray-300 font-bold">Traitement en cours...</p>
              </div>
            </div>
          ) : success ? (
            <div className="p-12 text-center">  {/* ✅ Gardé p-12 pour centrage parfait */}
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

// Composant EmptyState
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

            {/* Icône TrendingDown animée */}
            <div className="relative z-10">
              <Activity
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
            {searchTerm || hasFilters ? 'Aucun résultat trouvé' : 'Aucune dépense disponible'}
          </h3>

          {/* Description */}
          <p className={`text-gray-600 dark:text-gray-400 text-center max-w-2xl text-lg leading-relaxed mb-6 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`} style={{ transitionDelay: '400ms' }}>
            {searchTerm || hasFilters
              ? 'Essayez de modifier vos critères de recherche ou de filtrage.'
              : 'Commencez par créer votre première dépense en cliquant sur le bouton "Nouvelle Dépense".'}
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
                  <Activity className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Créez une activite</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Ajoutez une nouvelle activite via le bouton ci-dessus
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

// ========== NOUVEAU : Modal de suppression animée ==========
const DeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
  success = false,
  title = "Voulez-vous vraiment supprimer cette dépense ?"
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
                className="px-12 h-[42px] bg-gray-600 hover:bg-gray-700 dark:bg-gray-800 text-white rounded font-medium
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
      <div className={`transform transition-all duration-500 ${bounce ? 'animate-bounce' : ''}`}>
        <svg
          width="180"
          height="180"
          viewBox="0 0 48 48"
          className={`w-28 h-28 transform transition-all duration-700 ${isVisible ? 'scale-100 rotate-0' : 'scale-0 rotate-180'
            }`}
        >
          {/* Poignée du haut - VOTRE ICÔNE ORIGINALE */}
          <path
            className={`fill-orange-400 transition-all duration-700 delay-100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
              }`}
            style={{
              strokeDasharray: 100,
              strokeDashoffset: isVisible ? 0 : 100,
              transition: 'stroke-dashoffset 0.5s ease-in-out'
            }}
            d="M24 21.3L12.7 10L26 1.7L38.3 10z"
          />

          {/* Partie supérieure poignée - VOTRE ICÔNE ORIGINALE */}
          <path
            className={`fill-orange-300 transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6'
              }`}
            style={{
              strokeDasharray: 100,
              strokeDashoffset: isVisible ? 0 : 100,
              transition: 'stroke-dashoffset 0.7s ease-in-out 0.2s'
            }}
            d="M24 21.3L12.7 10L17 4.7L38.3 10z"
          />

          {/* Corps de la poubelle - VOTRE ICÔNE ORIGINALE */}
          <path
            className={`fill-purple-400 transition-all duration-700 delay-300 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
              }`}
            style={{
              strokeDasharray: 150,
              strokeDashoffset: isVisible ? 0 : 150,
              transition: 'stroke-dashoffset 1s ease-in-out 0.5s'
            }}
            d="M30.6 44H17.4c-2 0-3.7-1.4-4-3.4L9 11h30l-4.5 29.6c-.3 2-2 3.4-3.9 3.4z"
          />

          {/* Couvercle - VOTRE ICÔNE ORIGINALE */}
          <path
            className={`fill-purple-600 transition-all duration-700 delay-400 ${isVisible ? 'opacity-100' : 'opacity-0'
              }`}
            style={{
              strokeDasharray: 100,
              strokeDashoffset: isVisible ? 0 : 100,
              transition: 'stroke-dashoffset 1.2s ease-in-out 0.7s'
            }}
            d="M38 13H10c-1.1 0-2-.9-2-2s.9-2 2-2h28c1.1 0 2 .9 2 2s-.9 2-2 2z"
          />
        </svg>
      </div>

      {/* Texte animé sous l'icône */}
      <div className={`absolute mt-[115px]  text-center transition-all duration-700 delay-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
        <div className="flex items-center gap-2 justify-center">
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );
};

const UserActivites = () => {
  const { user } = useContext(AuthContext);
  const { getAccentStyles } = useContext(ThemeContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [currentActivite, setCurrentActivite] = useState(null);
  const [selectedActivite, setSelectedActivite] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState('');
  const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [activiteToDelete, setActiviteToDelete] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);  // ✅ Nouveau nom
  const [showSuccess, setShowSuccess] = useState(false);


  const typeProgrammes = [
    { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Listes des actions d\'administration et coordination' },
    { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement socio-économique et culturel', subtitle: 'Listes des actions de développement socio-économique et culturel' },
    { value: 'SANTE', label: 'Santé', subtitle: 'Listes des actions de santé' }
  ];

  // Récupérer les activités de l'utilisateur
  const { data: activites, isLoading } = useQuery({
    queryKey: ['user-activites', user?.communeId],
    queryFn: async () => {
      const response = await axios.get('/api/activites', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    enabled: !!user
  });

  // Récupérer les actions de l'utilisateur
  const { data: actions } = useQuery({
    queryKey: ['user-actions-approved', user?.communeId],
    queryFn: async () => {
      const response = await axios.get('/api/actions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    enabled: !!user
  });

  // Mutations Créer une activité
  const createMutation = useMutation({
    mutationFn: (newActivite) => {
      setIsModalLoading(true);
      return axios.post('/api/activites', newActivite, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {  // ✅ AJOUTEZ "response" ici ==>> Diriger vers l'onglet
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setIsModalOpen(false);
          setCurrentActivite(null);
          queryClient.invalidateQueries(['user-activites']);
          toast.success('Activité créée avec succès');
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

  // Mutations Mettre à jour une activité
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => {
      setIsModalLoading(true);
      return axios.put(`/api/activites/${id}`, data, {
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
          setCurrentActivite(null);  // ✅ AJOUTÉ
          queryClient.invalidateQueries(['user-activites']);
          toast.success('Activites mise à jour avec succès');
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

  // Supprimer un activité
  const deleteMutation = useMutation({
    mutationFn: (id) => {
      setIsModalLoading(true);
      return axios.delete(`/api/activites/${id}`, {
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
          setActiviteToDelete(null);  // ✅ AJOUTÉ
          queryClient.invalidateQueries(['user-activites']);
          toast.success('Activité supprimée avec succès');
        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setIsModalLoading(false);
        setShowSuccess(false);  // ✅ AJOUTÉ
        setActiviteToDelete(null);  // ✅ AJOUTÉ
        toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
      }, 1000);
    }
  });


  const handleCreate = () => {
    setCurrentActivite({
      nomActivite: '',
      sourceVerification: '',
      indicateurResultats: '',
      resultatsAttendus: '',
      hypothese: '',
      actionId: '',
      annee: new Date().getFullYear()
    });
    setIsModalOpen(true);
  };

  const handleEdit = (activite) => {
    setCurrentActivite({
      ...activite,
      actionId: activite.actionId || activite.action?.id
    });
    setIsModalOpen(true);
  };

  const handleViewDetails = (activite) => {
    setSelectedActivite(activite);
    setIsDetailModalOpen(true);
  };

  const handleDelete = (activite) => {
    setActiviteToDelete(activite);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (activiteToDelete?.id) {
      deleteMutation.mutate(activiteToDelete.id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    if (!data.nomActivite.trim()) {
      toast.error('Le nom de l\'activité est obligatoire');
      return;
    }

    if (!data.actionId) {
      toast.error('Veuillez sélectionner une action');
      return;
    }
    data.annee = parseInt(data.annee);

    if (currentActivite?.id) {
      updateMutation.mutate({ id: currentActivite.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedAnnee('');
    setCurrentPage(1);
  };

  // Filtrage et pagination
  const { paginatedData, totalPages, totalItems, stats } = useMemo(() => {
    if (!activites) return { paginatedData: [], totalPages: 0, totalItems: 0, stats: {} };

    // Filtrer par type de programme via l'action
    const filtered = activites.filter(activite => {
      const matchesTab = activite.action?.programme?.typeProgramme === activeTab;
      const matchesSearch =
        activite.nomActivite.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activite.sourceVerification?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activite.indicateurResultats?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesAnnee = !selectedAnnee || activite.annee === parseInt(selectedAnnee);

      return matchesTab && matchesSearch && matchesAnnee;
    });

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginated = filtered.slice(startIndex, endIndex);
    const pages = Math.ceil(filtered.length / itemsPerPage);

    // Calculer les statistiques pour l'onglet actif
    const currentYear = new Date().getFullYear();
    const stats = {
      total: filtered.length,
      actionsLiees: new Set(filtered.map(a => a.actionId)).size,
      anneeCourante: filtered.filter(a => a.annee === currentYear).length,
      recentes: filtered.filter(a =>
        new Date(a.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      ).length
    };

    return {
      paginatedData: paginated,
      totalPages: pages,
      totalItems: filtered.length,
      stats
    };
  }, [activites, activeTab, searchTerm, selectedAnnee, currentPage, itemsPerPage]);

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
      

      <div className="p-4 sm:p-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-2 gap-4">
          <h1 className="text-xl sm:text-2xl font-bold dark:text-white">
            Listes des activités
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

        {/* Alert si pas d'actions */}
        {actions?.length === 0 && (
          <Card className="p-4 mb-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-yellow-600 dark:text-yellow-400" size={20} />
              <div>
                <h3 className="font-medium text-yellow-800 dark:text-yellow-300">
                  Aucune action disponible
                </h3>
                <p className="text-yellow-700 dark:text-yellow-400 text-sm mt-1">
                  Vous devez avoir au moins une action pour créer des activités.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Filtres */}
        <div className="mb-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher par activité..."
                className="w-full sm:w-[300px] p-3 pl-10 border border-b-2 border-gray-500 rounded 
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

            <input
              type="number"
              placeholder="Année (ex: 2025)"
              value={selectedAnnee}
              onChange={(e) => {
                setSelectedAnnee(e.target.value);
                setCurrentPage(1);
              }}
              className="p-3 border border-b-2 border-gray-400 bg-white rounded dark:bg-slate-900 
                dark:border-gray-600 dark:text-white focus:ring-1 focus:ring-primary-500 
                transition-all md:w-40 text-sm h-[44px]"
            />
            <button
              onClick={resetFilters}
              className="sm:w-auto px-36 sm:px-10 h-[44px] py-2 rounded bg-slate-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300  
              hover:bg-gray-200 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-bold"
            >
              <RefreshCw size={16} />
              Réinitialiser
            </button>
            <Button
              onClick={handleCreate}
              disabled={!actions?.length}
              className={`flex w-[200px] h-[43px] items-center gap-3 text-white ${actions?.length
                ? 'bg-primary-600 hover:bg-primary-700'
                : 'bg-primary-600 hover:bg-primary-708 cursor-not-allowed'
                }`}
              title={!actions?.length ? 'Aucune action disponible' : ''}
            >
              <Plus size={18} /> Nouvelle Activité
            </Button>
          </div>
        </div>

        {/* Header de résultats de recherche */}
        <SearchResultsHeader
          totalItems={totalItems}
          searchTerm={searchTerm}
          hasFilters={selectedAnnee}
        />

        {/* Table */}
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
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Nom Activité</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Source Vérificatios</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Indicateur Résultats</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Résultats Attendus</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Nom Action</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Année</th>
                    <th className="px-3 sm:px-6 py-3 text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap sticky right-0 bg-gray-100 dark:bg-slate-800">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                  {paginatedData.length === 0 ? (
                    <EmptyState searchTerm={searchTerm} hasFilters={selectedAnnee} />
                  ) : (
                    paginatedData.map((activite) => (
                      <tr
                        key={activite.id}
                        className="hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors duration-150"
                      >
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                          <div className="max-w-[180px]">
                            <div className="truncate" title={activite.nomActivite}>
                              {activite.nomActivite || '-'}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[150px] truncate" title={activite.sourceVerification}>
                            {activite.sourceVerification || '-'}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[150px] truncate" title={activite.indicateurResultats}>
                            {activite.indicateurResultats || '-'}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                          <div className="max-w-[190px] truncate" title={activite.resultatsAttendus}>
                            {activite.resultatsAttendus || '-'}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <FileText size={16} className="text-blue-500" />
                            <span className="max-w-[220px] truncate">
                              {activite.action?.nomAction || 'N/A'}
                            </span>

                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Calendar size={16} className="text-green-500" />
                            <span className="max-w-[100px] text-sm font-medium text-gray-900 dark:text-white">
                              {activite.annee}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 whitespace-nowrap sticky right-0 bg-white dark:bg-slate-950">
                          <div className="justify-center flex gap-2">
                            <button
                              onClick={() => handleViewDetails(activite)}
                              className="p-1.5 sm:p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                              title="Voir"
                            >
                              <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </button>
                            <button
                              onClick={() => handleEdit(activite)}
                              className="p-1.5 sm:p-2 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                              title="Modifier"
                            >
                              <Edit className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                            </button>
                            <button
                              onClick={() => handleDelete(activite)}
                              className="p-1.5 sm:p-2 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                              title="Supprimer"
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

        {/* Modal Créer/Modifier Activité */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentActivite(null);
            setShowSuccess(false);
            setIsModalLoading(false);
          }}
          title={currentActivite?.id ? 'Modifier l\'Activité' : 'Créer une Nouvelle Activité'}
          loading={isModalLoading}
          success={showSuccess}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Nom de l'Activité
              </label>
              <input
                type="text"
                name="nomActivite"
                defaultValue={currentActivite?.nomActivite}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-800 dark:text-white"
                placeholder="Ex: Atelier de formation technique"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Source de Vérification
              </label>
              <input
                type="text"
                name="sourceVerification"
                defaultValue={currentActivite?.sourceVerification}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                placeholder="Ex: Rapport de formation, certificats..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Indicateur de Résultats
              </label>
              <input
                type="text"
                name="indicateurResultats"
                defaultValue={currentActivite?.indicateurResultats}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                placeholder="Ex: Nombre de participants formés"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Résultats Attendus
              </label>
              <textarea
                name="resultatsAttendus"
                defaultValue={currentActivite?.resultatsAttendus}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                rows="3"
                placeholder="Décrivez les résultats attendus de cette activité..."
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Action
                </label>
                <select
                  name="actionId"
                  defaultValue={currentActivite?.actionId}
                  className="w-full text-ellipsis p-3 cursor-pointer border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white overflow-hidden"
                  required
                >
                  <option value="">Sélectionnez une action</option>
                  {actions
                    ?.filter(action => action.programme?.typeProgramme === activeTab)
                    ?.map((action) => (
                      <option
                        key={action.id}
                        value={action.id}
                        title={action.nomAction}
                      >
                        {action.nomAction.length > 50
                          ? action.nomAction.substring(0, 45) + '...'
                          : action.nomAction}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Année
                </label>
                <input
                  type="number"
                  name="annee"
                  defaultValue={currentActivite?.annee}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                  required
                />
              </div>
            </div>
            <div className="flex justify-center gap-3 pt-4 border-t border-gray-200 dark:border-gray-600">
              <Button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setCurrentActivite(null);
                }}
                className="bg-gray-600 text-white dark:bg-slate-800 w-[185px] h-[40px] font-bold hover:bg-gray-700"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 w-[185px] h-[40px] font-bold text-white"
              >
                {currentActivite?.id ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Modal Détails Activité */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          //title={`Détails de l'Activité: ${selectedActivite?.nomActivite || ''}`}
          title={`Détails de l'Activité`}
        >
          {selectedActivite && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-blue-800 dark:text-blue-300">Type Programme</h3>
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-blue-500" />
                    <span className="text-sm text-gray-900 dark:text-white">
                      {selectedActivite.action.programme?.typeProgramme?.replace(/_/g, ' ') || 'Non défini'}
                    </span>
                  </div>
                </div>
                {/* Année */}
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                    Année
                  </h3>
                  <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-green-500" />
                    <span className="text-sm text-gray-900 dark:text-white">
                      {selectedActivite.annee || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-yellow-800 dark:text-yellow-300">
                    Nom Activite
                  </h3>
                  <div className="flex items-center gap-2">
                    <Activity size={16} className="text-yellow-500" />
                    <span className="text-sm text-gray-900 dark:text-white">
                      {selectedActivite.nomActivite || 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Indicateur de Résultats</h3>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {selectedActivite.indicateurResultats || 'Non défini'}
                  </p>
                </div>
              </div>


              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <h3 className="text-sm font-semibold mb-2 text-green-800 dark:text-green-300">Résultats Attendus</h3>
                <p className="text-sm text-gray-900 dark:text-white">
                  {selectedActivite.resultatsAttendus || 'Non définis'}
                </p>
              </div>
              {selectedActivite.hypothese && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-yellow-800 dark:text-yellow-300">Hypothèse</h3>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {selectedActivite.hypothese}
                  </p>
                </div>
              )}
              {selectedActivite.depense && (
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-3 text-purple-800 dark:text-purple-300">
                    Dépense Associée
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 bg-white dark:bg-slate-800 rounded">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Nature de dépense:</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedActivite.depense.natureDedepense}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-white dark:bg-slate-800 rounded">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Montant:</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedActivite.depense.montant?.toLocaleString()} Ar
                      </span>
                    </div>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Source de Vérification</h3>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {selectedActivite.sourceVerification || 'Non définie'}
                  </p>
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-800 dark:text-white">
                    Informations
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Année:</span>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedActivite.annee}</p>
                    </div>
                    <div className="relative">
                      <span className="text-gray-500 dark:text-gray-400">Créée le:</span>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedActivite.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="bg-gray-600 font-bold text-white dark:bg-slate-800 w-[185px] hover:bg-gray-700"
                >
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </Modal>
        {/* Modal de Suppression */}
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setActiviteToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
          loading={isModalLoading}  // ✅ Changez ici
          success={showSuccess}
          title={`Voulez-vous vraiment supprimer cet activité "${activiteToDelete?.nomActivite || 'cette activite'}" ?`}
        />
      </div>
    </>
  );
};
export default UserActivites;