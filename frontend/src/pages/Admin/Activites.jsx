//pages/Admin/Activites.jsx - Interface Admin Complète (Lecture Seule) pour ACTIVITÉ
import React, { useState, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  Search, Filter, RefreshCw, Eye, FileText, MapPin, Calendar, BarChart3, Building,
  Target, Activity, ChevronDown, X, List, Zap
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';
import Pagination from '../../components/UI/Pagination';
import { ThemeContext } from '../../context/ThemeContext';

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
              <div className="p-8 max-h-[calc(90vh-80px)] overflow-y-auto">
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
    <div className={`mb-4 transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
      }`}>
      <div className="bg-gradient-to-r from-blue-300 to-blue-10 dark:from-blue-950 border-l-[5px] rounded-l-lg border-blue-500 p-4 rounded-r-lg">
        <p className="text-gray-600 dark:text-white font-semibold text-base">
          {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
          {searchTerm && ` pour "${searchTerm}"`}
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

            {/* Icône FileText animée */}
            <div className="relative z-10">
              <Activity
                className={`h-28 w-28 text-blue-400 dark:text-blue-500 transform transition-all duration-700 ${isVisible ? 'scale-100 rotate-0' : 'scale-50 rotate-45'
                  }`}
                style={{ transitionDelay: '200ms' }}
                strokeWidth={1.5}
              />
            </div>

            {/* Icônes décoratives flottantes */}
            <Calendar
              className={`absolute -top-4 -right-4 h-8 w-8 text-purple-400 dark:text-purple-500 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100 rotate-12' : '-translate-y-4 opacity-0 rotate-45'
                }`}
              style={{ transitionDelay: '500ms' }}
            />
            <BarChart3
              className={`absolute -bottom-4 -left-4 h-8 w-8 text-blue-400 dark:text-blue-500 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100 -rotate-12' : 'translate-y-4 opacity-0 -rotate-45'
                }`}
              style={{ transitionDelay: '600ms' }}
            />
          </div>

          {/* Titre avec gradient */}
          <h3 className={`text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`} style={{ transitionDelay: '300ms' }}>
            Aucune donnée disponible
          </h3>

          {/* Description */}
          <p className={`text-gray-600 dark:text-gray-400 text-center max-w-2xl text-lg leading-relaxed mb-6 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`} style={{ transitionDelay: '400ms' }}>
            Aucun activite n'a été trouvé pour la commune{' '}
            <span className="font-semibold text-blue-600 dark:text-blue-400">sélectionnée</span> et l'année{' '}
            <span className="font-semibold text-purple-600 dark:text-purple-400">choisie</span>.
          </p>

          {/* Cartes d'aide */}
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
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
                Visualiser une autre activite par type de programme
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

const AdminActivites = () => {
  const { user } = useContext(AuthContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState('');
  const [selectedActivite, setSelectedActivite] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);

  const { getAccentStyles } = useContext(ThemeContext);
  const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  //const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const typeProgrammes = [
    { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Liste des activités d\'administration et coordination' },
    { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement socio-économique et culturel', subtitle: 'Liste des activités de développement socio-économique et culturel' },
    { value: 'SANTE', label: 'Santé', subtitle: 'Liste des activités de santé' }
  ];


  const { data: activitesData, isLoading } = useQuery({
    queryKey: ['admin-activites-supervision'],
    queryFn: async () => {
      const response = await axios.get('/api/activites/admin/supervision', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les communes pour les filtres
  const { data: communes } = useQuery({
    queryKey: ['communes'],
    queryFn: async () => {
      const response = await axios.get('/api/communes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les actions pour les filtres
  const { data: actions } = useQuery({
    queryKey: ['all-actions'],
    queryFn: async () => {
      const response = await axios.get('/api/actions/admin/supervision', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data.actions;
    }
  });

  const handleViewDetails = (activite) => {
    setSelectedActivite(activite);
    setIsDetailModalOpen(true);
  };

  const handleShowStats = () => {
    setIsStatsModalOpen(true);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCommune('');
    setSelectedAction('');
    setSelectedAnnee('');
    setCurrentPage(1);
  };

  // Filtrage et pagination avec useMemo
  const { paginatedData, totalPages, totalItems } = useMemo(() => {
    if (!activitesData?.activites) return { paginatedData: [], totalPages: 0, totalItems: 0 };

    const filtered = activitesData.activites.filter(activite => {
      const matchesTab = activite.action.programme.typeProgramme === activeTab;
      const matchesSearch =
        activite.nomActivite.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activite.sourceVerification?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activite.indicateurResultats?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activite.action.programme.commune.nomCommune.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCommune = !selectedCommune || activite.action.programme?.commune?.id === selectedCommune;
      const matchesAction = !selectedAction || activite.action?.id === selectedAction;
      const matchesAnnee = !selectedAnnee || activite.annee === parseInt(selectedAnnee);

      return matchesTab && matchesSearch && matchesCommune && matchesAction && matchesAnnee;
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
  }, [activitesData, activeTab, searchTerm, selectedCommune, selectedAction, selectedAnnee, currentPage, itemsPerPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };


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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-4">
          <h1 className="text-xl sm:text-2xl -mt-3 font-bold dark:text-white">
            Supervision des Activités
          </h1>
          <Button
            onClick={handleShowStats}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
          >
            <BarChart3 size={18} /> Statistiques
          </Button>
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
            {typeProgrammes.find(t => t.value === activeTab)?.subtitle}
          </p>
        </div>

        {/* Filtres */}
        <div className="mb-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher par action ou commune..."
                className="w-full sm:w-[332px] h-[43px] p-3 pl-10 border border-b-2 border-gray-500 rounded dark:bg-slate-950
                dark:border-gray-600 dark:text-white focus:ring-1 focus:ring-primary-500 transition-all text-sm"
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

            {/* Filtre par commune */}
            <select
              value={selectedCommune}
              onChange={(e) => {
                setSelectedCommune(e.target.value);
                setCurrentPage(1);
              }}
              className="cursor-pointer h-[43px] p-3 border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
              dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-52 text-sm"
            >
              <option value="">Toutes les communes</option>
              {communes?.map((commune) => (
                <option key={commune.id} value={commune.id} title={commune.nomCommune}>
                  {commune.nomCommune.length > 35
                    ? commune.nomCommune.substring(0, 18) + '...'
                    : commune.nomCommune}
                </option>
              ))}
            </select>

            {/* Filtre par actions */}
            <select
              value={selectedAction}
              onChange={(e) => {
                setSelectedAction(e.target.value);
                setCurrentPage(1);
              }}
              className="cursor-pointer h-[43px] p-3 border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
              dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-48 text-sm"
            >
              <option value="">Toutes les actions</option>

              {actions?.map((action) => (
                <option key={action.id} value={action.id} title={action.nomAction}>
                  {action.nomAction.length > 35
                    ? action.nomAction.substring(0, 18) + '...'
                    : action.nomAction}
                </option>
              ))}
            </select>

            {/* Filtre par année */}
            <input
              type="number"
              placeholder="Année (ex: 2025)"
              value={selectedAnnee}
              onChange={(e) => {
                setSelectedAnnee(e.target.value);
                setCurrentPage(1);
              }}
              className="p-3 border h-[43px] border-b-2 border-gray-500 bg-white rounded-lg dark:bg-slate-900 dark:border-gray-600 
                dark:text-white focus:ring-1 focus:ring-primary-500 transition-all md:w-[160px] text-sm"
            />

            {/* Bouton reinitialiser */}
            <button
              onClick={resetFilters}
              className="sm:w-auto px-36 sm:px-10 h-[44px] py-2 rounded bg-slate-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300  
              hover:bg-gray-200 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-bold"
            >
              <RefreshCw size={16} />
              Réinitialiser
            </button>
          </div>
        </div>


        {/* Header de résultats de recherche */}
        <SearchResultsHeader
          totalItems={totalItems}
          searchTerm={searchTerm}
          hasFilters={selectedCommune || selectedAction || selectedAnnee}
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
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Source Vérification</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Indicateur Résultats</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Résultats Attendus</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Nom Action</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Année</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Commune</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap sticky right-0 bg-gray-100 dark:bg-slate-800">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                  {paginatedData.length === 0 ? (
                    <EmptyState searchTerm={searchTerm} hasFilters={selectedCommune || selectedAction || selectedAnnee} />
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
                              {activite.action.nomAction}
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
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <MapPin size={16} className="text-purple-500" />
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {activite.action.programme.commune.nomCommune}
                              </span>
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {activite.action.programme.commune.district.nomDistrict}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 whitespace-nowrap sticky right-0 bg-white dark:bg-slate-950">
                          <button
                            onClick={() => handleViewDetails(activite)}
                            className="p-1.5 sm:p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                            title="Voir"
                          >
                            <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                          </button>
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

        {/* Modal Détails Activité */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          //title={`Détails de l'Activite: ${selectedActivite?.nomActivite || ''}`}
          title={`Détails de l'Activite`}
          loading={isLoading}
          success={showSuccess}
        >
          {selectedActivite && (
            <div className="space-y-4">
              {/* Informations de base */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Commune</h3>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-purple-500" />
                    <span className="text-md text-orange-700 dark:text-orange-200">
                      {selectedActivite.action.programme.commune.nomCommune}
                    </span>
                  </div>
                  <p className="text-sm text-yellow-800 dark:text-yellow-100 mt-1">
                    District : {selectedActivite.action.programme.commune.district.nomDistrict}
                  </p>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-blue-800 dark:text-blue-300">Type Programme</h3>
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-blue-500" />
                    <span className="text-sm text-gray-900 dark:text-white">
                      {selectedActivite.action.programme?.typeProgramme?.replace(/_/g, ' ') || 'Non défini'}
                    </span>
                  </div>
                </div>
              </div>
              {/* Détails de l'activité */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-pink-50 dark:bg-yellow-900/30 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-yellow-800 dark:text-yellow-200">Nom Action</h3>
                    <div className="flex items-center gap-2">
                      <Zap size={16} className="text-pink-500" />
                      <span className="dark:text-gray-300">{selectedActivite?.nomActivite || ''}</span>
                    </div>
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Nom Activite</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {selectedActivite.indicateurResultats || 'Non défini'}
                    </p>
                  </div>

                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-yellow-50 dark:bg-pink-900/20 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Indicateur de Résultats</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {selectedActivite.indicateurResultats || 'Non défini'}
                    </p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Résultats Attendus</h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {selectedActivite.resultatsAttendus || 'Non définis'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-pink-800 dark:text-pink">Source de Vérification</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {selectedActivite.sourceVerification || 'Non définie'}
                    </p>
                  </div>
                  {/* Métadonnées */}
                  <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-green-500 dark:text-red-400">Année:</span>
                        <p className="font-medium dark:text-green-500">{selectedActivite.annee}</p>
                      </div>
                      <div>
                        <span className="text-red-800 dark:text-gray-400">Créée le:</span>
                        <p className="font-medium dark:text-gray-300">
                          {new Date(selectedActivite.createdAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div>
                        <span className="text-blue-800 dark:text-gray-400">Modifiée le:</span>
                        <p className="font-medium dark:text-gray-300">
                          {new Date(selectedActivite.updatedAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <Button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="bg-gray-600 hover:bg-gray-700 w-[180px] font-bold text-white"
                >
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </Modal>


        {/* Modal Statistiques - NOUVEAU DESIGN IDENTIQUE À ACTIONS */}
        {isStatsModalOpen && activitesData?.statistiques && (
          <Modal
            isOpen={isStatsModalOpen}
            onClose={() => setIsStatsModalOpen(false)}
            //title={`Statistiques des Activités${selectedCommune ? ` - ${communes?.find(c => c.id === selectedCommune)?.nomCommune || ''}` : ''}`}
            title={`Statistiques des Activités${selectedCommune
              ? ` - ${communes?.find(c => c.id === selectedCommune)?.nomCommune || ''}`
              : selectedAction
                ? ` - ${actions?.find(a => a.id === selectedAction)?.nomAction.substring(0, 30) || ''}...`
                : ''}`}
          >
            <div className="space-y-4">
              {/* Carte Total avec animation - Responsive */}
              <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 p-4 sm:p-6 rounded-2xl shadow-xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                <div className="relative flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4 sm:gap-8">
                  {/* Nombre à gauche */}
                  <div className="flex items-center gap-4 sm:gap-6">
                    <div className="p-3 sm:p-4 bg-white/20 backdrop-blur-sm rounded-2xl">
                      <Activity className="text-white" size={32} strokeWidth={2} />
                    </div>
                    <div>
                      <p className="text-5xl sm:text-7xl font-black text-white leading-none mb-1">
                        {(() => {
                          // Filtrer les activités selon commune, action et année uniquement (PAS par onglet)
                          const filteredActivites = activitesData.activites.filter(activite => {
                            const matchesCommune = !selectedCommune || activite.action.programme?.commune?.id === selectedCommune;
                            const matchesAction = !selectedAction || activite.action?.id === selectedAction;
                            const matchesAnnee = !selectedAnnee || activite.annee === parseInt(selectedAnnee);
                            return matchesCommune && matchesAction && matchesAnnee;
                          });
                          return filteredActivites.length;
                        })()}
                      </p>
                    </div>
                  </div>

                  {/* Texte à droite */}
                  <div className="text-center sm:text-right">
                    <h3 className="text-xl sm:text-2xl font-bold text-white mb-1 sm:mb-2">
                      Total des Activités
                    </h3>
                    <p className="text-blue-100 text-sm sm:text-base font-medium">
                      {selectedCommune ? 'Pour la commune sélectionnée' : 'Toutes les communes'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Activités par Action */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Zap className="text-purple-600 dark:text-purple-400" size={24} />
                  </div>
                  Activités par Action
                </h3>
                <div className="space-y-2.5 max-h-80 overflow-y-auto">
                  {(() => {
                    // Filtrer les activités selon commune, action et année (PAS par onglet)
                    const filteredActivites = activitesData.activites.filter(activite => {
                      const matchesCommune = !selectedCommune || activite.action.programme?.commune?.id === selectedCommune;
                      const matchesAction = !selectedAction || activite.action?.id === selectedAction;
                      const matchesAnnee = !selectedAnnee || activite.annee === parseInt(selectedAnnee);
                      return matchesCommune && matchesAction && matchesAnnee;
                    });

                    // Compter par action
                    const statsByAction = filteredActivites.reduce((acc, activite) => {
                      const actionName = activite.action.nomAction;
                      acc[actionName] = (acc[actionName] || 0) + 1;
                      return acc;
                    }, {});

                    const total = filteredActivites.length || 1;

                    // Si aucune activité, afficher un message
                    if (Object.keys(statsByAction).length === 0) {
                      return (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                          <Activity className="mx-auto mb-3 opacity-60" size={58} />
                          <p className="text-lg">Aucune activité disponible</p>
                          <p className="text-sm mt-2">Modifiez vos filtres pour voir des données</p>
                        </div>
                      );
                    }

                    return Object.entries(statsByAction)
                      .sort(([, a], [, b]) => b - a)
                      .map(([actionName, count], index) => {
                        const colors = [
                          'from-purple-500 to-purple-600',
                          'from-pink-500 to-pink-600',
                          'from-indigo-500 to-indigo-600',
                          'from-violet-500 to-violet-600',
                          'from-fuchsia-500 to-fuchsia-600'
                        ];
                        const color = colors[index % colors.length];

                        return (
                          <div
                            key={actionName}
                            className="group relative overflow-hidden bg-white dark:bg-slate-800 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700"
                          >
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 sm:p-4 gap-3 sm:gap-0">
                              <div className="flex items-center gap-3 sm:gap-4 flex-1 w-full sm:w-auto">
                                <div className={`p-2 sm:p-3 bg-gradient-to-br ${color} rounded-lg shadow-md flex-shrink-0`}>
                                  <Zap className="text-white" size={18} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <span
                                    className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base block truncate"
                                    title={actionName}
                                  >
                                    {actionName.length > 45 ? actionName.substring(0, 42) + '...' : actionName}
                                  </span>
                                  <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                                    {((count / total) * 100).toFixed(1)}% du total
                                  </span>
                                </div>
                              </div>
                              <div className={`px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-br ${color} text-white rounded-full font-bold text-lg sm:text-xl shadow-lg self-end sm:self-auto`}>
                                {count}
                              </div>
                            </div>
                            {/* Barre de progression */}
                            <div className="h-1 bg-gray-100 dark:bg-gray-700">
                              <div
                                className={`h-full bg-gradient-to-r ${color} transition-all duration-1000 ease-out`}
                                style={{ width: `${(count / total) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      });
                  })()}
                </div>
              </div>

              {/* Activités par Année */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                    <Calendar className="text-orange-600 dark:text-orange-400" size={24} />
                  </div>
                  Activités par Année
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {(() => {
                    // Filtrer les activités selon commune et action (PAS par année pour voir toutes les années)
                    const filteredActivites = activitesData.activites.filter(activite => {
                      const matchesCommune = !selectedCommune || activite.action.programme?.commune?.id === selectedCommune;
                      const matchesAction = !selectedAction || activite.action?.id === selectedAction;
                      return matchesCommune && matchesAction;
                    });

                    // Compter par année
                    const statsByYear = filteredActivites.reduce((acc, activite) => {
                      const year = activite.annee?.toString() || 'Non définie';
                      acc[year] = (acc[year] || 0) + 1;
                      return acc;
                    }, {});

                    // Si aucune donnée
                    if (Object.keys(statsByYear).length === 0) {
                      return (
                        <div className="col-span-full text-center py-6 text-gray-500 dark:text-gray-400">
                          <Calendar className="mx-auto mb-2 opacity-50" size={40} />
                          <p>Aucune année disponible</p>
                        </div>
                      );
                    }

                    return Object.entries(statsByYear)
                      .sort(([a], [b]) => b.localeCompare(a))
                      .map(([annee, count]) => (
                        <div
                          key={annee}
                          className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 p-4 rounded-xl border-2 border-orange-200 dark:border-orange-800 hover:shadow-lg transition-all duration-300 hover:scale-105"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <Calendar className="text-orange-600 dark:text-orange-400" size={20} />
                            <span className="text-2xl font-black text-orange-600 dark:text-orange-300">{count}</span>
                          </div>
                          <p className="text-sm font-bold text-orange-900 dark:text-orange-200">{annee}</p>
                        </div>
                      ));
                  })()}
                </div>
              </div>

              {/* Informations supplémentaires */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
                {/* Carte Commune - N'affiche que si une commune est sélectionnée */}
                {selectedCommune && (
                  <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-3 sm:p-4 rounded-xl border-2 border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                      <MapPin className="text-green-600 dark:text-green-400" size={20} />
                      <h4 className="font-bold text-green-900 dark:text-green-300 text-sm sm:text-base">Commune</h4>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-green-800 dark:text-green-200 truncate">
                      {communes?.find(c => c.id === selectedCommune)?.nomCommune || 'Non sélectionnée'}
                    </p>
                  </div>
                )}

                {/* Carte Année - N'affiche que si une année est sélectionnée */}
                {selectedAnnee && (
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-3 sm:p-4 rounded-xl border-2 border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                      <Calendar className="text-blue-600 dark:text-blue-400" size={20} />
                      <h4 className="font-bold text-blue-900 dark:text-blue-300 text-sm sm:text-base">Année filtrée</h4>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-blue-800 dark:text-blue-200">
                      {selectedAnnee}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Modal>
        )}

      </div>
    </>
  );
}
export default AdminActivites;