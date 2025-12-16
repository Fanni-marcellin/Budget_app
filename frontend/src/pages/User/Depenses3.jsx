//pages/User/Depenses.jsx - Interface User Complète (CRUD) pour DÉPENSES
import React, { useState, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
    Plus,
    Edit,
    Trash2,
    Search,
    TrendingDown,
    Eye,
    X,
    Filter,
    AlertTriangle,
    Activity,
    FileText,
    DollarSign,
    Calendar
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const UserDepenses = () => {
    const { user } = useContext(AuthContext);
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [currentDepense, setCurrentDepense] = useState(null);
    const [selectedDepense, setSelectedDepense] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCompte, setSelectedCompte] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [selectedAnnee, setSelectedAnnee] = useState('');

    // Récupérer les dépenses de l'utilisateur
    const { data: depenses, isLoading } = useQuery({
        queryKey: ['user-depenses', user?.communeId],
        queryFn: async () => {
            const response = await axios.get('/api/depenses', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            return response.data;
        },
        enabled: !!user
    });

    // Récupérer les comptes de type DEPENSE de l'utilisateur
    const { data: comptes } = useQuery({
        queryKey: ['user-comptes-depenses', user?.communeId],
        queryFn: async () => {
            const response = await axios.get('/api/comptes?typeCompte=DEPENSE', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            return response.data;
        },
        enabled: !!user
    });

    // Récupérer les activités de l'utilisateur
    const { data: activites } = useQuery({
        queryKey: ['user-activites-for-depenses', user?.communeId],
        queryFn: async () => {
            const response = await axios.get('/api/activites', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            return response.data;
        },
        enabled: !!user
    });

    // Créer une dépense
    const createMutation = useMutation({
        mutationFn: (newDepense) =>
            axios.post('/api/depenses', newDepense, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            }),
        onSuccess: () => {
            queryClient.invalidateQueries(['user-depenses']);
            toast.success('Dépense créée avec succès');
            setIsModalOpen(false);
            setCurrentDepense(null);
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Erreur lors de la création');
        }
    });

    // Mettre à jour une dépense
    const updateMutation = useMutation({
        mutationFn: ({ id, data }) =>
            axios.put(`/api/depenses/${id}`, data, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            }),
        onSuccess: () => {
            queryClient.invalidateQueries(['user-depenses']);
            toast.success('Dépense mise à jour avec succès');
            setIsModalOpen(false);
            setCurrentDepense(null);
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
        }
    });

    // Supprimer une dépense
    const deleteMutation = useMutation({
        mutationFn: (id) =>
            axios.delete(`/api/depenses/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            }),
        onSuccess: () => {
            queryClient.invalidateQueries(['user-depenses']);
            toast.success('Dépense supprimée avec succès');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
        }
    });

    const handleCreate = () => {
        setCurrentDepense({
            numero: '',
            libelle: '',
            compteAdministratif: '',
            budgetPrevisionnel: '',
            typeSection: 'FONCTIONNEMENT',
            annee: new Date().getFullYear(),
            compteId: '',
            activiteId: ''
        });
        setIsModalOpen(true);
    };

    const handleEdit = (depense) => {
        setCurrentDepense({
            ...depense,
            compteId: depense.compteId,
            activiteId: depense.activiteId || ''
        });
        setIsModalOpen(true);
    };

    const handleViewDetails = (depense) => {
        setSelectedDepense(depense);
        setIsDetailModalOpen(true);
    };

    const handleDelete = (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette dépense ? Cette action est irréversible.')) {
            deleteMutation.mutate(id);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());

        // Validation côté client
        if (!data.numero || !data.libelle || !data.compteId) {
            toast.error('Les champs numéro, libellé et compte sont obligatoires');
            return;
        }

        // Validation du numéro (3 ou 4 chiffres)
        const numero = parseInt(data.numero);
        if (isNaN(numero) || numero < 100 || numero > 9999) {
            toast.error('Le numéro de dépense doit être 3 ou 4 chiffres (100-9999)');
            return;
        }

        // Validation des montants
        const compteAdmin = parseFloat(data.compteAdministratif);
        const budget = parseFloat(data.budgetPrevisionnel);

        if (isNaN(compteAdmin) || compteAdmin < 0) {
            toast.error('Le compte administratif doit être un nombre positif');
            return;
        }

        if (isNaN(budget) || budget < 0) {
            toast.error('Le budget prévisionnel doit être un nombre positif');
            return;
        }

        // Préparer les données
        const processedData = {
            ...data,
            numero: numero,
            compteAdministratif: compteAdmin,
            budgetPrevisionnel: budget,
            annee: parseInt(data.annee),
            activiteId: data.activiteId || null
        };

        if (currentDepense?.id) {
            updateMutation.mutate({ id: currentDepense.id, data: processedData });
        } else {
            createMutation.mutate(processedData);
        }
    };

    // Filtrer les dépenses
    const filteredDepenses = depenses?.filter(depense => {
        const matchesSearch =
            depense.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
            depense.numero.toString().includes(searchTerm);
        const matchesCompte = !selectedCompte || depense.compteId === selectedCompte;
        const matchesSection = !selectedSection || depense.typeSection === selectedSection;
        const matchesAnnee = !selectedAnnee || depense.annee.toString() === selectedAnnee;
        return matchesSearch && matchesCompte && matchesSection && matchesAnnee;
    }) || [];

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedCompte('');
        setSelectedSection('');
        setSelectedAnnee('');
    };

    // Statistiques rapides
    const stats = {
        total: depenses?.length || 0,
        fonctionnement: depenses?.filter(d => d.typeSection === 'FONCTIONNEMENT').length || 0,
        investissement: depenses?.filter(d => d.typeSection === 'INVESTISSEMENT').length || 0,
        totalCompteAdmin: depenses?.reduce((sum, d) => sum + d.compteAdministratif, 0) || 0,
        totalBudget: depenses?.reduce((sum, d) => sum + d.budgetPrevisionnel, 0) || 0,
        avecActivite: depenses?.filter(d => d.activiteId).length || 0
    };

    return (
        <div className="p-7 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mes Dépenses</h1>
                    <p className="text-gray-600 dark:text-gray-300 mt-1">
                        Gérez vos dépenses par compte et activité
                    </p>
                </div>
                <Button
                    onClick={handleCreate}
                    disabled={!comptes?.length}
                    className={`flex items-center gap-2 text-white ${comptes?.length
                        ? 'bg-primary-600 hover:bg-primary-700'
                        : 'bg-gray-400 cursor-not-allowed'
                        }`}
                    title={!comptes?.length ? 'Aucun compte de dépense disponible' : ''}
                >
                    <Plus size={18} /> Nouvelle Dépense
                </Button>
            </div>

            {/* Alert si pas de comptes */}
            {comptes?.length === 0 && (
                <Card className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="text-yellow-600 dark:text-yellow-400" size={20} />
                        <div>
                            <h3 className="font-medium text-yellow-800 dark:text-yellow-300">
                                Aucun compte de dépense disponible
                            </h3>
                            <p className="text-yellow-700 dark:text-yellow-400 text-sm mt-1">
                                Vous devez créer au moins un compte de type "DEPENSE" pour pouvoir ajouter des dépenses.
                            </p>
                        </div>
                    </div>
                </Card>
            )}

            {/* Information importante */}
            <Card className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-3">
                    <AlertTriangle className="text-blue-600 dark:text-blue-400 mt-1" size={20} />
                    <div>
                        <h3 className="font-medium text-blue-800 dark:text-blue-300">
                            Règles importantes pour les dépenses
                        </h3>
                        <div className="text-blue-700 dark:text-blue-400 text-sm mt-1 space-y-1">
                            <p>• Le numéro de dépense doit être 3 ou 4 chiffres et commencer par le numéro du compte parent</p>
                            <p>• Exemple: Compte 10 → Dépenses valides: 101, 1025, 1234, etc.</p>
                            <p>• Une dépense peut être liée à une activité (optionnel)</p>
                            <p>• Les montants doivent être positifs</p>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Statistiques rapides */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <Card className="p-6">
                    <div className="flex items-center">
                        <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900">
                            <TrendingDown className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center">
                        <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
                            <FileText className="h-6 w-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Fonctionnement</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.fonctionnement}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center">
                        <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
                            <FileText className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Investissement</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.investissement}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center">
                        <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900">
                            <Activity className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Avec Activité</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.avecActivite}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center">
                        <div className="p-3 rounded-full bg-red-100 dark:bg-red-900">
                            <DollarSign className="h-6 w-6 text-red-600 dark:text-red-400" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">C. Admin</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">
                                {new Intl.NumberFormat('fr-FR').format(stats.totalCompteAdmin)}
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center">
                        <div className="p-3 rounded-full bg-yellow-100 dark:bg-yellow-900">
                            <DollarSign className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Budget Prév.</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">
                                {new Intl.NumberFormat('fr-FR').format(stats.totalBudget)}
                            </p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Filtres */}
            <Card className="p-4">
                <div className="flex items-center gap-2 mb-4">
                    <Filter size={18} className="text-gray-500" />
                    <span className="font-medium text-gray-900 dark:text-white">Filtres de Recherche</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Rechercher dépenses..."
                            className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
                    </div>

                    <select
                        className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        value={selectedCompte}
                        onChange={(e) => setSelectedCompte(e.target.value)}
                    >
                        <option value="">Tous les comptes</option>
                        {comptes?.map((compte) => (
                            <option key={compte.id} value={compte.id}>
                                {compte.numero} - {compte.nomCategorie}
                            </option>
                        ))}
                    </select>

                    <select
                        className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        value={selectedSection}
                        onChange={(e) => setSelectedSection(e.target.value)}
                    >
                        <option value="">Toutes les sections</option>
                        <option value="FONCTIONNEMENT">Fonctionnement</option>
                        <option value="INVESTISSEMENT">Investissement</option>
                    </select>

                    <select
                        className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        value={selectedAnnee}
                        onChange={(e) => setSelectedAnnee(e.target.value)}
                    >
                        <option value="">Toutes les années</option>
                        {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>

                    <Button
                        onClick={resetFilters}
                        className="bg-gray-500 hover:bg-gray-600 text-white"
                    >
                        Réinitialiser
                    </Button>
                </div>
            </Card>

            {/* Tableau des dépenses */}
            <Card>
                {isLoading ? (
                    <div className="p-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                        <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
                    </div>
                ) : filteredDepenses.length === 0 ? (
                    <div className="p-8 text-center">
                        <TrendingDown className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
                            {depenses?.length === 0
                                ? "Vous n'avez créé aucune dépense"
                                : "Aucune dépense trouvée"
                            }
                        </h3>
                        <p className="mt-1 text-gray-500 dark:text-gray-400">
                            {depenses?.length === 0
                                ? "Créez votre première dépense pour commencer"
                                : "Aucune dépense ne correspond à vos critères de recherche"
                            }
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-800">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Numéro
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Libellé
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Compte
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        C. Administratif
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Budget Prév.
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Section
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Activité
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Année
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {filteredDepenses.map((depense) => (
                                    <tr key={depense.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-gray-900 dark:text-white">
                                                {depense.numero}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                {depense.libelle}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-600 dark:text-gray-300">
                                                {depense.compte.numero} - {depense.compte.nomCategorie}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                {new Intl.NumberFormat('fr-FR').format(depense.compteAdministratif)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                {new Intl.NumberFormat('fr-FR').format(depense.budgetPrevisionnel)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${depense.typeSection === 'FONCTIONNEMENT'
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                    : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                                                }`}>
                                                {depense.typeSection}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {depense.activite ? (
                                                <div className="flex items-center gap-2">
                                                    <Activity size={16} className="text-blue-500" />
                                                    <span className="text-sm text-gray-600 dark:text-gray-300 truncate max-w-32" title={depense.activite.nomActivite}>
                                                        {depense.activite.nomActivite}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-gray-400">Aucune</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={16} className="text-green-500" />
                                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {depense.annee}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleViewDetails(depense)}
                                                    className="bg-blue-500 hover:bg-blue-600 text-white"
                                                >
                                                    <Eye size={16} />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleEdit(depense)}
                                                    className="bg-yellow-500 hover:bg-yellow-600 text-white"
                                                >
                                                    <Edit size={16} />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleDelete(depense.id)}
                                                    className="bg-red-500 hover:bg-red-600 text-white"
                                                >
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Modal Créer/Modifier Dépense */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                {currentDepense?.id ? 'Modifier la Dépense' : 'Créer une Nouvelle Dépense'}
                            </h2>
                            <button
                                onClick={() => {
                                    setIsModalOpen(false);
                                    setCurrentDepense(null);
                                }}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                        Numéro (3-4 chiffres) *
                                    </label>
                                    <input
                                        type="number"
                                        name="numero"
                                        min="100"
                                        max="9999"
                                        defaultValue={currentDepense?.numero}
                                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        placeholder="Ex: 101, 1025..."
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                        Compte de Dépense *
                                    </label>
                                    <select
                                        name="compteId"
                                        defaultValue={currentDepense?.compteId}
                                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        required
                                    >
                                        <option value="">Sélectionnez un compte</option>
                                        {comptes?.map((compte) => (
                                            <option key={compte.id} value={compte.id}>
                                                {compte.numero} - {compte.nomCategorie}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                    Libellé de la Dépense *
                                </label>
                                <input
                                    type="text"
                                    name="libelle"
                                    defaultValue={currentDepense?.libelle}
                                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Ex: Achat de stylos, Ordinateur portable..."
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                        Compte Administratif *
                                    </label>
                                    <input
                                        type="number"
                                        name="compteAdministratif"
                                        step="0.01"
                                        min="0"
                                        defaultValue={currentDepense?.compteAdministratif}
                                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        placeholder="0.00"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                        Budget Prévisionnel *
                                    </label>
                                    <input
                                        type="number"
                                        name="budgetPrevisionnel"
                                        step="0.01"
                                        min="0"
                                        defaultValue={currentDepense?.budgetPrevisionnel}
                                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        placeholder="0.00"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                        Type de Section *
                                    </label>
                                    <select
                                        name="typeSection"
                                        defaultValue={currentDepense?.typeSection}
                                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        required
                                    >
                                        <option value="FONCTIONNEMENT">Fonctionnement</option>
                                        <option value="INVESTISSEMENT">Investissement</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                        Année *
                                    </label>
                                    <input
                                        type="number"
                                        name="annee"
                                        min="2020"
                                        max="2030"
                                        defaultValue={currentDepense?.annee}
                                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                    Activité (optionnel)
                                </label>
                                <select
                                    name="activiteId"
                                    defaultValue={currentDepense?.activiteId || ''}
                                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Aucune activité</option>
                                    {activites?.map((activite) => (
                                        <option key={activite.id} value={activite.id}>
                                            {activite.nomActivite}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                                <Button
                                    type="button"
                                    onClick={() => {
                                        setIsModalOpen(false);
                                        setCurrentDepense(null);
                                    }}
                                    className="bg-gray-500 hover:bg-gray-600 text-white"
                                >
                                    Annuler
                                </Button>
                                <Button
                                    type="submit"
                                    loading={createMutation.isPending || updateMutation.isPending}
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                >
                                    {currentDepense?.id ? 'Mettre à jour' : 'Créer'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Détails Dépense */}
            {isDetailModalOpen && selectedDepense && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Détails de la Dépense: {selectedDepense.numero} - {selectedDepense.libelle}
                            </h2>
                            <button
                                onClick={() => setIsDetailModalOpen(false)}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Informations principales */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Numéro</h3>
                                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{selectedDepense.numero}</p>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Compte Parent</h3>
                                    <p className="text-gray-700 dark:text-gray-300">
                                        {selectedDepense.compte.numero} - {selectedDepense.compte.nomCategorie}
                                    </p>
                                </div>
                            </div>

                            {/* Libellé */}
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Libellé de la Dépense</h3>
                                <p className="text-gray-700 dark:text-gray-300 text-lg">{selectedDepense.libelle}</p>
                            </div>

                            {/* Montants */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                                    <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Compte Administratif</h3>
                                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                        {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(selectedDepense.compteAdministratif)}
                                    </p>
                                </div>
                                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                                    <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Budget Prévisionnel</h3>
                                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                        {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(selectedDepense.budgetPrevisionnel)}
                                    </p>
                                </div>
                            </div>

                            {/* Informations complémentaires */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Type de Section</h3>
                                    <span className={`px-3 py-1 inline-flex text-sm font-medium rounded-full ${selectedDepense.typeSection === 'FONCTIONNEMENT'
                                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                            : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                                        }`}>
                                        {selectedDepense.typeSection}
                                    </span>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Année</h3>
                                    <p className="text-lg font-medium">{selectedDepense.annee}</p>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Activité</h3>
                                    {selectedDepense.activite ? (
                                        <div>
                                            <p className="font-medium text-blue-600 dark:text-blue-400">{selectedDepense.activite.nomActivite}</p>
                                            <p className="text-xs text-gray-500 mt-1">Action: {selectedDepense.activite.action?.nomAction}</p>
                                        </div>
                                    ) : (
                                        <p className="text-gray-500">Aucune activité liée</p>
                                    )}
                                </div>
                            </div>

                            {/* Métadonnées */}
                            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                                <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-500 dark:text-gray-400">Créée le:</span>
                                        <p className="font-medium dark:text-gray-300">
                                            {new Date(selectedDepense.createdAt).toLocaleDateString('fr-FR')}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-gray-500 dark:text-gray-400">Modifiée le:</span>
                                        <p className="font-medium dark:text-gray-300">
                                            {new Date(selectedDepense.updatedAt).toLocaleDateString('fr-FR')}
                                        </p>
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
        </div>
    );
};

export default UserDepenses;