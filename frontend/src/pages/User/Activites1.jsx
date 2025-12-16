//pages/User/Activites.jsx - Interface User Complète (CRUD) pour ACTIVITÉ

import React, { useState, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Activity,
  Calendar,
  Target,
  CheckCircle,
  AlertTriangle,
  Eye,
  X,
  FileText,
  List
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const UserActivites = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [currentActivite, setCurrentActivite] = useState(null);
  const [selectedActivite, setSelectedActivite] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState('');

  // Récupérer les activités de l'utilisateur
  const { data: activites, isLoading } = useQuery({
    queryKey: ['user-activites', user?.communeId],
    queryFn: async () => {
      const response = await axios.get('/api/activites', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    enabled: !!user
  });

  // Récupérer les actions approuvées de l'utilisateur pour les dropdowns
  const { data: actions } = useQuery({
    queryKey: ['user-actions-approved', user?.communeId],
    queryFn: async () => {
      const response = await axios.get('/api/actions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    enabled: !!user
  });

  // Créer une activité
  const createMutation = useMutation({
    mutationFn: (newActivite) =>
      axios.post('/api/activites', newActivite, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-activites']);
      toast.success('Activité créée avec succès');
      setIsModalOpen(false);
      setCurrentActivite(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création');
    }
  });

  // Mettre à jour une activité
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) =>
      axios.put(`/api/activites/${id}`, data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-activites']);
      toast.success('Activité mise à jour avec succès');
      setIsModalOpen(false);
      setCurrentActivite(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  });

  // Supprimer une activité
  const deleteMutation = useMutation({
    mutationFn: (id) =>
      axios.delete(`/api/activites/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-activites']);
      toast.success('Activité supprimée avec succès');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  });

  const handleCreate = () => {
    setCurrentActivite({
      nomActivite: '',
      sourceVerification: '',
      indicateurResultats: '',
      resultatsAttendus: '',
      hypothese: '',
      actionId: '',
      annee: new Date().getFullYear()
    });
    setIsModalOpen(true);
  };

  const handleEdit = (activite) => {
    setCurrentActivite({
      ...activite,
      actionId: activite.actionId || activite.action?.id
    });
    setIsModalOpen(true);
  };

  const handleViewDetails = (activite) => {
    setSelectedActivite(activite);
    setIsDetailModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette activité ? Cette action est irréversible.')) {
      deleteMutation.mutate(id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    // Validation côté client
    if (!data.nomActivite.trim()) {
      toast.error('Le nom de l\'activité est obligatoire');
      return;
    }

    if (!data.actionId) {
      toast.error('Veuillez sélectionner une action');
      return;
    }

    // Convertir l'année en nombre
    data.annee = parseInt(data.annee);

    if (currentActivite?.id) {
      updateMutation.mutate({ id: currentActivite.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  // Filtrer les activités
  const filteredActivites = activites?.filter(activite => {
    const matchesSearch =
      activite.nomActivite.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activite.sourceVerification?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activite.indicateurResultats?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = !selectedAction || activite.actionId === selectedAction;

    return matchesSearch && matchesAction;
  }) || [];

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedAction('');
  };

  return (
    <div className="p-7 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mes Activités</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Gérez les activités de vos actions
          </p>
        </div>
        <Button
          onClick={handleCreate}
          disabled={!actions?.length}
          className={`flex items-center gap-2 text-white ${actions?.length
              ? 'bg-primary-600 hover:bg-primary-700'
              : 'bg-gray-400 cursor-not-allowed'
            }`}
          title={!actions?.length ? 'Aucune action disponible' : ''}
        >
          <Plus size={18} /> Nouvelle Activité
        </Button>
      </div>

      {/* Alert si pas d'actions */}
      {actions?.length === 0 && (
        <Card className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-yellow-600 dark:text-yellow-400" size={20} />
            <div>
              <h3 className="font-medium text-yellow-800 dark:text-yellow-300">
                Aucune action disponible
              </h3>
              <p className="text-yellow-700 dark:text-yellow-400 text-sm mt-1">
                Vous devez avoir au moins une action pour créer des activités.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900">
              <Activity className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Activités</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{activites?.length || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
              <List className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Actions Liées</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{actions?.length || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
              <Target className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Année Courante</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {activites?.filter(activite => activite.annee === new Date().getFullYear()).length || 0}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900">
              <CheckCircle className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Récentes</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {activites?.filter(activite =>
                  new Date(activite.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                ).length || 0}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filtres */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher activités..."
              className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
          </div>

          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
          >
            <option value="">Toutes les actions</option>
            {actions?.map((action) => (
              <option key={action.id} value={action.id}>
                {action.nomAction}
              </option>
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

      {/* Tableau des activités */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
          </div>
        ) : filteredActivites.length === 0 ? (
          <div className="p-8 text-center">
            <Activity className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              {activites?.length === 0
                ? "Vous n'avez créé aucune activité"
                : "Aucune activité trouvée"
              }
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              {activites?.length === 0
                ? "Créez votre première activité pour commencer"
                : "Aucune activité ne correspond à vos critères de recherche"
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Nom Activité
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Source Vérification
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Indicateur Résultats
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Résultats Attendus
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Action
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
                {filteredActivites.map((activite) => (
                  <tr key={activite.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        {activite.nomActivite}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {activite.sourceVerification || 'Non définie'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {activite.indicateurResultats || 'Non défini'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {activite.resultatsAttendus || 'Non définis'}
                      </span>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-blue-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {activite.action?.nomAction || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-green-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {activite.annee}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleViewDetails(activite)}
                          className="bg-blue-500 hover:bg-blue-600 text-white"
                        >
                          <Eye size={16} />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleEdit(activite)}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white"
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleDelete(activite.id)}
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

      {/* Modal Créer/Modifier Activité */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {currentActivite?.id ? 'Modifier l\'Activité' : 'Créer une Nouvelle Activité'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setCurrentActivite(null);
                }}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Nom de l'Activité *
                </label>
                <input
                  type="text"
                  name="nomActivite"
                  defaultValue={currentActivite?.nomActivite}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ex: Atelier de formation technique"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Source de Vérification
                </label>
                <input
                  type="text"
                  name="sourceVerification"
                  defaultValue={currentActivite?.sourceVerification}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ex: Rapport de formation, certificats..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Indicateur de Résultats
                </label>
                <input
                  type="text"
                  name="indicateurResultats"
                  defaultValue={currentActivite?.indicateurResultats}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ex: Nombre de participants formés"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Résultats Attendus
                </label>
                <textarea
                  name="resultatsAttendus"
                  defaultValue={currentActivite?.resultatsAttendus}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  rows="3"
                  placeholder="Décrivez les résultats attendus de cette activité..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Action *
                  </label>
                  <select
                    name="actionId"
                    defaultValue={currentActivite?.actionId}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    required
                  >
                    <option value="">Sélectionnez une action</option>
                    {actions?.map((action) => (
                      <option key={action.id} value={action.id}>
                        {action.nomAction}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Année *
                  </label>
                  <input
                    type="number"
                    name="annee"
                    defaultValue={currentActivite?.annee}
                    min="2020"
                    max="2030"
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
                    setCurrentActivite(null);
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
                  {currentActivite?.id ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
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
              {/* Informations de l'action */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Action Associée</h3>
                <div className="flex items-center gap-2">
                  <FileText size={16} className="text-blue-500" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {selectedActivite.action?.nomAction || 'Non définie'}
                  </span>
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

                {/* Informations additionnelles */}
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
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
    </div>
  );
};
export default UserActivites;