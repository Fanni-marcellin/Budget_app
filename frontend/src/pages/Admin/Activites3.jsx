import React, { useState, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import Table from '../../components/UI/Table';
import Modal from '../../components/UI/Modal';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const AdminActivites = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentActivite, setCurrentActivite] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Récupérer les activités
  const { data: activites, isLoading } = useQuery({
    queryKey: ['admin-activites'],
    queryFn: async () => {
      const response = await axios.get('/api/activites', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les actions
  const { data: actions } = useQuery({
    queryKey: ['actions'],
    queryFn: async () => {
      const response = await axios.get('/api/actions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Créer une activité
  const createMutation = useMutation({
    mutationFn: (newActivite) =>
      axios.post('/api/activites', newActivite, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-activites']);
      toast.success('Activité créée avec succès');
      setIsModalOpen(false);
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
      queryClient.invalidateQueries(['admin-activites']);
      toast.success('Activité mise à jour avec succès');
      setIsModalOpen(false);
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
      queryClient.invalidateQueries(['admin-activites']);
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
      actionId: ''
    });
    setIsModalOpen(true);
  };

  const handleEdit = (activite) => {
    setCurrentActivite(activite);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette activité ?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    if (currentActivite.id) {
      updateMutation.mutate({ id: currentActivite.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  // Filtrer les activités
  const filteredActivites = activites?.filter(activite =>
    activite.nomActivite.toLowerCase().includes(searchTerm.toLowerCase()) ||
    activite.action?.nomAction.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Nom', accessor: 'nomActivite' },
    {
      header: 'Action',
      cell: (row) => row.action?.nomAction || 'N/A'
    },
    {
      header: 'Programme',
      cell: (row) => row.action?.programme?.typeProgramme || 'N/A'
    },
    {
      header: 'Commune',
      cell: (row) => row.action?.programme?.commune?.nomCommune || 'N/A'
    },
  ];

  const actionsTable = [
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

  return (
    <div className="p-7 mt-1">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold dark:text-white">Gestion des Activités</h1>
        <Button
          onClick={handleCreate}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white"
        >
          <Plus size={18} /> Nouvelle Activité
        </Button>
      </div>

      <div className="mb-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Rechercher par nom ou action..."
            className="w-full md:w-1/2 p-2 pl-10 border rounded-lg dark:bg-dark-700 dark:border-gray-600 dark:text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        </div>
      </div>

      {isLoading ? (
        <div>Chargement...</div>
      ) : (
        <Table
          columns={columns}
          data={filteredActivites || []}
          actions={actionsTable}
        />
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <h2 className="text-xl font-bold mb-4">
          {currentActivite?.id ? 'Modifier l\'Activité' : 'Créer une Nouvelle Activité'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Nom de l'Activité
            </label>
            <input
              type="text"
              name="nomActivite"
              defaultValue={currentActivite?.nomActivite}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Source de Vérification
            </label>
            <input
              type="text"
              name="sourceVerification"
              defaultValue={currentActivite?.sourceVerification}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Indicateur de Résultats
            </label>
            <input
              type="text"
              name="indicateurResultats"
              defaultValue={currentActivite?.indicateurResultats}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Résultats Attendus
            </label>
            <textarea
              name="resultatsAttendus"
              defaultValue={currentActivite?.resultatsAttendus}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
              rows="3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Action
            </label>
            <select
              name="actionId"
              defaultValue={currentActivite?.actionId}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
              required
            >
              <option value="">Sélectionnez une action</option>
              {actions?.map((action) => (
                <option key={action.id} value={action.id}>
                  {action.nomAction} - {action.programme?.typeProgramme}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="bg-gray-200 dark:bg-gray-700"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white"
            >
              {currentActivite?.id ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminActivites;