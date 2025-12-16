import React, { useState, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  Search, Filter, Eye, RefreshCw, TrendingUp, MapPin, BarChart3, 
  Building, DollarSign, Calendar, X, ChevronDown, ChevronRight, FileText 
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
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
              <div className="p-8 max-h-[70vh] overflow-y-auto">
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
              <TrendingUp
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
            Aucun recette n'a été trouvé pour la commune{' '}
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
                Visualiser une autre recette par type de programme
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

// Fonction de formatage pour Ariary
const formatAriary = (amount) => {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' Ar';
};

const AdminRecettes = () => {
  const { user } = useContext(AuthContext);
  const { getAccentStyles } = useContext(ThemeContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState('');
  const [selectedRecette, setSelectedRecette] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('FONCTIONNEMENT');
  const [expandedComptes, setExpandedComptes] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  // Récupérer toutes les recettes
  const { data: recettesData, isLoading } = useQuery({
    queryKey: ['admin-recettes-supervision', selectedCommune, selectedDistrict, activeSection, selectedAnnee],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCommune) params.append('communeId', selectedCommune);
      if (selectedDistrict) params.append('districtId', selectedDistrict);
      if (selectedAnnee) params.append('annee', selectedAnnee);
      params.append('typeSection', activeSection);

      const response = await axios.get(`/api/recettes/admin/supervision?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les communes et districts
  const { data: communes } = useQuery({
    queryKey: ['communes'],
    queryFn: async () => {
      const response = await axios.get('/api/communes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  const { data: districts } = useQuery({
    queryKey: ['districts'],
    queryFn: async () => {
      const response = await axios.get('/api/districts', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  const handleViewDetails = (recette) => {
    setSelectedRecette(recette);
    setIsDetailModalOpen(true);
  };

  const handleShowStats = () => {
    setIsStatsModalOpen(true);
  };

  const toggleCompte = (compteId) => {
    setExpandedComptes(prev => ({
      ...prev,
      [compteId]: !prev[compteId]
    }));
  };

  const resetFilters = () => {
    setSelectedCommune('');
    setSelectedDistrict('');
    setSelectedAnnee('');
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Filtrer et organiser
  const { filteredAndGroupedRecettes, totalPages, totalItems } = useMemo(() => {
    let filtered = recettesData?.recettes?.filter(recette => {

      const matchesSearch =
        recette.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recette.numero.toString().includes(searchTerm) ||
        recette.commune.nomCommune.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesSearch;
    }) || [];

    // Grouper par compte parent
    const grouped = {};
    filtered.forEach(recette => {
      const compteKey = recette.compteId;
      if (!grouped[compteKey]) {
        grouped[compteKey] = {
          compte: recette.compte,
          enfants: []
        };
      }
      grouped[compteKey].enfants.push(recette);
    });

    // Pagination sur les comptes parents
    const comptesArray = Object.entries(grouped);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedComptes = comptesArray.slice(startIndex, endIndex);

    const paginatedGrouped = {};
    paginatedComptes.forEach(([key, value]) => {
      paginatedGrouped[key] = value;
    });

    const pages = Math.ceil(comptesArray.length / itemsPerPage);
    const total = filtered.length;

    return {
      filteredAndGroupedRecettes: paginatedGrouped,
      totalPages: pages,
      totalItems: total
    };
  }, [recettesData, searchTerm, currentPage, itemsPerPage]);


  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Statistiques
  const stats = useMemo(() => {
    const filtered = recettesData?.recettes || [];
    return {
      total: filtered.length,
      communes: new Set(filtered.map(r => r.communeId)).size,
      totalCompteAdmin: filtered.reduce((sum, r) => sum + r.compteAdministratif, 0),
      totalBudget: filtered.reduce((sum, r) => sum + r.budget, 0)
    };
  }, [recettesData]);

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
          from {
            opacity: 0;
            max-height: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            max-height: 1000px;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        .animate-slide-down {
          animation: slide-down 0.4s ease-out forwards;
        }
      `}</style>

      <div className="p-4 sm:p-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-xl -mt-3 sm:text-2xl font-bold dark:text-white">
            Supervision des Recettes
          </h1>

          <Button
            onClick={handleShowStats}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
          >
            <BarChart3 size={18} /> Statistiques
          </Button>
        </div>
        <div className="mb-3">
          <p className="font-bold">Listes de recettes par sections </p>
        </div>

        {/* Filtres */}
        <div className="mb-3">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Champ recherche */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher par libellé, numéro ou commune..."
                className="w-full sm:w-[342px] h-[44px] p-3 pl-10 border border-b-2 border-gray-500 rounded dark:bg-slate-950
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

            {/* Boutons Section */}
            <button
              onClick={() => {
                setActiveSection('FONCTIONNEMENT');
                setCurrentPage(1);
              }}
              className={`-mr-[24px] h-[44px] px-4 rounded-l-lg font-bold transition-all ${activeSection === 'FONCTIONNEMENT'
                ? 'text-white shadow-lg'
                : 'bg-gray-200 border dark:border-gray-500 dark:bg-slate-800 text-gray-700 dark:text-gray-300'
                }`}
              style={activeSection === 'FONCTIONNEMENT' ? getAccentStyles('background') : {}}
            >
              FONCTIONNEMENT
            </button>
            <button
              onClick={() => {
                setActiveSection('INVESTISSEMENT');
                setCurrentPage(1);
              }}
              className={`mr-[120px] h-[44px] px-4 rounded-r-lg font-bold transition-all ${activeSection === 'INVESTISSEMENT'
                ? 'text-white shadow-lg'
                : 'bg-gray-200 border dark:border-gray-500 dark:bg-slate-800 text-gray-700 dark:text-gray-300'
                }`}
              style={activeSection === 'INVESTISSEMENT' ? getAccentStyles('background') : {}}
            >
              INVESTISSEMENT
            </button>

            {/* Filtre par commune */}
            <select
              value={selectedCommune}
              onChange={(e) => {
                setSelectedCommune(e.target.value);
                setCurrentPage(1);
              }}
              className="-mr-3 cursor-pointer h-[44px] p-3 border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
              dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-48 text-sm"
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

            {/* Filtre par année */}
            <input
              type="number"
              placeholder="Année (ex: 2025)"
              value={selectedAnnee}
              onChange={(e) => {
                setSelectedAnnee(e.target.value);
                setCurrentPage(1);
              }}
              className="p-3 -mr-3 border h-[44px] border-b-2 border-gray-500 bg-white rounded-lg dark:bg-slate-900 dark:border-gray-600 
              dark:text-white focus:ring-1 focus:ring-primary-500 transition-all md:w-40 text-sm"
            />
            {/* Bouton réinitialiser */}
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

        {/* Header de résultats */}
        <SearchResultsHeader
          totalItems={totalItems}
          searchTerm={searchTerm}
          hasFilters={selectedCommune || selectedAnnee}
        />

        {/* Tableau */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl shadow-sm">
              {Object.keys(filteredAndGroupedRecettes).length === 0 ? (
                <table className="min-w-full bg-white dark:bg-slate-950">
                  <tbody>
                    <EmptyState searchTerm={searchTerm} hasFilters={selectedCommune || selectedAnnee} />
                  </tbody>
                </table>
              ) : (
                <div className="bg-white dark:bg-slate-950 rounded-2xl overflow-hidden">
                  {Object.entries(filteredAndGroupedRecettes).map(([compteId, groupe]) => (
                    <div key={compteId} className="border-b border-gray-200 dark:border-gray-800 last:border-0">
                      <div
                        className="bg-gray-100 dark:bg-slate-800 p-4 cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors duration-200"
                        onClick={() => toggleCompte(compteId)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="transition-transform duration-300">
                              {expandedComptes[compteId] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                            </div>
                            <span className="font-bold text-lg text-gray-900 dark:text-white">{groupe.compte.numero}</span>
                            <span className="ml-3 text-gray-700 max-w-[300px] truncate dark:text-gray-300">{groupe.compte.nomCategorie}</span>
                          </div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {groupe.enfants.length} recette{groupe.enfants.length > 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                      {expandedComptes[compteId] && (
                        <div className="animate-slide-down overflow-hidden">
                          <table className="min-w-full">
                            <thead className="bg-gray-50 dark:bg-gray-800/50">
                              <tr className="border-b dark:border-gray-800">
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Numéro</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Libellé</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Compte Administratif</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Budget</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Année</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Commune</th>
                                <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap sticky right-0 bg-gray-50 dark:bg-slate-800/50">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                              {groupe.enfants.map((recette) => (
                                <tr key={recette.id} className="hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors duration-150">
                                  <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                    <span className="text-sm font-bold">{recette.numero}</span>
                                  </td>
                                  <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                    <div className="max-w-[200px] truncate" title={recette.libelle}>
                                      {recette.libelle}
                                    </div>
                                  </td>

                                  <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                    <span className="text-sm font-medium">
                                      {new Intl.NumberFormat('fr-FR').format(recette.compteAdministratif)}
                                    </span>
                                  </td>
                                  <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                    <span className="text-sm font-medium">
                                      {new Intl.NumberFormat('fr-FR').format(recette.budget)}
                                    </span>
                                  </td>
                                  <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                      <Calendar size={16} className="text-green-500" />
                                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                                        {recette.annee}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                    <div className="flex flex-col gap-1">
                                      <div className="flex items-center gap-1">
                                        <MapPin size={16} className="text-purple-500" />
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                          {recette.commune.nomCommune}
                                        </span>
                                      </div>
                                      <span className="text-xs text-gray-500 dark:text-gray-400">
                                        {recette.commune.district.nomDistrict}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-3 sm:px-6 py-3 whitespace-nowrap sticky right-0 bg-white dark:bg-slate-950">
                                    <button
                                      onClick={() => handleViewDetails(recette)}
                                      className="p-1.5 sm:p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                      title="Voir"
                                    >
                                      <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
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
        {/* Modal Détails Recette */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          //title={`Détails de la Recette: ${selectedRecette?.numero || ''} - ${selectedRecette?.libelle || ''}`}
          title={`Détails de la Recette`}
          loading={false}
          success={false}
        >
          {selectedRecette && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Informations de base */}
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-md font-semibold mb-1 text-gray-900 dark:text-gray-300">Commune</h3>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-purple-500" />
                    <span className="text-md text-orange-700 dark:text-orange-200">{selectedRecette.commune.nomCommune}</span>
                  </div>
                  <p className="text-sm text-yellow-800 dark:text-yellow-100 mt-1">
                    District : {selectedRecette.commune.district.nomDistrict}
                  </p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-red-800 dark:text-red-300">Numéro</h3>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">{selectedRecette.numero}</p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-800 dark:text-white">Année</h3>
                  <p className="text-lg font-medium text-gray-900 dark:text-white">{selectedRecette.annee}</p>
                </div>
              </div>
              {/* Numéro et libellé */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Libellé</h3>
                  <p className="text-gray-700 dark:text-gray-300">{selectedRecette.libelle}</p>
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Compte</h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {selectedRecette.compte.numero} - {selectedRecette.compte.nomCategorie}
                  </p>
                </div>
              </div>

              {/* Montants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-purple-800 dark:text-purple-300">Budget</h3>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {formatAriary(selectedRecette.budget)}
                  </p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-green-800 dark:text-green-300">Compte Administratif</h3>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {formatAriary(selectedRecette.compteAdministratif)}
                  </p>
                </div>
              </div>


              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-800 dark:text-white">Type de Section</h3>
                  <span className={`px-3 py-1 inline-flex text-sm font-medium rounded-full ${selectedRecette.typeSection === 'FONCTIONNEMENT'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                    }`}>
                    {selectedRecette.typeSection}
                  </span>
                </div>
                {/* Métadonnées */}
                <div className="bg-gray-100 dark:bg-slate-800 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Créée le:</span>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedRecette.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Modifiée le:</span>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedRecette.updatedAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <Button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="bg-gray-600 dark:bg-slate-800 w-[185px] h-[40px] text-white hover:bg-gray-700"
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
          title="Statistiques des Recettes"
          loading={false}
          success={false}
        >
          {recettesData?.statistiques && (
            <div className="space-y-6">
              {/* Vue d'ensemble */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {recettesData.statistiques.total}
                  </p>
                  <p className="text-red-800 dark:text-red-300 text-sm">Total Recettes</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {recettesData.statistiques.parType.FONCTIONNEMENT}
                  </p>
                  <p className="text-green-800 dark:text-green-300 text-sm">Fonctionnement</p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {recettesData.statistiques.parType.INVESTISSEMENT}
                  </p>
                  <p className="text-purple-800 dark:text-purple-300 text-sm">Investissement</p>
                </div>
              </div>
              {/* Montants globaux */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Compte Administratif Total</h3>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {formatAriary(recettesData.statistiques.montants.totalCompteAdministratif)}
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Budget Total</h3>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {formatAriary(recettesData.statistiques.montants.totalBudget)}
                  </p>
                </div>
              </div>
              {/* Recettes par commune */}
              <div>
                <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Recettes par Commune</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {Object.entries(recettesData.statistiques.parCommune)
                    .sort(([, a], [, b]) => b - a)
                    .map(([commune, count]) => (
                      <div key={commune} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                        <span className="text-gray-900 dark:text-white">{commune}</span>
                        <span className="font-semibold text-green-600 dark:text-green-400">{count}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end mt-6">
            <Button
              onClick={() => setIsStatsModalOpen(false)}
              className="bg-gray-600 text-white font-bold h-[43px] dark:bg-slate-800 w-[185px] hover:bg-gray-700"
            >
              Fermer
            </Button>
          </div>
        </Modal>
      </div >
    </>
  );
};
export default AdminRecettes;