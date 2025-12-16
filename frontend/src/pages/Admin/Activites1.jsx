//pages/Admin/Activites.jsx - Interface Admin Complète (Lecture Seule) pour ACTIVITÉ
import React, { useState, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Search, Filter, Eye, FileText, MapPin, Calendar, BarChart3, Building,
  Target, Activity, ChevronDown, X, List } from 'lucide-react';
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
      <div className="relative w-full max-w-2xl">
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
      <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-lg">
        <p className="text-blue-700 dark:text-blue-300 font-medium">
          {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
          {searchTerm && ` pour "${searchTerm}"`}
        </p>
      </div>
    </div>
  );
};

// Composant EmptyState amélioré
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
          <div className="relative">
            <Activity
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
            {searchTerm || hasFilters
              ? 'Aucun résultat trouvé'
              : 'Aucune activité disponible'}
          </h3>

          <p className={`mt-2 text-gray-500 dark:text-gray-400 text-center max-w-md transform transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`} style={{ transitionDelay: '400ms' }}>
            {searchTerm || hasFilters
              ? 'Essayez de modifier vos critères de recherche ou de filtrage.'
              : 'Aucune activité ne correspond à vos critères.'}
          </p>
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

  const typeProgrammes = [
    { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Liste des activités d\'administration et coordination' },
    { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement économique et culturel', subtitle: 'Liste des activités de développement économique et culturel' },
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-2 gap-4">
          <h1 className="text-xl sm:text-2xl font-bold dark:text-white">Supervision des Activités</h1>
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
                className="w-full sm:w-[322px] p-3 pl-10 border border-gray-400 rounded-lg 
                                           dark:bg-slate-950 dark:border-gray-600 dark:text-white 
                                           focus:ring-1 focus:ring-primary-500 transition-all text-sm"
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
              className="p-3 border border-gray-300 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                 dark:text-white focus:ring-2 focus:ring-primary-500 
                 transition-all md:w-48 text-sm"
            >
              <option value="">Toutes les communes</option>
              {communes?.map((commune) => (
                <option key={commune.id} value={commune.id}>
                  {commune.nomCommune}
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
              className="p-3 border border-gray-300 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                 dark:text-white focus:ring-2 focus:ring-primary-500 
                 transition-all md:w-48 text-sm"
            >
              <option value="">Toutes les actions</option>
              {actions?.map((action) => (
                <option key={action.id} value={action.id}>
                  {action.nomAction}
                </option>
              ))}
            </select>

            {/* Filtre par année */}
            <input
              type="number"
              placeholder="Année (ex: 2025)"
              min="1900"
              max="2090"
              value={selectedAnnee}
              onChange={(e) => {
                setSelectedAnnee(e.target.value);
                setCurrentPage(1);
              }}
              className="p-3 border border-b-2 border-gray-300 bg-white rounded-lg dark:bg-slate-900 dark:border-gray-600 
                dark:text-white focus:ring-1 focus:ring-primary-500 
                transition-all md:w-48 text-sm"
            />

            {/* Bouton reinitialiser */}
            <Button
              onClick={resetFilters}
              className="w-[200px] h-[45px] border-gray-300 bg-slate-100 text-black  dark:bg-slate-900 border border-b-1
            font-bold dark:text-white focus:outline-none focus:ring-0  hover:bg-gray-100 px-4"
            >
              Réinitialiser
            </Button>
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
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Source Vérif.</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Indicateur Résultats</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Résultats Attendus</th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Action</th>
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
                          <div className="text-sm font-semibold text-gray-900 dark:text-white">
                            {activite.nomActivite}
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
                          <div className="max-w-[200px] truncate" title={activite.resultatsAttendus}>
                            {activite.resultatsAttendus || '-'}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <FileText size={16} className="text-blue-500" />
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {activite.action.nomAction}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Calendar size={16} className="text-green-500" />
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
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
        {isDetailModalOpen && selectedActivite && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Détails de l'Activité: {selectedActivite.nomActivite}
                </h2>
                <button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Informations de base */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Commune</h3>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-purple-500" />
                      <span className="dark:text-gray-300">{selectedActivite.action.programme.commune.nomCommune}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      District: {selectedActivite.action.programme.commune.district.nomDistrict}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Action</h3>
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-blue-500" />
                      <span className="dark:text-gray-300">{selectedActivite.action.nomAction}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Programme: {selectedActivite.action.programme.typeProgramme.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>
                {/* Détails de l'activité */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                      <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Source de Vérification</h3>
                      <p className="text-gray-600 dark:text-gray-300">
                        {selectedActivite.sourceVerification || 'Non définie'}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                      <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Indicateur de Résultats</h3>
                      <p className="text-gray-600 dark:text-gray-300">
                        {selectedActivite.indicateurResultats || 'Non défini'}
                      </p>
                    </div>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Résultats Attendus</h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {selectedActivite.resultatsAttendus || 'Non définis'}
                    </p>
                  </div>

                  {/* Métadonnées */}
                  <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Année:</span>
                        <p className="font-medium dark:text-gray-300">{selectedActivite.annee}</p>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Créée le:</span>
                        <p className="font-medium dark:text-gray-300">
                          {new Date(selectedActivite.createdAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Modifiée le:</span>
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
                  className="bg-gray-500 hover:bg-gray-600 text-white"
                >
                  Fermer
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Statistiques */}
        {isStatsModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Statistiques des Activités</h2>
                <button
                  onClick={() => setIsStatsModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X size={24} />
                </button>
              </div>

              {activitesData?.statistiques && (
                <div className="space-y-6">
                  {/* Activités par commune */}
                  <div>
                    <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Activités par Commune</h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {Object.entries(activitesData.statistiques.parCommune)
                        .sort(([, a], [, b]) => b - a)
                        .map(([commune, count]) => (
                          <div key={commune} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                            <span className="dark:text-gray-300">{commune}</span>
                            <span className="font-semibold text-blue-600 dark:text-blue-400">{count}</span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Activités par action */}
                  <div>
                    <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Activités par Action</h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {Object.entries(activitesData.statistiques.parAction)
                        .sort(([, a], [, b]) => b - a)
                        .map(([action, count]) => (
                          <div key={action} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                            <span className="dark:text-gray-300 truncate">{action.length > 40 ? action.substring(0, 40) + '...' : action}</span>
                            <span className="font-semibold text-green-600 dark:text-green-400">{count}</span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Activités par année */}
                  <div>
                    <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Activités par Année</h3>
                    <div className="space-y-2">
                      {Object.entries(activitesData.statistiques.parAnnee)
                        .sort(([a], [b]) => b - a)
                        .map(([annee, count]) => (
                          <div key={annee} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                            <span className="dark:text-gray-300">{annee}</span>
                            <span className="font-semibold text-purple-600 dark:text-purple-400">{count}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}
              <div className="flex justify-end mt-6">
                <Button
                  onClick={() => setIsStatsModalOpen(false)}
                  className="bg-gray-500 hover:bg-gray-600 text-white"
                >
                  Fermer
                </Button>
              </div>
            </div>
          </div>
        )
        }
      </div>
    </>
  );
}
export default AdminActivites;