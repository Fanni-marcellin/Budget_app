//pages/User/Recettes.jsx - Interface User Complète (CRUD) pour RECETTES
import React, { useState, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  TrendingUp,
  Eye,
  X,
  Filter,
  AlertTriangle,
  DollarSign,
  Calendar,
  FileText
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const UserRecettes = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [currentRecette, setCurrentRecette] = useState(null);
  const [selectedRecette, setSelectedRecette] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompte, setSelectedCompte] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState('');

  // Récupérer les recettes de l'utilisateur
  const { data: recettes, isLoading } = useQuery({
    queryKey: ['user-recettes', user?.communeId],
    queryFn: async () => {
      const response = await axios.get('/api/recettes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    enabled: !!user
  });

  // Récupérer les comptes de type RECETTE de l'utilisateur
  const { data: comptes } = useQuery({
    queryKey: ['user-comptes-recettes', user?.communeId],
    queryFn: async () => {
      const response = await axios.get('/api/comptes?typeCompte=RECETTE', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    enabled: !!user
  });

  // Créer une recette
  const createMutation = useMutation({
    mutationFn: (newRecette) =>
      axios.post('/api/recettes', newRecette, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-recettes']);
      toast.success('Recette créée avec succès');
      setIsModalOpen(false);
      setCurrentRecette(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création');
    }
  });

  // Mettre à jour une recette
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) =>
      axios.put(`/api/recettes/${id}`, data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-recettes']);
      toast.success('Recette mise à jour avec succès');
      setIsModalOpen(false);
      setCurrentRecette(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  });

  // Supprimer une recette
  const deleteMutation = useMutation({
    mutationFn: (id) =>
      axios.delete(`/api/recettes/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-recettes']);
      toast.success('Recette supprimée avec succès');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  });

  const handleCreate = () => {
    setCurrentRecette({
      numero: '',
      libelle: '',
      compteAdministratif: '',
      budget: '',
      typeSection: 'FONCTIONNEMENT',
      annee: new Date().getFullYear(),
      compteId: ''
    });
    setIsModalOpen(true);
  };

  const handleEdit = (recette) => {
    setCurrentRecette({
      ...recette,
      compteId: recette.compteId
    });
    setIsModalOpen(true);
  };

  const handleViewDetails = (recette) => {
    setSelectedRecette(recette);
    setIsDetailModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette recette ? Cette action est irréversible.')) {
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
      toast.error('Le numéro de recette doit être 3 ou 4 chiffres (100-9999)');
      return;
    }

    // Validation des montants
    const compteAdmin = parseFloat(data.compteAdministratif);
    const budget = parseFloat(data.budget);
    
    if (isNaN(compteAdmin) || compteAdmin < 0) {
      toast.error('Le compte administratif doit être un nombre positif');
      return;
    }
    
    if (isNaN(budget) || budget < 0) {
      toast.error('Le budget doit être un nombre positif');
      return;
    }

    // Préparer les données
    const processedData = {
      ...data,
      numero: numero,
      compteAdministratif: compteAdmin,
      budget: budget,
      annee: parseInt(data.annee)
    };

    if (currentRecette?.id) {
      updateMutation.mutate({ id: currentRecette.id, data: processedData });
    } else {
      createMutation.mutate(processedData);
    }
  };

  // Filtrer les recettes
  const filteredRecettes = recettes?.filter(recette => {
    const matchesSearch = 
      recette.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recette.numero.toString().includes(searchTerm);
    const matchesCompte = !selectedCompte || recette.compteId === selectedCompte;
    const matchesSection = !selectedSection || recette.typeSection === selectedSection;
    const matchesAnnee = !selectedAnnee || recette.annee.toString() === selectedAnnee;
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
    total: recettes?.length || 0,
    fonctionnement: recettes?.filter(r => r.typeSection === 'FONCTIONNEMENT').length || 0,
    investissement: recettes?.filter(r => r.typeSection === 'INVESTISSEMENT').length || 0,
    totalCompteAdmin: recettes?.reduce((sum, r) => sum + r.compteAdministratif, 0) || 0,
    totalBudget: recettes?.reduce((sum, r) => sum + r.budget, 0) || 0
  };

  return (
    <div className="p-7 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mes Recettes</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Gérez vos recettes par compte
          </p>
        </div>
        <Button
          onClick={handleCreate}
          disabled={!comptes?.length}
          className={`flex items-center gap-2 text-white ${comptes?.length
              ? 'bg-primary-600 hover:bg-primary-700'
              : 'bg-gray-400 cursor-not-allowed'
            }`}
          title={!comptes?.length ? 'Aucun compte de recette disponible' : ''}
        >
          <Plus size={18} /> Nouvelle Recette
        </Button>
      </div>

      {/* Alert si pas de comptes */}
      {comptes?.length === 0 && (
        <Card className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-yellow-600 dark:text-yellow-400" size={20} />
            <div>
              <h3 className="font-medium text-yellow-800 dark:text-yellow-300">
                Aucun compte de recette disponible
              </h3>
              <p className="text-yellow-700 dark:text-yellow-400 text-sm mt-1">
                Vous devez créer au moins un compte de type "RECETTE" pour pouvoir ajouter des recettes.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Information importante */}
      <Card className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-green-600 dark:text-green-400 mt-1" size={20} />
          <div>
            <h3 className="font-medium text-green-800 dark:text-green-300">
              Règles importantes pour les recettes
            </h3>
            <div className="text-green-700 dark:text-green-400 text-sm mt-1 space-y-1">
              <p>• Le numéro de recette doit être 3 ou 4 chiffres et commencer par le numéro du compte parent</p>
              <p>• Exemple: Compte 45 → Recettes valides: 451, 4512, 4525, etc.</p>
              <p>• Les montants doivent être positifs</p>
              <p>• Budget et compte administratif peuvent être différents</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
              <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900">
              <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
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
              <DollarSign className="h-6 w-6 text-orange-600 dark:text-orange-400" />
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
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Budget</p>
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
              placeholder="Rechercher recettes..."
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

      {/* Tableau des recettes */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
          </div>
        ) : filteredRecettes.length === 0 ? (
          <div className="p-8 text-center">
            <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              {recettes?.length === 0
                ? "Vous n'avez créé aucune recette"
                : "Aucune recette trouvée"
              }
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              {recettes?.length === 0
                ? "Créez votre première recette pour commencer"
                : "Aucune recette ne correspond à vos critères de recherche"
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
                    Budget
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Section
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
                {filteredRecettes.map((recette) => (
                  <tr key={recette.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900 dark:text-white">
                        {recette.numero}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {recette.libelle}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        {recette.compte.numero} - {recette.compte.nomCategorie}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Intl.NumberFormat('fr-FR').format(recette.compteAdministratif)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Intl.NumberFormat('fr-FR').format(recette.budget)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        recette.typeSection === 'FONCTIONNEMENT'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                      }`}>
                        {recette.typeSection}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-green-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {recette.annee}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleViewDetails(recette)}
                          className="bg-blue-500 hover:bg-blue-600 text-white"
                        >
                          <Eye size={16} />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleEdit(recette)}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white"
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleDelete(recette.id)}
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

      {/* Modal Créer/Modifier Recette */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {currentRecette?.id ? 'Modifier la Recette' : 'Créer une Nouvelle Recette'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setCurrentRecette(null);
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
                    defaultValue={currentRecette?.numero}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Ex: 451, 4512..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Compte de Recette *
                  </label>
                  <select
                    name="compteId"
                    defaultValue={currentRecette?.compteId}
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
                  Libellé de la Recette *
                </label>
                <input
                  type="text"
                  name="libelle"
                  defaultValue={currentRecette?.libelle}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ex: Taxes foncières spéciales, Recettes fiscales locales..."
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
                    defaultValue={currentRecette?.compteAdministratif}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Budget *
                  </label>
                  <input
                    type="number"
                    name="budget"
                    step="0.01"
                    min="0"
                    defaultValue={currentRecette?.budget}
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
                    defaultValue={currentRecette?.typeSection}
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
                    defaultValue={currentRecette?.annee}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                <Button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setCurrentRecette(null);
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
                  {currentRecette?.id ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Détails Recette */}
      {isDetailModalOpen && selectedRecette && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Détails de la Recette: {selectedRecette.numero} - {selectedRecette.libelle}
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
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{selectedRecette.numero}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Compte Parent</h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {selectedRecette.compte.numero} - {selectedRecette.compte.nomCategorie}
                  </p>
                </div>
              </div>

              {/* Libellé */}
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Libellé de la Recette</h3>
                <p className="text-gray-700 dark:text-gray-300 text-lg">{selectedRecette.libelle}</p>
              </div>

              {/* Montants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Compte Administratif</h3>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(selectedRecette.compteAdministratif)}
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Budget</h3>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(selectedRecette.budget)}
                  </p>
                </div>
              </div>

              {/* Informations complémentaires */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Type de Section</h3>
                  <span className={`px-3 py-1 inline-flex text-sm font-medium rounded-full ${
                    selectedRecette.typeSection === 'FONCTIONNEMENT'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                  }`}>
                    {selectedRecette.typeSection}
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Année</h3>
                  <p className="text-lg font-medium">{selectedRecette.annee}</p>
                </div>
              </div>

              {/* Métadonnées */}
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Créée le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedRecette.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Modifiée le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedRecette.updatedAt).toLocaleDateString('fr-FR')}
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

export default UserRecettes;