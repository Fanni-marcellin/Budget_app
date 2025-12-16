import React, { useState, useContext, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Eye, MapPin, FileText, Calendar, Activity, X, Sheet, BarChart3, RefreshCw, Search, Target, TrendingUp } from 'lucide-react';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';

const SearchResultsHeader = ({ totalItems, searchTerm, selectedAnnee }) => {
    const [isVisible, setIsVisible] = useState(false);
    useEffect(() => {
        setIsVisible(false);
        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, [totalItems, searchTerm, selectedAnnee]);

    if (!searchTerm && !selectedAnnee) return null;

    return (
        <div className={`mb-4 transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
            <div className="bg-gradient-to-r from-blue-300 to-blue-10 dark:from-blue-950 border-l-[5px] rounded-l-lg border-blue-500 p-4 rounded-r-lg">
                <p className="text-gray-600 dark:text-white font-semibold text-base">
                    {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
                    {searchTerm && ` pour "${searchTerm}"`}
                    {selectedAnnee && ` pour l'année ${selectedAnnee}`}
                </p>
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
                            <Sheet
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
                        Aucun fiche n'a été trouvé pour la commune{' '}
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
                                Visualiser une autre dépense par type de programme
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

const AdminFichePerformances = () => {
    const { user } = useContext(AuthContext);
    const { getAccentStyles } = useContext(ThemeContext);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentFiche, setCurrentFiche] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const [selectedCommune, setSelectedCommune] = useState('');
    const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 4;

    const [selectedAnnee, setSelectedAnnee] = useState('');
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isModalLoading, setIsModalLoading] = useState(false);
    const [selectedFiche, setSelectedFiche] = useState(null);


    const typeProgrammes = [
        { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Listes des fiches de performance d\'Administration et Coordination' },
        { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement socio-économique et culturel', subtitle: 'Listes des fiches de performance de développement socio-économique et culturel' },
        { value: 'SANTE', label: 'Santé', subtitle: 'Listes des fiches de performance de Santé' }
    ];

    const { data: fiches, isLoading: dataLoading } = useQuery({
        queryKey: ['admin-fiches-performance'],
        queryFn: async () => {
            const response = await axios.get('/api/fiches-performance', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            return response.data;
        },
        refetchInterval: 3000,
        refetchOnWindowFocus: true,
        refetchIntervalInBackground: true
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

    const handleViewDetails = (fiche) => {
        setSelectedFiche(fiche);
        setIsDetailModalOpen(true);
    };
    const resetFilters = () => {
        setSearchTerm('');
        setSelectedAnnee('');
        setSelectedCommune('');
        setCurrentPage(1);
    };

    const availableYears = useMemo(() => {
        if (!fiches) return [];
        const years = [...new Set(fiches.map(f => f.programme.annee))];
        return years.sort((a, b) => b - a);
    }, [fiches]);

    const { paginatedData, totalPages, totalItems } = useMemo(() => {
        if (!fiches) return { paginatedData: [], totalPages: 0, totalItems: 0 };

        const filtered = fiches.filter(fiche => {
            const matchesTab = fiche.programme.typeProgramme === activeTab;
            const matchesSearch = fiche.programme.commune?.nomCommune.toLowerCase().includes(searchTerm.toLowerCase()) ||
                fiche.programme.objectifGlobal?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                fiche.programme.indicateur?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesAnnee = !selectedAnnee || fiche.programme.annee.toString() === selectedAnnee;
            const matchesCommune = !selectedCommune || fiche.programme.commune?.id === selectedCommune;
            return matchesTab && matchesSearch && matchesAnnee && matchesCommune;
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
    }, [fiches, activeTab, searchTerm, selectedAnnee, selectedCommune, currentPage, itemsPerPage]);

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

            <div className="p-4 sm:p-6 lg:p-7">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-2 gap-4">
                    <h1 className="text-xl sm:text-2xl font-bold dark:text-white">
                        Fiches de Performance
                    </h1>
                </div>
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
                                    <div className="absolute bottom-1 left-5 right-5 h-1 rounded-t-full transition-all" style={getAccentStyles('background')} />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mb-4">
                    <p className="text-base text-lg font-normal text-gray-950 dark:text-gray-300 animate-fade-in">
                        {currentTypeLabel?.subtitle}
                    </p>
                </div>

                <div className="mb-4">
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="Rechercher par commune, objectif, indicateur..."
                                className="w-full sm:w-[350px] p-3 pl-10 border border-b-2 border-gray-500 rounded dark:bg-slate-950 dark:border-gray-600 
                                dark:text-white focus:ring-1 focus:ring-primary-500 transition-all text-sm"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        </div>
                        <select
                            value={selectedCommune}
                            onChange={(e) => {
                                setSelectedCommune(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="cursor-pointer p-3  border border-b-2 border-gray-400 dark:border-gray-600 
                            rounded dark:bg-slate-900 dark:border-gray-600 dark:text-white focus:ring-2 
                            focus:ring-primary-500 transition-all md:w-48 text-sm"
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
                        <input
                            type="number"
                            placeholder="Année (ex: 2025)"
                            value={selectedAnnee}
                            onChange={(e) => {
                                setSelectedAnnee(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="-mr-1 p-3 border border-b-2 border-gray-400 dark:border-gray-600 bg-white 
                            rounded dark:bg-slate-900 dark:text-white focus:ring-1 focus:ring-primary-500 
                            transition-all md:w-[150px] text-sm h-[44px] "
                        />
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
                <SearchResultsHeader
                    totalItems={totalItems}
                    searchTerm={searchTerm}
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
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Unité</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Cible</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Réalisation</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Écart</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap sticky right-0 bg-gray-100 dark:bg-slate-800">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                                    {paginatedData.length === 0 ? (
                                        <EmptyState
                                            searchTerm={searchTerm}
                                            hasFilters={!!selectedAnnee || !!selectedCommune}  // ✅ Vérifie si des filtres sont actifs
                                        />
                                    ) : (
                                        paginatedData.map((fiche) => (
                                            <tr key={fiche.id} className="hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors duration-150">
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={16} className="text-green-500" />
                                                        <span className="text-sm font-medium">{fiche.programme.annee}</span>
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center gap-1">
                                                            <MapPin size={16} className="text-purple-600" />
                                                            <span className="text-sm font-medium">{fiche.programme.commune?.nomCommune || 'N/A'}</span>
                                                        </div>
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                                            {fiche.programme.commune?.district?.nomDistrict}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="max-w-[200px] truncate" title={fiche.programme.objectifGlobal}>
                                                        {fiche.programme.objectifGlobal || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="max-w-[150px] truncate" title={fiche.programme.indicateur}>
                                                        {fiche.programme.indicateur || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3">
                                                    <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${fiche.unite === 'NOMBRE' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                                        {fiche.unite === 'NOMBRE' ? 'Nombre' : 'Pourcentage'}
                                                    </span>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="flex items-center gap-1">
                                                        <Target size={14} className="text-orange-500" />
                                                        {fiche.cible}{fiche.unite === 'POURCENTAGE' ? '%' : ''}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="flex items-center gap-1">
                                                        <TrendingUp size={14} className="text-blue-500" />
                                                        {fiche.realisation}{fiche.unite === 'POURCENTAGE' ? '%' : ''}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${fiche.ecart >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {fiche.ecart > 0 ? '+' : ''}{fiche.ecart}{fiche.unite === 'POURCENTAGE' ? '%' : ''}
                                                    </span>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 whitespace-nowrap sticky right-0 bg-white dark:bg-slate-950">
                                                    <button
                                                        onClick={() => handleViewDetails(fiche)}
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
                            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} itemsPerPage={itemsPerPage} totalItems={totalItems} />
                        )}
                    </>
                )}

                <Modal
                    isOpen={isDetailModalOpen}
                    onClose={() => {
                        setIsDetailModalOpen(false);
                        setSelectedFiche(null);
                    }}
                    title="Détails de la Fiche de Performance"
                >
                    {selectedFiche && (
                        <div className="space-y-4">
                            {/* Informations du Programme */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                                    <h3 className="text-sm font-semibold mb-2 text-blue-800 dark:text-blue-300">Type Programme</h3>
                                    <div className="flex items-center gap-2">
                                        <FileText size={16} className="text-blue-500" />
                                        <p className="text-md text-gray-900 dark:text-white">
                                            {typeProgrammes.find(t => t.value === selectedFiche.programme.typeProgramme)?.label}
                                        </p>
                                    </div>

                                </div>
                                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                                    <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Commune</h3>
                                    <div className="flex items-center gap-2">
                                        <MapPin size={18} className="text-purple-500" />
                                        <span className="text-md text-gray-900 dark:text-white">
                                            {selectedFiche?.programme.commune?.nomCommune}
                                        </span>
                                    </div>
                                    <p className="text-sm text-yellow-700 dark:text-yellow-500 mt-1">
                                        {selectedFiche?.programme.commune?.district?.nomDistrict}
                                    </p>
                                </div>
                            </div>


                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                                    <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Année</h3>
                                    <div className="flex items-center gap-2">
                                        <Calendar size={16} className="text-green-500" />
                                        <p className="text-sm text-gray-900 dark:text-white">{selectedFiche.programme.annee}</p>
                                    </div>

                                </div>
                                {/* Unité */}
                                <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                                    <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Unité</h3>
                                    <span className={`inline-block px-3 py-1 rounded-full text-sm ${selectedFiche.unite === 'NOMBRE' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                        {selectedFiche.unite === 'NOMBRE' ? 'Nombre' : 'Pourcentage'}
                                    </span>
                                </div>
                            </div>

                            {/* Objectif Global */}
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                <h3 className="text-sm font-semibold mb-2 text-blue-800 dark:text-blue-300">Objectif Global</h3>
                                <p className="text-sm text-gray-900 dark:text-white">{selectedFiche.programme.objectifGlobal}</p>
                            </div>

                            {/* Indicateur */}
                            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                                <h3 className="text-sm font-semibold mb-2 text-purple-800 dark:text-purple-300">Indicateur</h3>
                                <p className="text-sm text-gray-900 dark:text-white">{selectedFiche.programme.indicateur}</p>
                            </div>

                            {/* Cible, Réalisation, Écart */}
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                                    <h3 className="text-sm font-semibold mb-2 text-orange-700 dark:text-orange-300">Cible</h3>
                                    <p className="text-lg font-bold text-orange-900 dark:text-orange-100">
                                        {selectedFiche.cible}{selectedFiche.unite === 'POURCENTAGE' ? '%' : ''}
                                    </p>
                                </div>
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                    <h3 className="text-sm font-semibold mb-2 text-blue-700 dark:text-blue-300">Réalisation</h3>
                                    <p className="text-lg font-bold text-blue-900 dark:text-blue-100">
                                        {selectedFiche.realisation}{selectedFiche.unite === 'POURCENTAGE' ? '%' : ''}
                                    </p>
                                </div>
                                <div className={`p-4 rounded-lg ${selectedFiche.ecart >= 0 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                                    <h3 className={`text-sm font-semibold mb-2 ${selectedFiche.ecart >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                                        Écart
                                    </h3>
                                    <p className={`text-lg font-bold ${selectedFiche.ecart >= 0 ? 'text-green-900 dark:text-green-100' : 'text-red-900 dark:text-red-100'}`}>
                                        {selectedFiche.ecart > 0 ? '+' : ''}{selectedFiche.ecart}{selectedFiche.unite === 'POURCENTAGE' ? '%' : ''}
                                    </p>
                                </div>
                            </div>

                            {/* Boutons */}
                            <div className="flex justify-end gap-3 mt-6 border-t border-gray-200 dark:border-gray-600 pt-4">
                                <button
                                    onClick={() => setIsDetailModalOpen(false)}
                                    className="bg-gray-600 text-white dark:bg-slate-800 w-[185px] h-[40px] font-medium hover:bg-gray-700 rounded transition"
                                >
                                    Fermer
                                </button>
                            </div>
                        </div>
                    )}
                </Modal>
            </div>
        </>
    );
};

export default AdminFichePerformances;