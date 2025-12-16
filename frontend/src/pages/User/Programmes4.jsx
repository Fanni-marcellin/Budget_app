import React, { useState, useContext, useEffect, useMemo, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom'; // ✅ AJOUTEZ useNavigate
import axios from 'axios';
import { Plus, Edit, Trash2, Eye, Calendar, FileText } from 'lucide-react';
import Button from '../../components/UI/Button';
import Modal from '../../components/UI/Modal';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { toast } from 'react-toastify';
// Ajoutez cette importation
import { io } from 'socket.io-client';

// Composant pour les résultats de recherche animés
const SearchResultsHeader = ({ totalItems, searchTerm, filterStatus }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(false);
        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, [totalItems, searchTerm, filterStatus]);

    if (!searchTerm && filterStatus === 'TOUS') return null;

    return (
        <div className={`mb-4 transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
            }`}>
            <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-2xl rounded-l-2xl">
                <p className="text-blue-700 dark:text-blue-300 font-medium">
                    {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
                    {searchTerm && ` pour "${searchTerm}"`}
                    {filterStatus !== 'TOUS' && ` avec le statut "${filterStatus}"`}
                </p>
            </div>
        </div>
    );
};

// Composant pour l'état vide avec animation
const EmptyState = ({ searchTerm, filterStatus }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <tr>
            <td colSpan="8" className="px-6 py-16">
                <div className={`flex flex-col items-center justify-center transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                    }`}>
                    <div className="relative">
                        <FileText
                            className={`h-24 w-24 text-gray-300 dark:text-gray-600 transform transition-all duration-500 ${isVisible ? 'scale-100 rotate-0' : 'scale-50 rotate-45'
                                }`}
                            style={{ transitionDelay: '900ms' }}
                        />
                        <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-500 ${isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                            }`} style={{ transitionDelay: '1000ms' }}>
                            <div className="h-32 w-32 rounded-full bg-gray-100 dark:bg-gray-800 -z-10" />
                        </div>
                    </div>

                    <h3 className={`mt-6 text-xl font-semibold text-gray-700 dark:text-gray-300 transform transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                        }`} style={{ transitionDelay: '1000ms' }}>
                        {searchTerm || filterStatus !== 'TOUS'
                            ? 'Aucun résultat trouvé'
                            : 'Aucun programme disponible'}
                    </h3>

                    <p className={`mt-2 text-gray-500 dark:text-gray-400 text-center max-w-md transform transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                        }`} style={{ transitionDelay: '1400ms' }}>
                        {searchTerm || filterStatus !== 'TOUS'
                            ? 'Essayez de modifier vos critères de recherche ou de filtrage.'
                            : 'Commencez par créer votre premier programme en cliquant sur le bouton "Nouveau Programme".'}
                    </p>
                </div>
            </td>
        </tr>
    );
};

const UserProgrammes = () => {
    const { user } = useContext(AuthContext);
    const { getAccentStyles } = useContext(ThemeContext);
    const queryClient = useQueryClient();
    //const [searchParams] = useSearchParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentProgramme, setCurrentProgramme] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('TOUS');
    const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
    const [currentPage, setCurrentPage] = useState(1);
    const [highlightedId, setHighlightedId] = useState(null);
    const [isViewMode, setIsViewMode] = useState(false);
    // ✅ AJOUTER CETTE LIGNE
    const socketRef = useRef(null);
    const itemsPerPage = 4;



    useEffect(() => {
        // Fonction pour obtenir l'URL du socket
        const getSocketUrl = () => {
            if (import.meta.env.PROD) {
                return window.location.origin;
            }
            return import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227';
        };

        // ✅ Créer le socket et le stocker dans la ref
        socketRef.current = io(getSocketUrl(), {
            auth: { token: localStorage.getItem('token') },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        const socket = socketRef.current; // Alias pour faciliter l'écriture

        socket.on('connect_error', (error) => {
            console.error('❌ Socket.IO erreur:', error.message);
        });

        socket.on('connect', () => {
            console.log('✅ Socket.IO connecté');
        });

        // Pour USER : rejoindre la room et écouter les événements
        if (user?.role === 'USER' && user?.communeId) {
            socket.emit('join_room', {
                userId: user.id,
                role: user.role,
                communeId: user.communeId
            });

            socket.on('programme_approuve', (data) => {
                queryClient.invalidateQueries(['user-programmes']);
                toast.success(
                    `Programme ${data.typeProgramme || 'inconnu'} (${data.annee || 'année non définie'}) approuvé${data.commentaire ? ' avec commentaire' : ''}`,
                    { autoClose: 5000 }
                );
            });

            socket.on('programme_rejete', (data) => {
                queryClient.invalidateQueries(['user-programmes']);
                toast.error(
                    `Programme ${data.typeProgramme || 'inconnu'} (${data.annee || 'année non définie'}) rejeté : ${data.commentaire || 'aucun commentaire'}`,
                    { autoClose: 7000 }
                );
            });
        }

        // ✅ Cleanup : déconnecter proprement
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [user, queryClient]); // ✅ Dépendances nécessaires


    const typeProgrammes = [
        { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Liste des programmes d\'administration et coordination' },
        { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement socio-économique et culturel', subtitle: 'Liste des programmes de développement socio-économique et culturel' },
        { value: 'SANTE', label: 'Santé', subtitle: 'Liste des programmes de santé' }
    ];

    // ==================== GESTION DE LA NAVIGATION DEPUIS NOTIFICATION ====================
    useEffect(() => {
        const highlightParam = searchParams.get('highlight');
        if (highlightParam) {
            setHighlightedId(highlightParam);
            setTimeout(() => setHighlightedId(null), 3000);
            setTimeout(() => {
                const element = document.getElementById(`programme-${highlightParam}`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 100);
        }
    }, [searchParams]);

    const { data: programmes, isLoading: dataLoading } = useQuery({
        queryKey: ['user-programmes', user?.communeId],
        queryFn: async () => {
            const response = await axios.get('/api/programmes', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                params: { communeId: user.communeId }
            });
            return response.data;
        },
        enabled: !!user
    });

    const createMutation = useMutation({
        mutationFn: (newProgramme) =>
            axios.post('/api/programmes', newProgramme, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            }),
        onSuccess: (response) => {
            queryClient.invalidateQueries(['user-programmes']);
            setIsModalOpen(false);
            // ✅ UN SEUL toast, message clair
            toast.success('Programme créé avec succès', { autoClose: 3000 });

            // NOUVEAU : Basculer automatiquement vers l'onglet du programme créé
            const createdProgramme = response.data;
            setActiveTab(createdProgramme.typeProgramme);
            setCurrentPage(1);
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Erreur lors de la création');
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) =>
            axios.put(`/api/programmes/${id}`, data, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            }),
        onSuccess: () => {
            queryClient.invalidateQueries(['user-programmes']);
            toast.success('Programme mis à jour avec succès');
            setIsModalOpen(false);
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) =>
            axios.delete(`/api/programmes/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            }),
        onSuccess: () => {
            queryClient.invalidateQueries(['user-programmes']);
            toast.success('Programme supprimé avec succès');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
        }
    });

    const handleCreate = () => {
        setCurrentProgramme({
            typeProgramme: activeTab,
            objectifGlobal: '',
            sourceVerification: '',
            indicateur: '',
            hypothese: '',
            annee: new Date().getFullYear(),
            communeId: user.communeId
        });
        setIsViewMode(false);
        setIsModalOpen(true);
    };

    const handleEdit = (programme) => {
        if (programme.statut === 'APPROUVE') {
            toast.warning('Un programme approuvé ne peut pas être modifié');
            return;
        }
        setCurrentProgramme(programme);
        setIsViewMode(false);
        setIsModalOpen(true);
    };

    const handleView = (programme) => {
        setCurrentProgramme(programme);
        setIsViewMode(true);
        setIsModalOpen(true);
    };

    const handleDelete = (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce programme ?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        data.annee = parseInt(data.annee);
        data.communeId = user.communeId;

        if (currentProgramme.id) {
            updateMutation.mutate({ id: currentProgramme.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const { paginatedData, totalPages, totalItems } = useMemo(() => {
        if (!programmes) return { paginatedData: [], totalPages: 0, totalItems: 0 };

        const filtered = programmes.filter(programme => {
            const matchesTab = programme.typeProgramme === activeTab;
            const matchesSearch = programme.annee.toString().includes(searchTerm) ||
                programme.objectifGlobal?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                programme.indicateur?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = filterStatus === 'TOUS' || programme.statut === filterStatus;

            return matchesTab && matchesSearch && matchesStatus;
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
    }, [programmes, activeTab, searchTerm, filterStatus, currentPage, itemsPerPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const currentTypeLabel = typeProgrammes.find(t => t.value === activeTab);

    return (
        <>
            <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>

            {/*<div className="p-4 sm:p-7">*/}
            <div className="p-4 sm:p-6 lg:p-8 max-w-[1920px] mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-2 gap-4">
                    <h1 className="text-xl sm:text-2xl font-bold dark:text-white">Programmes</h1>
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
                                    <div
                                        className="absolute bottom-1 left-5 right-5 h-1 rounded-t-full transition-all"
                                        style={getAccentStyles('background')}
                                    />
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
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="Rechercher par année, objectif, indicateur..."
                                className="w-full sm:w-[310px] p-3 pl-4 border border-gray-400 rounded-lg dark:bg-slate-950 dark:border-gray-600 dark:text-white focus:ring-1 focus:ring-primary-500 transition-all text-sm"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>
                        <div className="flex items-center gap-10">
                            <div className="px-18">
                                <select
                                    value={filterStatus}
                                    onChange={(e) => {
                                        setFilterStatus(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="p-3 border rounded-lg dark:bg-slate-900 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-48 text-sm"
                                >
                                    <option value="TOUS">Tous les statuts</option>
                                    <option value="EN_ATTENTE">En attente</option>
                                    <option value="APPROUVE">Approuvé</option>
                                    <option value="REJETE">Rejeté</option>
                                </select>
                            </div>

                            <Button
                                onClick={handleCreate}
                                className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg"
                            >
                                <Plus size={18} /> Nouveau Programme
                            </Button>
                        </div>
                    </div>
                </div>

                <SearchResultsHeader
                    totalItems={totalItems}
                    searchTerm={searchTerm}
                    filterStatus={filterStatus}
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
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Objectif Global</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Indicateur</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Hypothèse</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Source Vérif.</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Statut</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Commentaire</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap sticky right-0 bg-gray-100 dark:bg-slate-800">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                                    {paginatedData.length === 0 ? (
                                        <EmptyState searchTerm={searchTerm} filterStatus={filterStatus} />
                                    ) : (
                                        paginatedData.map((programme) => (
                                            <tr>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={16} className="text-green-500" />
                                                        <span className="text-sm font-medium">{programme.annee}</span>
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="max-w-[200px]">
                                                        <div className="truncate" title={programme.objectifGlobal}>
                                                            {programme.objectifGlobal || '-'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="max-w-[150px] truncate" title={programme.indicateur}>
                                                        {programme.indicateur || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="max-w-[150px] truncate" title={programme.hypothese}>
                                                        {programme.hypothese || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="max-w-[150px] truncate" title={programme.sourceVerification}>
                                                        {programme.sourceVerification || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3">
                                                    <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${programme.statut === 'APPROUVE' ? 'bg-green-100 text-green-800' :
                                                        programme.statut === 'REJETE' ? 'bg-red-100 text-red-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {programme.statut}
                                                    </span>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3">
                                                    <div className="max-w-[150px]">
                                                        {programme.commentaireAdmin ? (
                                                            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate block" title={programme.commentaireAdmin}>
                                                                {programme.commentaireAdmin.length > 30
                                                                    ? programme.commentaireAdmin.substring(0, 30) + '...'
                                                                    : programme.commentaireAdmin}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400">-</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 whitespace-nowrap sticky right-0 bg-white dark:bg-slate-950">
                                                    <div className="flex space-x-1 sm:space-x-2">
                                                        <button
                                                            onClick={() => handleView(programme)}
                                                            className="p-1.5 sm:p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                                            title="Voir"
                                                        >
                                                            <Eye className="w-4 h-4 sm:w-[22px] sm:h-[22px]" />
                                                        </button>
                                                        {programme.statut !== 'APPROUVE' && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleEdit(programme)}
                                                                    className="p-1.5 sm:p-2 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                                                    title="Modifier"
                                                                >
                                                                    <Edit className="w-4 h-4 sm:w-[22px] sm:h-[22px]" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(programme.id)}
                                                                    className="p-1.5 sm:p-2 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                                                    title="Supprimer"
                                                                >
                                                                    <Trash2 className="w-4 h-4 sm:w-[22px] sm:h-[22px]" />
                                                                </button>
                                                            </>
                                                        )}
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

                <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
                    {isViewMode ? (
                        <div>
                            <h2 className="text-xl font-bold mb-4 dark:text-white">Détails du Programme</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type de Programme</label>
                                    <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                        {typeProgrammes.find(t => t.value === currentProgramme.typeProgramme)?.label}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Année</label>
                                    <p className="mt-1 text-sm text-gray-900 dark:text-white">{currentProgramme.annee}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Objectif Global</label>
                                    <p className="mt-1 text-sm text-gray-900 dark:text-white">{currentProgramme.objectifGlobal || 'Non défini'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Indicateur</label>
                                    <p className="mt-1 text-sm text-gray-900 dark:text-white">{currentProgramme.indicateur || 'Non défini'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Hypothèse</label>
                                    <p className="mt-1 text-sm text-gray-900 dark:text-white">{currentProgramme.hypothese || 'Non définie'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Source de Vérification</label>
                                    <p className="mt-1 text-sm text-gray-900 dark:text-white">{currentProgramme.sourceVerification || 'Non définie'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Statut</label>
                                    <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm ${currentProgramme.statut === 'APPROUVE' ? 'bg-green-100 text-green-800' :
                                        currentProgramme.statut === 'REJETE' ? 'bg-red-100 text-red-800' :
                                            'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {currentProgramme.statut}
                                    </span>
                                </div>
                                {currentProgramme.commentaireAdmin && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Commentaire de l'Admin</label>
                                        <div className={`mt-1 p-3 rounded-lg border-l-4 ${currentProgramme.statut === 'APPROUVE'
                                            ? 'bg-green-50 border-green-400 dark:bg-green-900/20'
                                            : 'bg-red-50 border-red-400 dark:bg-red-900/20'
                                            }`}>
                                            <p className="text-sm text-gray-900 dark:text-white">{currentProgramme.commentaireAdmin}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="pt-4 flex gap-2">
                                    {currentProgramme.statut !== 'APPROUVE' && (
                                        <Button onClick={() => setIsViewMode(false)} className="bg-blue-500 hover:bg-blue-600 text-white">
                                            Modifier
                                        </Button>
                                    )}
                                    <Button onClick={() => setIsModalOpen(false)} className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300">
                                        Fermer
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <h2 className="text-xl font-bold mb-4 dark:text-white">
                                {currentProgramme?.id ? 'Modifier le Programme' : 'Créer un Nouveau Programme'}
                            </h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1 dark:text-gray-300">Type de Programme</label>
                                    <select
                                        name="typeProgramme"
                                        defaultValue={currentProgramme?.typeProgramme}
                                        className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                                        required
                                    >
                                        <option value="ADMINISTRATION_COORDINATION">Administration et Coordination</option>
                                        <option value="DEVELOPPEMENT_ECONOMIE_SOCIAL">Développement Économique et Social</option>
                                        <option value="SANTE">Santé</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 dark:text-gray-300">Année</label>
                                    <input
                                        type="number"
                                        name="annee"
                                        defaultValue={currentProgramme?.annee || new Date().getFullYear()}
                                        className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 dark:text-gray-300">Objectif Global</label>
                                    <textarea
                                        name="objectifGlobal"
                                        defaultValue={currentProgramme?.objectifGlobal}
                                        className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                                        rows="3"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 dark:text-gray-300">Indicateur</label>
                                    <input
                                        type="text"
                                        name="indicateur"
                                        defaultValue={currentProgramme?.indicateur}
                                        className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 dark:text-gray-300">Hypothèse</label>
                                    <input
                                        type="text"
                                        name="hypothese"
                                        defaultValue={currentProgramme?.hypothese}
                                        className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 dark:text-gray-300">Source de Vérification</label>
                                    <input
                                        type="text"
                                        name="sourceVerification"
                                        defaultValue={currentProgramme?.sourceVerification}
                                        className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
                                    />
                                </div>
                                <div className="flex justify-end gap-2 pt-4">
                                    <Button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300"
                                    >
                                        Annuler
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="bg-primary-600 hover:bg-primary-700 text-white"
                                    >
                                        {currentProgramme?.id ? 'Mettre à jour' : 'Créer'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}
                </Modal>
            </div>
        </>
    );
};
export default UserProgrammes;