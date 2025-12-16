import React, { useState, useContext, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Plus, Edit, Eye, Target, Calendar, Trash2, X, MapPin, Map, Search, 
  Zap, RefreshCw, FileText, BarChart3,  } from 'lucide-react';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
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
      {/* ✅ Taille dynamique selon loading/success ou formulaire */}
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

// ========== Modal de suppression animée ==========
const DeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
  success = false,
  title = "Voulez-vous vraiment supprimer cet action ?"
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
      <div className="bg-gradient-to-r from-blue-300 to-blue-10 dark:from-blue-950 border-l-[5px] rounded-l-lg border-blue-500 p-4 rounded-r-lg">
        <p className="text-gray-600 dark:text-white font-semibold text-base">
          {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
          {searchTerm && ` pour "${searchTerm}"`}
          {districtName && ` dans le district "${districtName}"`}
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
              <MapPin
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
            Aucun commune n'a été trouvé {' '}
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
                <h4 className="font-semibold text-gray-900 dark:text-white">Donnée n'existe plus</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Il n'y pas de données pour l'opération de vos recherche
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
                Créer un nouveau district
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


const Communes = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCommune, setCurrentCommune] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const itemsPerPage = 7;
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedCommune, setSelectedCommune] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [communeToDelete, setCommuneToDelete] = useState(null);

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


  const createMutation = useMutation({
    mutationFn: (newCommune) => {
      setIsModalLoading(true);
      return axios.post('/api/communes', newCommune, {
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
          setCurrentCommune(null);  // ✅ AJOUTÉ
          queryClient.invalidateQueries(['communes']);
          toast.success('Commune créée avec succès');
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

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => {
      setIsModalLoading(true);
      return axios.put(`/api/communes/${id}`, data, {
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
          setCurrentCommune(null);  // ✅ AJOUTÉ
          queryClient.invalidateQueries(['communes']);
          toast.success('Commune mise à jour avec succès');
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

  // Supprimer une commune
  const deleteMutation = useMutation({
    mutationFn: (id) => {
      setIsModalLoading(true);
      return axios.delete(`/api/communes/${id}`, {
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
          setCommuneToDelete(null);  // ✅ AJOUTÉ
          queryClient.invalidateQueries(['communes']);
          toast.success('Commune supprimée avec succès');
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
        setIsModalLoading(false);
        setShowSuccess(false);  // ✅ AJOUTÉ
        setCommuneToDelete(null);  // ✅ AJOUTÉ
        toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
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

  const handleViewDetails = (commune) => {
    setSelectedCommune(commune);
    setIsDetailModalOpen(true);
  };


  const handleDelete = (commune) => {
    setCommuneToDelete(commune);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (communeToDelete?.id) {
      deleteMutation.mutate(communeToDelete.id);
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
    setSelectedDistrict('');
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

      <div className="p-4 sm:p-7">
        {/* Titre */}
        <h1 className="text-xl sm:text-2xl -mt-1 font-bold dark:text-white">
          Listes de Communes
        </h1>
        <p className="text-gray-600 mt-4 font-bold dark:text-gray-400">
         Aperçu clair et organisation moderne des communes du système
        </p>  

        {/* Ligne avec recherche, réinitialiser et nouveau district */}
        <div className="mb-4 mt-5">
          {/* Partie gauche : recherche + réinitialiser */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Champ de recherche */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher une commune..."
                className="w-full sm:w-[300px] h-[43px] p-3 pl-10 border border-b-2 border-gray-500 rounded dark:bg-slate-950
                dark:border-gray-600 dark:text-white focus:ring-1 focus:ring-primary-500 transition-all text-sm"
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

            <div className="flex items-center gap-10">
              <div className="px-18">
                <select
                  value={selectedDistrict}
                  onChange={(e) => {
                    setSelectedDistrict(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="cursor-pointer h-[44px] -mr-7 p-3 border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
              dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-48 text-sm"
                >
                  <option value="">Tous les districts</option>
                  {districts?.map((district) => (
                    <option key={district.id} value={district.id}>
                      {district.nomDistrict}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={resetFilters}
                className="sm:w-auto px-36 -mr-7 sm:px-10 h-[45px] py-2 rounded bg-slate-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300  
              hover:bg-gray-200 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-bold"
              >
                <RefreshCw size={16} />
                Réinitialiser
              </button>
              <Button
                onClick={handleCreate}
                className="flex items-center gap-2 w-[200px] h-[43px] bg-primary-600 hover:bg-primary-700 text-white transform transition-all duration-200 hover:scale-105"
              >
                <Plus size={24} /> Nouvelle Commune
              </Button>
            </div>
          </div>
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
                    Nom Commune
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
                            onClick={() => handleViewDetails(commune)}
                            className="p-1.5 sm:p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                            title="Voir"
                          >
                            <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                          </button>
                          <button
                            onClick={() => handleEdit(commune)}
                            className="p-2 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                          >
                            <Edit className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                          </button>
                          <button
                            onClick={() => handleDelete(commune)}
                            className="p-2 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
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
          loading={isModalLoading}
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
                className="bg-gray-600 w-[150px] h-[42px] dark:bg-gray-700 hover:bg-gray-700 
                dark:hover:bg-gray-600 text-white transform transition-all duration-200 hover:scale-105"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={isModalLoading}
                className="bg-primary-600 w-[150px] h-[42px] hover:bg-primary-700 text-white transform transition-all duration-200 hover:scale-105"
                loading={isModalLoading}
              >
                {currentCommune?.id ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </Modal>


        {/* Modal Détails Action */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          //title={`Détails de l'Action: ${selectedAction?.nomAction || ''}`}
          title={`Détails de la Commune`}
        >
          {selectedCommune && (
            <div className="space-y-4">

              <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                <h3 className="text-md font-semibold mb-1 text-orange-800 dark:text-gray-300">Nom District</h3>
                <div className="flex items-center gap-2">
                  <MapPin size={20} className="text-purple-500" />
                  <p className="text-md text-gray-900 dark:text-yellow-100 mt-1">
                    {selectedCommune.district.nomDistrict}
                  </p>
                </div>
              </div>

              <div className="bg-pink-50 dark:bg-pink-900/20 p-4 rounded-lg">
                <h3 className="text-md font-semibold mb-2 text-pink-900 dark:text-pink-300">Nom Commune</h3>
                <div className="flex items-center gap-2">
                  <Zap size={20} className="text-pink-500" />
                  <span className="text-md text-gray-900 dark:text-white">
                    {selectedCommune?.nomCommune || ''}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="bg-gray-600 text-white font-bold dark:bg-slate-800 w-[185px] hover:bg-gray-700"
                >
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Modal de suppression avec animations */}
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setCommuneToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
          loading={isModalLoading}  
          success={showSuccess}
          title={`Voulez-vous vraiment supprimer  la commune "${communeToDelete?.nomCommune || 'ce commune'}" ?`}
        />
      </div>
    </>
  );
};
export default Communes;