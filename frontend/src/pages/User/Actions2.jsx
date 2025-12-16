//pages/User/Actions.jsx - Interface User Complète (CRUD) CORRIGÉE
import React, { useState, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  FileText, 
  Calendar,
  Activity,
  Target,
  CheckCircle,
  AlertTriangle,
  Eye,
  X
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const UserActions = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);
  const [selectedAction, setSelectedAction] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProgramme, setSelectedProgramme] = useState('');

  // Récupérer les actions de l'utilisateur
  const { data: actions, isLoading } = useQuery({
    queryKey: ['user-actions', user?.communeId],
    queryFn: async () => {
      const response = await axios.get('/api/actions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    enabled: !!user
  });

  // Récupérer les programmes approuvés de l'utilisateur
  const { data: programmes } = useQuery({
    queryKey: ['user-programmes-approved', user?.communeId],
    queryFn: async () => {
      const response = await axios.get('/api/programmes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: { statut: 'APPROUVE' }
      });
      return response.data;
    },
    enabled: !!user
  });

  // Créer une action
  const createMutation = useMutation({
    mutationFn: (newAction) =>
      axios.post('/api/actions', newAction, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-actions']);
      toast.success('Action créée avec succès');
      setIsModalOpen(false);
      setCurrentAction(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création');
    }
  });

  // Mettre à jour une action
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) =>
      axios.put(`/api/actions/${id}`, data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-actions']);
      toast.success('Action mise à jour avec succès');
      setIsModalOpen(false);
      setCurrentAction(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  });

  // Supprimer une action
  const deleteMutation = useMutation({
    mutationFn: (id) =>
      axios.delete(`/api/actions/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-actions']);
      toast.success('Action supprimée avec succès');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  });

  const handleCreate = () => {
    setCurrentAction({
      nomAction: '',
      objectifSpecifique: '',
      indicateur: '',
      sourceVerification: '',
      hypothese: '',
      programmeId: ''
    });
    setIsModalOpen(true);
  };

  const handleEdit = (action) => {
    setCurrentAction({
      ...action,
      programmeId: action.programmeId || action.programme?.id
    });
    setIsModalOpen(true);
  };

  const handleViewDetails = (action) => {
    setSelectedAction(action);
    setIsDetailModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette action ? Cette action est irréversible.')) {
      deleteMutation.mutate(id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    // Validation côté client
    if (!data.nomAction.trim()) {
      toast.error('Le nom de l\'action est obligatoire');
      return;
    }

    if (!data.programmeId) {
      toast.error('Veuillez sélectionner un programme');
      return;
    }

    if (currentAction?.id) {
      updateMutation.mutate({ id: currentAction.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  // Filtrer les actions
  const filteredActions = actions?.filter(action => {
    const matchesSearch = 
      action.nomAction.toLowerCase().includes(searchTerm.toLowerCase()) ||
      action.objectifSpecifique?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesProgramme = !selectedProgramme || action.programmeId === selectedProgramme;
    
    return matchesSearch && matchesProgramme;
  }) || [];

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedProgramme('');
  };

  return (
    <div className="p-7 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mes Actions</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Gérez les actions de vos programmes approuvés
          </p>
        </div>
        <Button
          onClick={handleCreate}
          disabled={!programmes?.length}
          className={`flex items-center gap-2 text-white ${
            programmes?.length 
              ? 'bg-primary-600 hover:bg-primary-700' 
              : 'bg-gray-400 cursor-not-allowed'
          }`}
          title={!programmes?.length ? 'Aucun programme approuvé disponible' : ''}
        >
          <Plus size={18} /> Nouvelle Action
        </Button>
      </div>

      {/* Alert si pas de programmes */}
      {programmes?.length === 0 && (
        <Card className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-yellow-600 dark:text-yellow-400" size={20} />
            <div>
              <h3 className="font-medium text-yellow-800 dark:text-yellow-300">
                Aucun programme approuvé
              </h3>
              <p className="text-yellow-700 dark:text-yellow-400 text-sm mt-1">
                Vous devez avoir au moins un programme approuvé pour créer des actions.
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
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Actions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{actions?.length || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
              <FileText className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Programmes Actifs</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{programmes?.length || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
              <Target className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Activités Liées</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {actions?.reduce((sum, action) => sum + (action.activites?.length || 0), 0) || 0}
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
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Actions Récentes</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {actions?.filter(action => 
                  new Date(action.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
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
              placeholder="Rechercher actions..."
              className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
          </div>
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            value={selectedProgramme}
            onChange={(e) => setSelectedProgramme(e.target.value)}
          >
            <option value="">Tous les programmes</option>
            {programmes?.map((programme) => (
              <option key={programme.id} value={programme.id}>
                {programme.typeProgramme.replace(/_/g, ' ')} ({programme.annee})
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

      {/* Tableau des actions */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
          </div>
        ) : filteredActions.length === 0 ? (
          <div className="p-8 text-center">
            <Activity className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              {actions?.length === 0 
                ? "Vous n'avez créé aucune action" 
                : "Aucune action trouvée"
              }
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              {actions?.length === 0 
                ? "Créez votre première action pour commencer"
                : "Aucune action ne correspond à vos critères de recherche"
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Nom Action
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Objectif Spécifique
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Indicateur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Source Vérification
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Hypothèse
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Programme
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
                {filteredActions.map((action) => (
                  <tr key={action.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        {action.nomAction}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="text-sm text-gray-600 dark:text-gray-300 truncate" title={action.objectifSpecifique}>
                          {action.objectifSpecifique || 'Non défini'}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {action.indicateur || 'Non défini'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {action.sourceVerification || 'Non définie'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {action.hypothese || 'Non définie'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-blue-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {action.programme?.typeProgramme?.replace(/_/g, ' ') || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-green-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {action.programme?.annee || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleViewDetails(action)}
                          className="bg-blue-500 hover:bg-blue-600 text-white"
                        >
                          <Eye size={16} />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleEdit(action)}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white"
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleDelete(action.id)}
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

      {/* Modal Créer/Modifier Action */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {currentAction?.id ? 'Modifier l\'Action' : 'Créer une Nouvelle Action'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setCurrentAction(null);
                }}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Nom de l'Action *
                </label>
                <input
                  type="text"
                  name="nomAction"
                  defaultValue={currentAction?.nomAction}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Ex: Formation du personnel administratif"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Objectif Spécifique
                </label>
                <textarea
                  name="objectifSpecifique"
                  defaultValue={currentAction?.objectifSpecifique}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  rows="3"
                  placeholder="Décrivez l'objectif spécifique de cette action..."
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Indicateur
                  </label>
                  <input
                    type="text"
                    name="indicateur"
                    defaultValue={currentAction?.indicateur}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Ex: Nombre de personnes formées"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Source de Vérification
                  </label>
                  <input
                    type="text"
                    name="sourceVerification"
                    defaultValue={currentAction?.sourceVerification}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Ex: Rapport de formation"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Hypothèse
                </label>
                <input
                  type="text"
                  name="hypothese"
                  defaultValue={currentAction?.hypothese}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Hypothèses et conditions pour la réalisation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Programme *
                </label>
                <select
                  name="programmeId"
                  defaultValue={currentAction?.programmeId}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  required
                >
                  <option value="">Sélectionnez un programme approuvé</option>
                  {programmes?.map((programme) => (
                    <option key={programme.id} value={programme.id}>
                      {programme.typeProgramme.replace(/_/g, ' ')} - {programme.annee}
                      {programme.objectifGlobal && ` (${programme.objectifGlobal.substring(0, 50)}...)`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                <Button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setCurrentAction(null);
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
                  {currentAction?.id ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Détails Action */}
      {isDetailModalOpen && selectedAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Détails de l'Action: {selectedAction.nomAction}
              </h2>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>            

            <div className="space-y-6">
              {/* Informations du programme */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Programme Associé</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-blue-500" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {selectedAction.programme?.typeProgramme?.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-green-500" />
                    <span className="text-gray-700 dark:text-gray-300">
                      Année {selectedAction.programme?.annee}
                    </span>
                  </div>
                </div>
              </div>

              {/* Détails de l'action */}
              <div className="space-y-4">
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Objectif Spécifique</h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {selectedAction.objectifSpecifique || 'Non défini'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Indicateur</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {selectedAction.indicateur || 'Non défini'}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Source de Vérification</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {selectedAction.sourceVerification || 'Non définie'}
                    </p>
                  </div>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-yellow-800 dark:text-yellow-300">Hypothèse</h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {selectedAction.hypothese || 'Non définie'}
                  </p>
                </div>

                {/* Activités liées */}
                {selectedAction.activites?.length > 0 && (
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                    <h3 className="font-semibold mb-3 text-purple-800 dark:text-purple-300">
                      Activités Liées ({selectedAction.activites.length})
                    </h3>
                    <div className="space-y-2">
                      {selectedAction.activites.map((activite, index) => (
                        <div key={activite.id} className="flex items-center gap-3 p-2 bg-white dark:bg-gray-600 rounded">
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {index + 1}.
                          </span>
                          <span className="dark:text-gray-300">{activite.nomActivite}</span>
                          {activite.depense && (
                            <span className="text-xs bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                              Dépense associée
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Métadonnées */}
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Créée le:</span>
                      <p className="font-medium dark:text-gray-300">
                        {new Date(selectedAction.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Modifiée le:</span>
                      <p className="font-medium dark:text-gray-300">
                        {new Date(selectedAction.updatedAt).toLocaleDateString('fr-FR')}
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

export default UserActions;