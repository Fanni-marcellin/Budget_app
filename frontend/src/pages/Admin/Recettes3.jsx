import React, { useState, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Plus, Edit, Trash2, Search, DollarSign } from 'lucide-react';
import Table from '../../components/UI/Table';
import Modal from '../../components/UI/Modal';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const AdminRecettes = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRecette, setCurrentRecette] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Récupérer les recettes
  const { data: recettes, isLoading } = useQuery({
    queryKey: ['admin-recettes'],
    queryFn: async () => {
      const response = await axios.get('/api/recettes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les comptes
  const { data: comptes } = useQuery({
    queryKey: ['comptes-recettes'],
    queryFn: async () => {
      const response = await axios.get('/api/comptes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: { typeCompte: 'RECETTE' }
      });
      return response.data;
    }
  });

  // Créer une recette
  const createMutation = useMutation({
    mutationFn: (newRecette) =>
      axios.post('/api/recettes', newRecette, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-recettes']);
      toast.success('Recette créée avec succès');
      setIsModalOpen(false);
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
      queryClient.invalidateQueries(['admin-recettes']);
      toast.success('Recette mise à jour avec succès');
      setIsModalOpen(false);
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
      queryClient.invalidateQueries(['admin-recettes']);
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
      compteAdministratif: 0,
      budget: 0,
      typeSection: '',
      annee: new Date().getFullYear(),
      compteId: ''
    });
    setIsModalOpen(true);
  };

  const handleEdit = (recette) => {
    setCurrentRecette(recette);
    setIsModalOpen(true);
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

    // Convertir les valeurs numériques
    data.compteAdministratif = parseFloat(data.compteAdministratif);
    data.budget = parseFloat(data.budget);
    data.annee = parseInt(data.annee);

    if (currentRecette.id) {
      updateMutation.mutate({ id: currentRecette.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  // Filtrer les recettes
  const filteredRecettes = recettes?.filter(recette =>
    recette.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    recette.compte?.nomCategorie.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Numéro', accessor: 'numero' },
    { header: 'Libellé', accessor: 'libelle' },
    {
      header: 'Compte',
      cell: (row) => row.compte?.nomCategorie || 'N/A'
    },
    {
      header: 'Montant',
      cell: (row) => `${row.compteAdministratif} Ar`
    },
    {
      header: 'Budget',
      cell: (row) => `${row.budget} Ar`
    },
    { header: 'Année', accessor: 'annee' },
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
        <h1 className="text-2xl font-bold dark:text-white">Gestion des Recettes</h1>
        <Button
          onClick={handleCreate}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white"
        >
          <Plus size={18} /> Nouvelle Recette
        </Button>
      </div>

      <div className="mb-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Rechercher par libellé ou compte..."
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
          data={filteredRecettes || []}
          actions={actionsTable}
        />
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <h2 className="text-xl font-bold mb-4">
          {currentRecette?.id ? 'Modifier la Recette' : 'Créer une Nouvelle Recette'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Numéro
            </label>
            <input
              type="text"
              name="numero"
              defaultValue={currentRecette?.numero}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Libellé
            </label>
            <input
              type="text"
              name="libelle"
              defaultValue={currentRecette?.libelle}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Compte Administratif
            </label>
            <input
              type="number"
              name="compteAdministratif"
              defaultValue={currentRecette?.compteAdministratif}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Budget
            </label>
            <input
              type="number"
              name="budget"
              defaultValue={currentRecette?.budget}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Type de Section
            </label>
            <input
              type="text"
              name="typeSection"
              defaultValue={currentRecette?.typeSection}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Année
            </label>
            <input
              type="number"
              name="annee"
              defaultValue={currentRecette?.annee || new Date().getFullYear()}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Compte
            </label>
            <select
              name="compteId"
              defaultValue={currentRecette?.compteId}
              className="w-full p-2 border rounded dark:bg-dark-700 dark:border-gray-600"
              required
            >
              <option value="">Sélectionnez un compte</option>
              {comptes?.map((compte) => (
                <option key={compte.id} value={compte.id}>
                  {compte.nomCategorie} ({compte.numero})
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
              {currentRecette?.id ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminRecettes;