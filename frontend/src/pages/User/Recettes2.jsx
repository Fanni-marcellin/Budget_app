import React, { useState, useContext, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  Plus, Edit, Trash2, Search, TrendingUp, Eye, X, Filter, AlertTriangle, DollarSign, Calendar, ChevronDown, ChevronRight
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { toast } from 'react-toastify';

const UserRecettes = () => {
  const { user } = useContext(AuthContext);
  const { getAccentStyles } = useContext(ThemeContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [currentRecette, setCurrentRecette] = useState(null);
  const [selectedRecette, setSelectedRecette] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState('');
  const [activeSection, setActiveSection] = useState('FONCTIONNEMENT');
  const [expandedComptes, setExpandedComptes] = useState({});

  // Récupérer les recettes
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

  // Récupérer les comptes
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

  // Mutations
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

  // Filtrer et organiser les recettes
  const filteredAndGroupedRecettes = useMemo(() => {
    let filtered = recettes?.filter(recette => {
      const matchesSection = recette.typeSection === activeSection;
      const matchesSearch =
        recette.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recette.numero.toString().includes(searchTerm);
      const matchesAnnee = !selectedAnnee || recette.annee.toString() === selectedAnnee;

      return matchesSection && matchesSearch && matchesAnnee;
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

    return grouped;
  }, [recettes, activeSection, searchTerm, selectedAnnee]);

  const handleCreate = () => {
    setCurrentRecette({
      numero: '',
      libelle: '',
      compteAdministratif: '',
      budget: '',
      typeSection: activeSection,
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
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette recette ?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    if (!data.numero || !data.libelle || !data.compteId) {
      toast.error('Les champs numéro, libellé et compte sont obligatoires');
      return;
    }

    const numero = parseInt(data.numero);
    if (isNaN(numero) || numero < 100 || numero > 9999) {
      toast.error('Le numéro de recette doit être 3 ou 4 chiffres (100-9999)');
      return;
    }

    const processedData = {
      ...data,
      numero: numero,
      compteAdministratif: parseFloat(data.compteAdministratif),
      budget: parseFloat(data.budget),
      annee: parseInt(data.annee)
    };

    if (currentRecette?.id) {
      updateMutation.mutate({ id: currentRecette.id, data: processedData });
    } else {
      createMutation.mutate(processedData);
    }
  };

  const toggleCompte = (compteId) => {
    setExpandedComptes(prev => ({
      ...prev,
      [compteId]: !prev[compteId]
    }));
  };

  // Statistiques
  const stats = useMemo(() => {
    const filtered = recettes?.filter(r => r.typeSection === activeSection) || [];

    return {
      total: filtered.length,
      totalCompteAdmin: filtered.reduce((sum, r) => sum + r.compteAdministratif, 0),
      totalBudget: filtered.reduce((sum, r) => sum + r.budget, 0)
    };
  }, [recettes, activeSection]);

  return (
    <div className="p-7 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mes Recettes</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Gérez vos recettes par section
          </p>
        </div>
        <Button
          onClick={handleCreate}
          disabled={!comptes?.length}
          className={`flex items-center gap-2 text-white ${comptes?.length
              ? 'bg-primary-600 hover:bg-primary-700'
              : 'bg-gray-400 cursor-not-allowed'
            }`}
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
                Vous devez créer au moins un compte de type "RECETTE"
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Titre dynamique */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Recettes
        </h2>
      </div>

      {/* Boutons Section FONCTIONNEMENT / INVESTISSEMENT */}
      <div className="flex justify-center gap-4">
        <button
          onClick={() => setActiveSection('FONCTIONNEMENT')}
          className={`px-8 py-3 rounded-lg font-medium transition-all ${activeSection === 'FONCTIONNEMENT'
              ? 'text-white shadow-lg'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          style={activeSection === 'FONCTIONNEMENT' ? getAccentStyles('background') : {}}
        >
          FONCTIONNEMENT
        </button>
        <button
          onClick={() => setActiveSection('INVESTISSEMENT')}
          className={`px-8 py-3 rounded-lg font-medium transition-all ${activeSection === 'INVESTISSEMENT'
              ? 'text-white shadow-lg'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          style={activeSection === 'INVESTISSEMENT' ? getAccentStyles('background') : {}}
        >
          INVESTISSEMENT
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <DollarSign className="h-6 w-6 text-blue-600 dark:text-blue-400" />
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher recettes..."
              className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
          </div>
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            value={selectedAnnee}
            onChange={(e) => setSelectedAnnee(e.target.value)}
          >
            <option value="">Toutes les années</option>
            {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <Button
            onClick={() => { setSearchTerm(''); setSelectedAnnee(''); }}
            className="bg-gray-500 hover:bg-gray-600 text-white"
          >
            Réinitialiser
          </Button>
        </div>
      </Card>

      {/* Tableau avec organisation par compte parent */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
          </div>
        ) : Object.keys(filteredAndGroupedRecettes).length === 0 ? (
          <div className="p-8 text-center">
            <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              Aucune recette trouvée
            </h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {Object.entries(filteredAndGroupedRecettes).map(([compteId, groupe]) => (
              <div key={compteId} className="border-b border-gray-200 dark:border-gray-700 last:border-0">
                {/* Ligne du compte parent */}
                <div
                  className="bg-gray-100 dark:bg-gray-800 p-4 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  onClick={() => toggleCompte(compteId)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {expandedComptes[compteId] ? (
                        <ChevronDown size={20} className="text-gray-600 dark:text-gray-400" />
                      ) : (
                        <ChevronRight size={20} className="text-gray-600 dark:text-gray-400" />
                      )}
                      <div>
                        <span className="font-bold text-lg text-gray-900 dark:text-white">
                          {groupe.compte.numero}
                        </span>
                        <span className="ml-3 text-gray-700 dark:text-gray-300">
                          {groupe.compte.nomCategorie}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {groupe.enfants.length} recette{groupe.enfants.length > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                {/* Lignes des recettes enfants */}
                {expandedComptes[compteId] && (
                  <table className="min-w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800/50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Numéro</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Libellé</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">C. Admin</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Budget</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Année</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {groupe.enfants.map((recette) => (
                        <tr key={recette.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-bold text-gray-900 dark:text-white">{recette.numero}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-900 dark:text-white">{recette.libelle}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {new Intl.NumberFormat('fr-FR').format(recette.compteAdministratif)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {new Intl.NumberFormat('fr-FR').format(recette.budget)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Calendar size={16} className="text-green-500" />
                              <span className="text-sm font-medium text-gray-900 dark:text-white">{recette.annee}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex justify-end gap-2">
                              <Button size="sm" onClick={() => handleViewDetails(recette)} className="bg-blue-500 hover:bg-blue-600 text-white">
                                <Eye size={16} />
                              </Button>
                              <Button size="sm" onClick={() => handleEdit(recette)} className="bg-yellow-500 hover:bg-yellow-600 text-white">
                                <Edit size={16} />
                              </Button>
                              <Button size="sm" onClick={() => handleDelete(recette.id)} className="bg-red-500 hover:bg-red-600 text-white">
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal Créer/Modifier */}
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
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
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
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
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
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ex: Taxes foncières, Recettes fiscales..."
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
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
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
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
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
                    defaultValue={currentRecette?.typeSection || activeSection}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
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
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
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
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {currentRecette?.id ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Détails */}
      {isDetailModalOpen && selectedRecette && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Détails: {selectedRecette.numero} - {selectedRecette.libelle}
              </h2>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>
            <div className="space-y-6">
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

              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Libellé</h3>
                <p className="text-gray-700 dark:text-gray-300 text-lg">{selectedRecette.libelle}</p>
              </div>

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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Section</h3>
                  <span className={`px-3 py-1 inline-flex text-sm font-medium rounded-full ${selectedRecette.typeSection === 'FONCTIONNEMENT'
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