// frontend/src/pages/User/Rapports.jsx
import React, { useState, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Download, Calendar, FileText, Frame, BarChart3, X, Target, RefreshCw } from 'lucide-react';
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

// Composant Modal amélioré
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
                className={`absolute inset-0 bg-slate-900 transition-opacity duration-500 ${isOpen && !isClosing ? 'opacity-50' : 'opacity-0'
                    }`}
                onClick={handleClose}
            />
            <div className="relative w-full max-w-5xl mx-2 sm:mx-4">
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
                            <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
                                }`}>
                                <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 border-t-purple-600 mx-auto mb-6"></div>
                                <p className="mt-6 text-lg text-gray-600 dark:text-gray-300 font-medium">
                                    Chargement des statistiques...
                                </p>
                            </div>
                        </div>
                    ) : success ? (
                        <div className="p-12 text-center">
                            <div className={`transform transition-all duration-700 delay-200 ${showContent ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
                                }`}>
                                <AnimatedSuccessIcon />
                                <p className="mt-4 text-green-600 text-xl font-medium">
                                    Opération effectuée avec succès
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className={`
                bg-gradient-to-r from-purple-600 via-purple-700 to-purple-800 p-6 text-white
                transform transition-all duration-600 ease-out
                ${showContent ? 'translate-x-0' : '-translate-x-full'}
              `}>
                                <div className="flex justify-between items-center">
                                    <h2 className={`
                    text-2xl font-bold transform transition-all duration-700 delay-200 flex items-center gap-3
                    ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
                  `}>
                                        <BarChart3 size={28} />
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
                            <div className="p-4 sm:p-6 overflow-hidden">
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

// Composant pour message d'erreur animé
const AnimatedErrorToast = ({ message, onClose }) => {
    const [isVisible, setIsVisible] = useState(false);

    React.useEffect(() => {
        setIsVisible(true);
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(onClose, 500);
        }, 5000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`fixed top-4 right-4 left-4 sm:left-auto z-[60] transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
            }`}>
            <div className="bg-red-50 dark:bg-red-900/30 border-2 border-red-500 rounded-xl p-4 sm:p-5 shadow-2xl max-w-md mx-auto sm:mx-0">
                <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                        <div className="relative">
                            <div className="absolute inset-0 bg-red-400/20 rounded-full animate-ping"></div>
                            <div className="relative bg-red-500 p-3 rounded-full">
                                <X className="text-white" size={24} strokeWidth={2.5} />
                            </div>
                        </div>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-bold text-red-800 dark:text-red-200 mb-2">
                            Erreur d'exportation
                        </h3>
                        <p className="text-red-700 dark:text-red-300 text-sm leading-relaxed">
                            {message}
                        </p>
                    </div>
                    <button
                        onClick={() => setIsVisible(false)}
                        className="flex-shrink-0 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-200 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

// Composant EmptyState amélioré pour les rapports (VERSION USER)
const EmptyReportState = ({ selectedAnnee }) => {
    const [isVisible, setIsVisible] = React.useState(false);

    React.useEffect(() => {
        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 dark:from-slate-900 dark:via-blue-900/10 dark:to-purple-900/10 rounded-2xl p-16 mb-6">
            <div className={`flex flex-col items-center justify-center transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                }`}>
                {/* Icône principale avec effet de pulsation */}
                <div className="relative mb-8">
                    {/* Cercles d'arrière-plan animés */}
                    <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                        }`} style={{ transitionDelay: '400ms' }}>
                        <div className="h-48 w-48 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 animate-pulse" />
                    </div>

                    {/* Cercle secondaire */}
                    <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${isVisible ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                        }`} style={{ transitionDelay: '300ms' }}>
                        <div className="h-36 w-36 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 dark:from-blue-800/30 dark:to-purple-800/30" />
                    </div>

                    {/* Icône FileText animée */}
                    <div className="relative z-10">
                        <Frame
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

                {/* Titre principal */}
                <h3 className={`text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`} style={{ transitionDelay: '300ms' }}>
                    Aucune donnée disponible
                </h3>

                {/* Description détaillée - VERSION USER */}
                <p className={`text-gray-600 dark:text-gray-400 text-center max-w-2xl text-lg leading-relaxed mb-6 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`} style={{ transitionDelay: '400ms' }}>
                    Aucun programme, action ou activité n'a été trouvé pour votre commune pour l'année{' '}
                    <span className="font-semibold text-purple-600 dark:text-purple-400">{selectedAnnee}</span>.
                </p>

                {/* Messages d'aide avec icônes - VERSION USER (2 cartes au lieu de 3) */}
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

                    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-pink-100 dark:border-pink-900/30 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg">
                                <FileText className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                            </div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">Créez des données</h4>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Ajoutez un nouveau programme pour cette année
                        </p>
                    </div>
                </div>

                {/* Badge informatif animé */}
                <div className={`mt-8 inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-lg transform transition-all duration-700 hover:scale-105 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`} style={{ transitionDelay: '600ms' }}>
                    <BarChart3 className="h-5 w-5 animate-pulse" />
                    <span className="font-medium">Essayez de modifier l'année</span>
                </div>
            </div>
        </div>
    );
};

const UserRapports = () => {
    const { user } = useContext(AuthContext);
    const [selectedAnnee, setSelectedAnnee] = useState(new Date().getFullYear().toString());
    const [currentPage, setCurrentPage] = useState(1);
    const [isExporting, setIsExporting] = useState(false);
    const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const itemsPerPage = 10;

    // Ligne ~268-286 : CORRECTION DE LA REQUÊTE
    const { data: rapportsData, isLoading } = useQuery({
        queryKey: ['rapports-user', user?.communeId, selectedAnnee],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (selectedAnnee) params.append('annee', selectedAnnee);

            // ✅ GARDER L'ENDPOINT ORIGINAL
            const response = await axios.get(`/api/rapports?${params.toString()}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            // 🔍 DEBUG : Afficher les données reçues
            console.log('📊 USER - Données reçues:', {
                annee: selectedAnnee,
                communeId: user?.communeId,
                nombreRapports: response.data?.rapports?.length || 0,
                hasStatistiques: !!response.data?.statistiques,
                statistiques: response.data?.statistiques
            });

            return response.data;
        },
        enabled: !!user && !!user.communeId
    });


    //Ajouter après la déclaration de rapportsData (ligne ~287)
    React.useEffect(() => {
        if (rapportsData) {
            console.log('🔍 USER - Validation complète:', {
                hasRapports: !!rapportsData.rapports,
                nombreRapports: rapportsData.rapports?.length || 0,
                hasStatistiques: !!rapportsData.statistiques,
                statistiques: rapportsData.statistiques,
                anneeSelectionnee: selectedAnnee,
                communeUser: user?.communeId,
                roleUser: user?.role
            });

            // Vérifier la cohérence des données
            if (rapportsData.rapports && rapportsData.rapports.length > 0) {
                const anneesPresentes = [...new Set(rapportsData.rapports.map(r => r.annee))];
                console.log('📅 Années présentes dans les données:', anneesPresentes);

                if (!anneesPresentes.includes(parseInt(selectedAnnee))) {
                    console.warn('⚠️ ATTENTION : Les données ne correspondent pas à l\'année sélectionnée !');
                    console.warn('Année filtrée:', selectedAnnee);
                    console.warn('Années trouvées:', anneesPresentes);
                }
            }

            // Vérifier les statistiques
            if (!rapportsData.statistiques) {
                console.error('❌ ERREUR : Statistiques manquantes dans la réponse !');
                console.error('Structure reçue:', Object.keys(rapportsData));
            }
        }
    }, [rapportsData, selectedAnnee, user]);




    // Fonction pour détecter les fusions de cellules
    const calculateMerges = (data) => {
        const merges = {
            programme: [],
            action: []
        };

        let currentProgrammeId = null;
        let programmeStartIndex = 0;
        let currentActionId = null;
        let actionStartIndex = 0;

        data.forEach((item, index) => {
            if (item.programmeId !== currentProgrammeId) {
                if (currentProgrammeId !== null && index > programmeStartIndex) {
                    merges.programme.push({
                        start: programmeStartIndex,
                        end: index - 1,
                        count: index - programmeStartIndex
                    });
                }
                currentProgrammeId = item.programmeId;
                programmeStartIndex = index;
            }

            if (item.actionId !== currentActionId) {
                if (currentActionId !== null && index > actionStartIndex) {
                    merges.action.push({
                        start: actionStartIndex,
                        end: index - 1,
                        count: index - actionStartIndex
                    });
                }
                currentActionId = item.actionId;
                actionStartIndex = index;
            }

            if (index === data.length - 1) {
                merges.programme.push({
                    start: programmeStartIndex,
                    end: index,
                    count: index - programmeStartIndex + 1
                });
                merges.action.push({
                    start: actionStartIndex,
                    end: index,
                    count: index - actionStartIndex + 1
                });
            }
        });

        return merges;
    };

    // Pagination et fusion
    const { paginatedData, totalPages, totalItems, merges } = useMemo(() => {
        if (!rapportsData?.rapports) return { paginatedData: [], totalPages: 0, totalItems: 0, merges: {} };

        const filtered = rapportsData.rapports;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginated = filtered.slice(startIndex, endIndex);
        const pages = Math.ceil(filtered.length / itemsPerPage);

        const pageMerges = calculateMerges(paginated);

        return {
            paginatedData: paginated,
            totalPages: pages,
            totalItems: filtered.length,
            merges: pageMerges
        };
    }, [rapportsData, currentPage, itemsPerPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handleExport = async () => {
        if (!selectedAnnee) {
            toast.error('Veuillez sélectionner une année');
            return;
        }

        // Vérifier s'il y a des données avant l'export
        if (!rapportsData?.rapports || rapportsData.rapports.length === 0) {
            setErrorMessage(
                `Aucune donnée disponible pour l'exportation. Votre commune ne contient aucun programme, action ou activité pour l'année ${selectedAnnee}. Veuillez vérifier l'année ou créer des données.`
            );
            return;
        }

        setIsExporting(true);
        try {
            const params = new URLSearchParams();
            params.append('annee', selectedAnnee);

            const response = await axios.get(`/api/rapports/export?${params.toString()}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Cadre_Logique_${selectedAnnee}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            toast.success('Export Excel réussi !');
        } catch (error) {
            console.error('Erreur export:', error);
            const errorMsg = error.response?.data?.message ||
                `Impossible d'exporter les données pour l'année ${selectedAnnee}. Vérifiez que des données existent.`;
            setErrorMessage(errorMsg);
        } finally {
            setIsExporting(false);
        }
    };

    const resetFilters = () => {
        setSelectedAnnee(new Date().getFullYear().toString());
        setCurrentPage(1);
    };

    const shouldRenderCell = (index, mergeArray) => {
        const merge = mergeArray.find(m => index >= m.start && index <= m.end);
        return !merge || index === merge.start;
    };

    const getRowSpan = (index, mergeArray) => {
        const merge = mergeArray.find(m => index === m.start);
        return merge ? merge.count : 1;
    };

    return (
        <>
            <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in-right {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes pulse-soft {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        .animate-slide-in {
          animation: slide-in-right 0.6s ease-out;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .merged-cell {
          vertical-align: middle;
        }
      `}</style>

            <div className="p-4 sm:p-7">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-4 sm:mb-6 gap-3 sm:gap-4">
                    <div className="w-full sm:w-auto">
                        <h1 className="text-md sm:text-xl md:text-2xl font-bold dark:text-white">
                            Cadre Logique
                        </h1>
                        <p className="ml-0 sm:ml-2 text-gray-500 dark:text-gray-400 text-sm sm:text-lg font-bold mt-2 sm:mt-4 sm:-mb-4">
                            Vue d'ensemble des programmes, actions et activités réalisés par votre commune
                        </p>
                    </div>
                    <Button
                        onClick={() => setIsStatsModalOpen(true)}
                        disabled={!selectedAnnee || paginatedData.length === 0}
                        className={`w-full sm:w-auto flex items-center justify-center gap-2 ${selectedAnnee && paginatedData.length > 0
                            ? 'bg-purple-600 hover:bg-purple-700'
                            : 'bg-purple-500 cursor-not-allowed'
                            } text-white px-4 py-2`}
                    >
                        <BarChart3 size={18} /> Statistiques
                    </Button>
                </div>

                {/* Filtres - Layout compact SANS commune (VERSION USER) */}
                <div className="bg-white dark:bg-slate-950 rounded-xl shadow border border-gray-200 dark:border-gray-800 p-4 sm:p-4 mb-4">
                    <h2 className="text-sm sm:text-lg font-semibold text-gray-800 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
                        <FileText size={18} className="text-primary-600 flex-shrink-0" />
                        <span className="leading-tight">Filtre par année – Exportation des données vers Excel</span>
                    </h2>

                    {/* Ligne unique: Année + Boutons */}
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 lg:gap-4">
                        {/* Filtre Année */}
                        <div className="relative flex-shrink-0 w-full lg:w-auto">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-600 pointer-events-none z-10" size={18} />
                            <input
                                type="number"
                                placeholder="Ex: 2025"
                                value={selectedAnnee}
                                onChange={(e) => {
                                    setSelectedAnnee(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full lg:w-[140px] font-bold pl-10 pr-4 py-2.5 border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                                dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm"
                            />
                        </div>

                        {/* Boutons - groupés ensemble */}
                        <div className="flex flex-col sm:flex-row gap-3 lg:gap-3 flex-shrink-0 w-full lg:w-auto lg:ml-auto">
                            {/* Bouton Réinitialiser */}
                            <Button
                                onClick={resetFilters}
                                className="w-full sm:w-auto lg:w-[190px] flex items-center justify-center gap-2 border border-gray-300 bg-slate-100 text-black dark:bg-slate-900 
                                dark:border-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-slate-800 transition-all py-2.5 px-4"
                            >
                                <RefreshCw size={16} />
                                <span className="font-bold">Réinitialiser</span>
                            </Button>

                            {/* Bouton Export Excel */}
                            <Button
                                onClick={handleExport}
                                disabled={!selectedAnnee || isExporting}
                                className={`w-full sm:w-auto lg:w-[220px] flex items-center justify-center gap-2 py-2.5 px-4 transition-all ${selectedAnnee && !isExporting
                                    ? 'bg-green-600 hover:bg-green-700 hover:scale-[1.02]'
                                    : 'bg-green-600 cursor-not-allowed opacity-60'
                                    } text-white`}
                            >
                                <Download size={18} />
                                <span className="font-medium">{isExporting ? 'Export...' : 'Exporter vers Excel'}</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Affichage de l'année sélectionnée */}
                {selectedAnnee && paginatedData.length > 0 && (
                    <div className="relative overflow-hidden bg-gradient-to-r from-blue-500 via-blue-500 to-blue-200 dark:from-blue-700 dark:via-blue-800 dark:to-blue-700 rounded-xl p-3 mb-4 shadow-lg animate-slide-in">
                        {/* Effet de brillance */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>

                        <div className="relative flex items-center gap-4">
                            <div className="flex-shrink-0 bg-white/20 backdrop-blur-sm p-3 rounded-lg">
                                <Calendar className="text-white" size={24} strokeWidth={2.5} />
                            </div>
                            <div className="flex-1">
                                <p className="text-white/90 text-sm font-bold mb-1">Données affichées pour :</p>
                                <p className="text-white font-bold text-xl">
                                    Année {selectedAnnee}
                                    <span className="ml-3 text-sm font-normal bg-white/20 px-3 py-1 rounded-full">
                                        {totalItems} entrée{totalItems > 1 ? 's' : ''}
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Table */}
                {isLoading ? (
                    <div className="flex flex-col justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                        <p className="text-gray-600 dark:text-gray-400">Chargement des données...</p>
                    </div>
                ) : paginatedData.length === 0 ? (
                    <EmptyReportState selectedAnnee={selectedAnnee} />
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 -mx-4 sm:mx-0">
                            <table className="min-w-full border-collapse text-sm sm:text-base">
                                <thead className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                                    <tr>
                                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500 whitespace-nowrap">
                                            Programme
                                        </th>
                                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500 whitespace-nowrap">
                                            Objectif Global
                                        </th>
                                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500 whitespace-nowrap">
                                            Indicateur d'Impact
                                        </th>
                                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500 whitespace-nowrap">
                                            Actions
                                        </th>
                                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500 whitespace-nowrap">
                                            Objectifs Spécifiques
                                        </th>
                                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500 whitespace-nowrap">
                                            Indicateur d'Effet
                                        </th>
                                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500 whitespace-nowrap">
                                            Activités
                                        </th>
                                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500 whitespace-nowrap">
                                            Résultats Attendus
                                        </th>
                                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-left text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                                            Indicateur de Résultats
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-slate-950">
                                    {paginatedData.map((item, index) => (
                                        <tr
                                            key={`${item.programmeId}-${item.actionId}-${item.activiteId}-${index}`}
                                            className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors"
                                        >
                                            {shouldRenderCell(index, merges.programme) && (
                                                <td
                                                    rowSpan={getRowSpan(index, merges.programme)}
                                                    className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell bg-blue-50 dark:bg-blue-900/20 font-semibold"
                                                >
                                                    {item.typeProgramme.replace(/_/g, ' ')}
                                                </td>
                                            )}

                                            {shouldRenderCell(index, merges.programme) && (
                                                <td
                                                    rowSpan={getRowSpan(index, merges.programme)}
                                                    className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                                                >
                                                    {item.objectifGlobal || '-'}
                                                </td>
                                            )}

                                            {shouldRenderCell(index, merges.programme) && (
                                                <td
                                                    rowSpan={getRowSpan(index, merges.programme)}
                                                    className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                                                >
                                                    {item.indicateurImpact || '-'}
                                                </td>
                                            )}

                                            {shouldRenderCell(index, merges.action) && (
                                                <td
                                                    rowSpan={getRowSpan(index, merges.action)}
                                                    className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell bg-green-50 dark:bg-green-900/20 font-medium"
                                                >
                                                    {item.nomAction || '-'}
                                                </td>
                                            )}

                                            {shouldRenderCell(index, merges.action) && (
                                                <td
                                                    rowSpan={getRowSpan(index, merges.action)}
                                                    className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                                                >
                                                    {item.objectifSpecifique || '-'}
                                                </td>
                                            )}

                                            {shouldRenderCell(index, merges.action) && (
                                                <td
                                                    rowSpan={getRowSpan(index, merges.action)}
                                                    className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                                                >
                                                    {item.indicateurEffet || '-'}
                                                </td>
                                            )}

                                            <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 bg-yellow-50 dark:bg-yellow-900/20">
                                                {item.nomActivite || '-'}
                                            </td>

                                            <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800">
                                                {item.resultatsAttendus || '-'}
                                            </td>

                                            <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                {item.indicateurResultats || '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 1 && (
                            <div className="mt-4">
                                <Pagination
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    onPageChange={handlePageChange}
                                    itemsPerPage={itemsPerPage}
                                    totalItems={totalItems}
                                />
                            </div>
                        )}
                    </>
                )}

                {/* Modal Statistiques avec animation améliorée - VERSION USER */}
                {isStatsModalOpen && rapportsData?.statistiques && (
                    <Modal
                        isOpen={isStatsModalOpen}
                        onClose={() => setIsStatsModalOpen(false)}
                        title={`Statistiques - Année ${selectedAnnee}`}
                    >
                        <div className="space-y-4">
                            {/* Carte Total avec animation - Responsive */}
                            <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 p-4 sm:p-6 rounded-2xl shadow-xl">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
                                <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                                <div className="relative flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4 sm:gap-8">
                                    {/* Nombre à gauche (ou en haut sur mobile) */}
                                    <div className="flex items-center gap-4 sm:gap-6">
                                        <div className="p-3 sm:p-4 bg-white/20 backdrop-blur-sm rounded-2xl">
                                            <FileText className="text-white" size={32} strokeWidth={2} />
                                        </div>
                                        <div>
                                            <p className="text-5xl sm:text-7xl font-black text-white leading-none mb-1">
                                                {rapportsData.statistiques.total}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Texte à droite (ou en bas sur mobile) */}
                                    <div className="text-center sm:text-right">
                                        <h3 className="text-xl sm:text-2xl font-bold text-white mb-1 sm:mb-2">
                                            Total des Entrées
                                        </h3>
                                        <p className="text-blue-100 text-sm sm:text-base font-medium">
                                            Programmes, actions et activités enregistrés
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Répartition par Type de Programme */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                                        <BarChart3 className="text-purple-600 dark:text-purple-400" size={24} />
                                    </div>
                                    Répartition par Type de Programme
                                </h3>
                                <div className="space-y-2.5">
                                    {Object.entries(rapportsData.statistiques.parTypeProgramme)
                                        .sort(([, a], [, b]) => b - a)
                                        .map(([type, count], index) => {
                                            const colors = [
                                                'from-blue-500 to-blue-600',
                                                'from-purple-500 to-purple-600',
                                                'from-pink-500 to-pink-600',
                                                'from-green-500 to-green-600',
                                                'from-orange-500 to-orange-600'
                                            ];
                                            const color = colors[index % colors.length];

                                            return (
                                                <div
                                                    key={type}
                                                    className="group relative overflow-hidden bg-white dark:bg-slate-800 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700"
                                                    style={{ animationDelay: `${index * 100}ms` }}
                                                >
                                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 sm:p-4 gap-3 sm:gap-0">
                                                        <div className="flex items-center gap-3 sm:gap-4 flex-1 w-full sm:w-auto">
                                                            <div className={`p-2 sm:p-3 bg-gradient-to-br ${color} rounded-lg shadow-md flex-shrink-0`}>
                                                                <Target className="text-white" size={18} />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <span className="font-semibold text-gray-900 dark:text-white text-base sm:text-lg block truncate">
                                                                    {type.replace(/_/g, ' ')}
                                                                </span>
                                                                <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                                                                    {((count / rapportsData.statistiques.total) * 100).toFixed(1)}% du total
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
                                                            style={{ width: `${(count / rapportsData.statistiques.total) * 100}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                </div>
                            </div>

                            {/* Information Année - VERSION USER (une seule carte) */}
                            <div className="mt-3 sm:mt-4">
                                <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 p-3 sm:p-4 rounded-xl border-2 border-orange-200 dark:border-orange-800">
                                    <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                                        <Calendar className="text-orange-600 dark:text-orange-400" size={20} />
                                        <h4 className="font-bold text-orange-900 dark:text-orange-300 text-sm sm:text-base">Année consultée</h4>
                                    </div>
                                    <p className="text-xl sm:text-2xl font-bold text-orange-800 dark:text-orange-200">
                                        {selectedAnnee}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Modal>
                )}
            </div>

            {/* Toast d'erreur animé */}
            {errorMessage && (
                <AnimatedErrorToast
                    message={errorMessage}
                    onClose={() => setErrorMessage(null)}
                />
            )}
        </>
    );
};

export default UserRapports;