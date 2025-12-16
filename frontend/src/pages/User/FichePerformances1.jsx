
import React, { useState, useContext, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Plus, Edit, Search, Trash2, Eye, Calendar, Sheet, TrendingUp, Target, X, Activity, RefreshCw } from 'lucide-react';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { toast } from 'react-toastify';


const SearchResultsHeader = ({ totalItems, searchTerm, hasFilters }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(false);
        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, [totalItems, searchTerm, hasFilters]);

    if (!searchTerm && !hasFilters) return null;

    return (
        <div className={`mb-4 transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
            <div className="bg-gradient-to-r from-blue-300 to-blue-10 dark:from-blue-950 border-l-[5px] rounded-l-lg border-blue-500 p-4 rounded-r-lg">
                <p className="text-gray-600 dark:text-white font-semibold text-base">
                    {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
                    {searchTerm && ` pour "${searchTerm}"`}
                </p>
            </div>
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


// ========== Modal de suppression animée ==========
const DeleteModal = ({
    isOpen,
    onClose,
    onConfirm,
    loading = false,
    success = false,
    title = "Voulez-vous vraiment supprimer cet fiche de performance ?"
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
                            <Sheet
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
                        {searchTerm || hasFilters ? 'Aucun résultat trouvé' : 'Aucune fiche de performance disponible'}
                    </h3>

                    {/* Description */}
                    <p className={`text-gray-600 dark:text-gray-400 text-center max-w-2xl text-lg leading-relaxed mb-6 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                        }`} style={{ transitionDelay: '400ms' }}>
                        {searchTerm || hasFilters
                            ? 'Essayez de modifier vos critères de recherche ou de filtrage.'
                            : 'Commencez par créer votre première fiche de performance en cliquant sur le bouton "Nouvelle Fiche de performance".'}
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
                                    <Sheet className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                </div>
                                <h4 className="font-semibold text-gray-900 dark:text-white">Créez une fiche de performance</h4>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Ajoutez une nouvelle fiche de performance via le bouton ci-dessus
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


const UserFichePerformances = () => {
    const { user } = useContext(AuthContext);
    const { getAccentStyles } = useContext(ThemeContext);
    const queryClient = useQueryClient();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentFiche, setCurrentFiche] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    //const [filterYear, setFilterYear] = useState('TOUS');
    const [selectedAnnee, setSelectedAnnee] = useState(''); // ✅ AJOUTEZ CETTE LIGNE
    const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
    const [currentPage, setCurrentPage] = useState(1);
    const [isViewMode, setIsViewMode] = useState(false);
    const itemsPerPage = 3;

    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [ficheToDelete, setFicheToDelete] = useState(null);
    const [isModalLoading, setIsModalLoading] = useState(false);  // ✅ Nouveau nom
    const [showSuccess, setShowSuccess] = useState(false);
    //const [isLoading, setIsLoading] = useState(false);
    const [selectedFiche, setSelectedFiche] = useState(null);

    const typeProgrammes = [
        { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Listes des fiches de performance d\'Administration et Coordination' },
        { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement socio-économique et culturel', subtitle: 'Listes des fiches de performance de développement socio-économique et culturel' },
        { value: 'SANTE', label: 'Santé', subtitle: 'Listes des fiches de performance de Santé' }
    ];

    // ✅ Récupérer UNIQUEMENT les programmes APPROUVÉS de l'utilisateur
    const { data: programmes } = useQuery({
        queryKey: ['user-programmes-approuves', user?.communeId],
        queryFn: async () => {
            const response = await axios.get('/api/programmes', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                params: {
                    communeId: user.communeId,
                    statut: 'APPROUVE' // ✅ Filtre CRITIQUE
                }
            });
            return response.data;
        },
        enabled: !!user
    });

    // Récupérer les fiches de performance
    const { data: fiches, isLoading: dataLoading } = useQuery({
        queryKey: ['user-fiches-performance', user?.communeId],
        queryFn: async () => {
            const response = await axios.get('/api/fiches-performance', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            return response.data;
        },
        enabled: !!user,
        refetchInterval: 5000,
        refetchOnWindowFocus: true
    });


    const createMutation = useMutation({
        mutationFn: (newFiche) => {
            setIsModalLoading(true);
            return axios.post('/api/fiches-performance', newFiche, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
        },
        onSuccess: (response) => {
            setTimeout(() => {
                setIsModalLoading(false);
                setShowSuccess(true);
                setTimeout(() => {
                    setShowSuccess(false);
                    setIsModalOpen(false);
                    setCurrentFiche(null);  // ✅ AJOUTÉ
                    queryClient.invalidateQueries(['user-fiches-performance']);
                    toast.success('Fiche de performance créée avec succès');
                    const createdFiche = response.data;
                    setActiveTab(createdFiche.programme.typeProgramme);
                    setCurrentPage(1);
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
            return axios.put(`/api/fiches-performance/${id}`, data, {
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
                    setCurrentFiche(null);  // ✅ AJOUTÉ
                    queryClient.invalidateQueries(['user-fiches-performance']);
                    toast.success('Fiche mise à jour avec succès');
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

    const deleteMutation = useMutation({
        mutationFn: (id) => {
            setIsModalLoading(true);
            return axios.delete(`/api/fiches-performance/${id}`, {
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
                    setFicheToDelete(null);  // ✅ AJOUTÉ
                    queryClient.invalidateQueries(['user-fiches-performance']);
                    toast.success('Fiche supprimée avec succès');
                }, 2000);
            }, 1500);
        },
        onError: (error) => {
            setTimeout(() => {
                setIsModalLoading(false);
                setShowSuccess(false);  // ✅ AJOUTÉ
                setFicheToDelete(null);  // ✅ AJOUTÉ
                toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
            }, 1000);
        }
    });

    const handleEdit = (fiche) => {
        setCurrentFiche(fiche);
        setIsViewMode(false);
        setIsModalOpen(true);
    };

    const handleViewDetails = (fiche) => {
        setSelectedFiche(fiche);
        setIsDetailModalOpen(true);
    };

    const handleDelete = (fiche) => {
        setFicheToDelete(fiche);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (ficheToDelete?.id) {
            deleteMutation.mutate(ficheToDelete.id);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            programmeId: formData.get('programmeId'),
            unite: formData.get('unite'),
            cible: parseFloat(formData.get('cible')),
            realisation: parseFloat(formData.get('realisation'))
        };

        if (currentFiche.id) {
            updateMutation.mutate({ id: currentFiche.id, data });
        } else {
            createMutation.mutate(data);
        }
    };


    const resetFilters = () => {
        setSearchTerm('');
        setSelectedAnnee('');  // ✅ Réinitialiser l'année
        setCurrentPage(1);
    };

    // Filtrer les programmes disponibles selon l'onglet actif
    const availableProgrammes = useMemo(() => {
        return programmes?.filter(p => p.typeProgramme === activeTab) || [];
    }, [programmes, activeTab]);



    const { paginatedData, totalPages, totalItems } = useMemo(() => {
        if (!fiches) return { paginatedData: [], totalPages: 0, totalItems: 0 };

        const filtered = fiches.filter(fiche => {
            const matchesTab = fiche.programme.typeProgramme === activeTab;
            const matchesSearch = fiche.programme.objectifGlobal?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                fiche.programme.indicateur?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesAnnee = !selectedAnnee || fiche.programme.annee === parseInt(selectedAnnee);

            return matchesTab && matchesSearch && matchesAnnee;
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
    }, [fiches, activeTab, searchTerm, selectedAnnee, currentPage, itemsPerPage]);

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
                    {programmes && programmes.filter(p => p.typeProgramme === activeTab).length === 0 && (
                        <div className="mt-2 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-3 rounded-r-lg">
                            <p className="text-sm text-yellow-800 dark:text-yellow-300">
                                ⚠️ Aucun programme approuvé disponible pour ce type. Veuillez d'abord créer et faire approuver un programme dans la section "Programmes".
                            </p>
                        </div>
                    )}
                </div>

                <div className="mb-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="Rechercher par objectif, indicateur..."
                                className="w-full sm:w-[322px] p-3 pl-10 border border-gray-500 rounded 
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
                            className="-mr-1 h-[43px] p-3 border border-b-2 border-gray-400 bg-white rounded dark:bg-slate-900 dark:border-gray-600 
              dark:text-white focus:ring-1 focus:ring-primary-500 
              transition-all md:w-40 text-sm"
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

                <SearchResultsHeader totalItems={totalItems} searchTerm={searchTerm} hasFilters={selectedAnnee !== ''} />

                {dataLoading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-2xl shadow-sm">
                            <table className="min-w-full">
                                <thead className="bg-gray-100 dark:bg-slate-800">
                                    <tr className="border-b dark:border-gray-800">
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Année</th>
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
                                        <EmptyState searchTerm={searchTerm} hasFilters={selectedAnnee} />
                                    ) : (
                                        paginatedData.map((fiche) => (
                                            <tr key={fiche.id}>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={16} className="text-green-500" />
                                                        <span className="text-sm font-medium">{fiche.programme.annee}</span>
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
                                                    <div className="flex space-x-1 sm:space-x-2">
                                                        <button onClick={() => handleViewDetails(fiche)} className="p-1.5 sm:p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white" title="Voir">
                                                            <Eye className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                                        </button>
                                                        <button onClick={() => handleEdit(fiche)} className="p-1.5 sm:p-2 rounded-full bg-green-500 hover:bg-green-600 text-white" title="Modifier">
                                                            <Edit className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                                        </button>
                                                        <button onClick={() => handleDelete(fiche)} className="p-1.5 sm:p-2 rounded-full bg-red-500 hover:bg-red-600 text-white" title="Supprimer">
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
                                onPageChange={setCurrentPage}
                                itemsPerPage={itemsPerPage}
                                totalItems={totalItems}
                            />
                        )}
                    </>
                )}

                {/* ========== MODAL MODIFICATION/CRÉATION AVEC ANIMATION ========== */}
                <Modal
                    isOpen={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false);
                        setCurrentFiche(null);
                        setShowSuccess(false);
                        setIsModalLoading(false);
                    }}
                    title={currentFiche?.id ? 'Modifier la Fiche de Performance' : 'Créer une Fiche de Performance'}
                    loading={isModalLoading}
                    success={showSuccess}
                >
                    {!isModalLoading && !showSuccess && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input type="hidden" name="programmeId" value={currentFiche?.programmeId || currentFiche?.programme?.id} />

                            <div>
                                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                    Unité
                                </label>
                                <select
                                    name="unite"
                                    defaultValue={currentFiche?.unite}
                                    className="w-full p-3 cursor-pointer border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    required
                                >
                                    <option value="">Sélectionnez une unité</option>
                                    <option value="NOMBRE">Nombre</option>
                                    <option value="POURCENTAGE">Pourcentage</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                    Cible
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    name="cible"
                                    defaultValue={currentFiche?.cible}
                                    placeholder="Ex: 100"
                                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                    Réalisation
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    name="realisation"
                                    defaultValue={currentFiche?.realisation}
                                    placeholder="Ex: 95"
                                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    required
                                />
                            </div>

                            <div className="flex justify-center gap-3 pt-4 border-t border-gray-200 dark:border-gray-600 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="bg-gray-600 text-white dark:bg-slate-800 w-[185px] h-[40px] font-bold hover:bg-gray-700 rounded transition"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 w-[185px] h-[40px] font-bold text-white rounded transition"
                                >
                                    {currentFiche?.id ? 'Mettre à jour' : 'Créer'}
                                </button>
                            </div>
                        </form>
                    )}
                </Modal>

                {/* ========== MODAL DE DÉTAILS (VIEW) ========== */}
                {isDetailModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div
                            className="absolute inset-0 bg-black opacity-50"
                            onClick={() => setIsDetailModalOpen(false)}
                        />

                        <div
                            className="relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-6 text-white flex justify-between items-center">
                                <h2 className="text-2xl font-bold">Détails de la Fiche de Performance</h2>
                                <button
                                    onClick={() => setIsDetailModalOpen(false)}
                                    className="text-white hover:bg-white/20 rounded-full p-2 transition"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="p-8">
                                {selectedFiche && (
                                    <div className="space-y-4">
                                        {/* Informations du Programme */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-lg">
                                                <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Année</h3>
                                                <p className="text-sm text-gray-900 dark:text-white">{selectedFiche.programme.annee}</p>
                                            </div>
                                            <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-lg">
                                                <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Type Programme</h3>
                                                <p className="text-sm text-gray-900 dark:text-white">
                                                    {typeProgrammes.find(t => t.value === selectedFiche.programme.typeProgramme)?.label}
                                                </p>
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

                                        {/* Unité */}
                                        <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-lg">
                                            <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Unité</h3>
                                            <span className={`inline-block px-3 py-1 rounded-full text-sm ${selectedFiche.unite === 'NOMBRE' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                                {selectedFiche.unite === 'NOMBRE' ? 'Nombre' : 'Pourcentage'}
                                            </span>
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
                                        <div className="flex justify-end">
                                            <button
                                                onClick={() => setIsDetailModalOpen(false)}
                                                className="px-8 py-2 bg-gray-600 hover:bg-gray-700 w-[165px] h-[40px] text-white rounded font-medium"
                                            >
                                                Fermer
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ========== MODAL DE SUPPRESSION ========== */}
                <DeleteModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => {
                        setIsDeleteModalOpen(false);
                        setFicheToDelete(null);
                    }}
                    onConfirm={handleConfirmDelete}
                    loading={isModalLoading}
                    success={showSuccess}
                    title={`Voulez-vous vraiment supprimer cette fiche de performance "${ficheToDelete?.programme?.objectifGlobal || 'cette fiche'}" ?`}
                />
            </div>
        </>
    );
};

export default UserFichePerformances;