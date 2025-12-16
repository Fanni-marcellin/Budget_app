//pages/User/Actions.jsx - Interface User Complète (CRUD)
import React, { useState, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Plus, Edit, Trash2, Search, FileText, Calendar, Activity, Target, CheckCircle, AlertTriangle, Eye
} from 'lucide-react';
import Table from '../../components/UI/Table';
import Modal from '../../components/UI/Modal';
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

  // Configuration de l'URL de l'API
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227';
  axios.defaults.baseURL = API_BASE_URL;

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

  // Colonnes pour le tableau User (attributs spécifiés)
  const columns = [
    {
      header: 'Nom Action',
      accessor: 'nomAction',
      className: 'font-semibold'
    },
    {
      header: 'Objectif Spécifique',
      accessor: 'objectifSpecifique',
      cell: (row) => (
        <div className="max-w-xs">
          <p className="text-sm text-gray-600 dark:text-gray-300 truncate" title={row.objectifSpecifique}>
            {row.objectifSpecifique || 'Non défini'}
          </p>
        </div>
      )
    },
    {
      header: 'Indicateur',
      accessor: 'indicateur',
      cell: (row) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {row.indicateur || 'Non défini'}
        </span>
      )
    },
    {
      header: 'Source Vérification',
      accessor: 'sourceVerification',
      cell: (row) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {row.sourceVerification || 'Non définie'}
        </span>
      )
    },
    {
      header: 'Hypothèse',
      accessor: 'hypothese',
      cell: (row) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {row.hypothese || 'Non définie'}
        </span>
      )
    },
    {
      header: 'Type Programme',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-blue-500" />
          <span className="text-sm font-medium">
            {row.programme?.typeProgramme?.replace('_', ' ') || 'N/A'}
          </span>
        </div>
      )
    },
    {
      header: 'Année',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-green-500" />
          <span className="text-sm font-medium">{row.programme?.annee || 'N/A'}</span>
        </div>
      )
    },
    {
      header: 'Activités',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-orange-500" />
          <span className="text-sm font-medium">{row._count?.activites || 0}</span>
        </div>
      )
    }
  ];

  // Actions du tableau
  const actionsTable = [
    {
      label: 'Voir',
      className: 'bg-blue-500 hover:bg-blue-600 text-white',
      onClick: handleViewDetails,
    },
    {
      label: 'Modifier',
      className: 'bg-yellow-500 hover:bg-yellow-600 text-white',
      onClick: handleEdit,
    },
    {
      label: 'Supprimer',
      className: 'bg-red-500 hover:bg-red-600 text-white',
      onClick: ({ id }) => handleDelete(id),
    },
  ];

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedProgramme('');
  };

  return (
    <div className="p-7 mt-1">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold dark:text-white">Mes Actions</h1>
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
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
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
        </div>
      )}

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-dark-800 p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <Activity className="text-blue-500" size={24} />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Total Actions</p>
              <p className="text-xl font-bold dark:text-white">{actions?.length || 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-dark-800 p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <FileText className="text-green-500" size={24} />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Programmes Actifs</p>
              <p className="text-xl font-bold dark:text-white">{programmes?.length || 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-dark-800 p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <Target className="text-purple-500" size={24} />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Activités Liées</p>
              <p className="text-xl font-bold dark:text-white">
                {actions?.reduce((sum, action) => sum + (action._count?.activites || 0), 0) || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-dark-800 p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-orange-500" size={24} />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Actions Récentes</p>
              <p className="text-xl font-bold dark:text-white">
                {actions?.filter(action => 
                  new Date(action.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                ).length || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white dark:bg-dark-800 p-4 rounded-lg border mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher actions..."
              className="w-full p-2 pl-10 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>

          <select
            className="p-2 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white"
            value={selectedProgramme}
            onChange={(e) => setSelectedProgramme(e.target.value)}
          >
            <option value="">Tous les programmes</option>
            {programmes?.map((programme) => (
              <option key={programme.id} value={programme.id}>
                {programme.typeProgramme.replace('_', ' ')} ({programme.annee})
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
      </div>

      {/* Tableau des actions */}
      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-lg border overflow-hidden">
          <Table
            columns={columns}
            data={filteredActions}
            actions={actionsTable}
          />
          {filteredActions.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              {actions?.length === 0 
                ? "Vous n'avez créé aucune action pour le moment." 
                : "Aucune action trouvée selon les critères sélectionnés."
              }
            </div>
          )}
        </div>
      )}

      {/* Modal Créer/Modifier Action */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setCurrentAction(null);
        }}
      >
        <h2 className="text-xl font-bold mb-4 dark:text-white">
          {currentAction?.id ? 'Modifier l\'Action' : 'Créer une Nouvelle Action'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Nom de l'Action *
            </label>
            <input
              type="text"
              name="nomAction"
              defaultValue={currentAction?.nomAction}
              className="w-full p-3 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500"
              placeholder="Ex: Formation du personnel administratif"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Objectif Spécifique
            </label>
            <textarea
              name="objectifSpecifique"
              defaultValue={currentAction?.objectifSpecifique}
              className="w-full p-3 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500"
              rows="3"
              placeholder="Décrivez l'objectif spécifique de cette action..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                Indicateur
              </label>
              <input
                type="text"
                name="indicateur"
                defaultValue={currentAction?.indicateur}
                className="w-full p-3 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500"
                placeholder="Ex: Nombre de personnes formées"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                Source de Vérification
              </label>
              <input
                type="text"
                name="sourceVerification"
                defaultValue={currentAction?.sourceVerification}
                className="w-full p-3 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500"
                placeholder="Ex: Rapport de formation"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Hypothèse
            </label>
            <input
              type="text"
              name="hypothese"
              defaultValue={currentAction?.hypothese}
              className="w-full p-3 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500"
              placeholder="Hypothèses et conditions pour la réalisation"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Programme *
            </label>
            <select
              name="programmeId"
              defaultValue={currentAction?.programmeId}
              className="w-full p-3 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500"
              required
            >
              <option value="">Sélectionnez un programme approuvé</option>
              {programmes?.map((programme) => (
                <option key={programme.id} value={programme.id}>
                  {programme.typeProgramme.replace('_', ' ')} - {programme.annee}
                  {programme.objectifGlobal && ` (${programme.objectifGlobal.substring(0, 50)}...)`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setCurrentAction(null);
              }}
              className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-300"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isLoading || updateMutation.isLoading}
              className="bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {(createMutation.isLoading || updateMutation.isLoading) && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              )}
              {currentAction?.id ? 'Mettre à jour' : 'Créer l\'action'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Détails Action */}
      <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)}>
        {selectedAction && (
          <div className="w-full">
            <h2 className="text-xl font-bold mb-4 dark:text-white flex items-center gap-2">
              <Eye size={20} className="text-blue-500" />
              Détails de l'Action: {selectedAction.nomAction}
            </h2>
            
            <div className="space-y-6">
              {/* Informations du programme */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300 flex items-center gap-2">
                  <FileText size={16} />
                  Programme Associé
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Type:</p>
                    <p className="font-medium text-gray-800 dark:text-gray-200">
                      {selectedAction.programme?.typeProgramme?.replace('_', ' ') || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Année:</p>
                    <p className="font-medium text-gray-800 dark:text-gray-200">
                      {selectedAction.programme?.annee || 'N/A'}
                    </p>
                  </div>
                </div>
                {selectedAction.programme?.objectifGlobal && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Objectif Global:</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                      {selectedAction.programme.objectifGlobal}
                    </p>
                  </div>
                )}
              </div>

              {/* Détails de l'action */}
              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white flex items-center gap-2">
                    <Target size={16} className="text-green-500" />
                    Objectif Spécifique
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {selectedAction.objectifSpecifique || 'Non défini'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Indicateur</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {selectedAction.indicateur || 'Non défini'}
                    </p>
                  </div>

                  <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Source de Vérification</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {selectedAction.sourceVerification || 'Non définie'}
                    </p>
                  </div>

                  <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Hypothèse</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {selectedAction.hypothese || 'Non définie'}
                    </p>
                  </div>
                </div>

                {/* Activités liées */}
                {selectedAction.activites?.length > 0 ? (
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                    <h3 className="font-semibold mb-3 text-green-800 dark:text-green-300 flex items-center gap-2">
                      <Activity size={16} />
                      Activités Associées ({selectedAction.activites.length})
                    </h3>
                    <div className="space-y-3">
                      {selectedAction.activites.map((activite, index) => (
                        <div key={activite.id} className="bg-white dark:bg-dark-600 p-3 rounded border">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium dark:text-gray-200">
                                {index + 1}. {activite.nomActivite}
                              </h4>
                              {activite.resultatsAttendus && (
                                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                                  Résultats: {activite.resultatsAttendus}
                                </p>
                              )}
                            </div>
                            {activite.depense && (
                              <span className="text-xs bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-2 py-1 rounded ml-3">
                                Dépense: {activite.depense.compteAdministratif?.toLocaleString()} Ar
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="text-yellow-600 dark:text-yellow-400" size={20} />
                      <div>
                        <h3 className="font-medium text-yellow-800 dark:text-yellow-300">
                          Aucune activité associée
                        </h3>
                        <p className="text-yellow-700 dark:text-yellow-400 text-sm mt-1">
                          Cette action n'a pas encore d'activités définies.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Informations de suivi */}
                <div className="bg-gray-100 dark:bg-dark-700 p-4 rounded-lg border">
                  <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Informations de Suivi</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Créée le:</span>
                      <p className="font-medium dark:text-gray-300">
                        {new Date(selectedAction.createdAt).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Dernière modification:</span>
                      <p className="font-medium dark:text-gray-300">
                        {new Date(selectedAction.updatedAt).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center mt-6 pt-4 border-t">
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setIsDetailModalOpen(false);
                    handleEdit(selectedAction);
                  }}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white flex items-center gap-2"
                >
                  <Edit size={16} />
                  Modifier
                </Button>
                <Button
                  onClick={() => {
                    setIsDetailModalOpen(false);
                    handleDelete(selectedAction.id);
                  }}
                  className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2"
                >
                  <Trash2 size={16} />
                  Supprimer
                </Button>
              </div>
              <Button
                onClick={() => setIsDetailModalOpen(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white"
              >
                Fermer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserActions;