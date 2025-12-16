import React, { useState, useContext, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Plus, Edit, Trash2 } from 'lucide-react';
import Table from '../../components/UI/Table';
import Modal, { SuccessNotification, LoadingSpinner } from './ModalMistral'; // Import ajouté
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const Districts = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentDistrict, setCurrentDistrict] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  //const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const itemsPerPage = 8;

  const { data: districts, isLoading: dataLoading } = useQuery({
    queryKey: ['districts'],
    queryFn: async () => {
      const response = await axios.get('/api/districts', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      return response.data;
    },
  });

  const paginatedData = useMemo(() => {
    if (!districts) return { data: [], totalPages: 0, totalItems: 0 };
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return {
      data: districts.slice(startIndex, endIndex),
      totalPages: Math.ceil(districts.length / itemsPerPage),
      totalItems: districts.length,
    };
  }, [districts, currentPage]);

  const showNotification = (message) => {
    setNotificationMessage(message);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const createMutation = useMutation({
    mutationFn: (newDistrict) => {
      setLoading(true);
      return axios.post('/api/districts', newDistrict, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
    },
    onSuccess: () => {
      setTimeout(() => {
        queryClient.invalidateQueries(['districts']);
        setLoading(false);
        setIsModalOpen(false);
        showNotification('District créé avec succès');
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setLoading(false);
        toast.error(error.response?.data?.message || 'Erreur lors de la création');
      }, 1000);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => {
      setLoading(true);
      return axios.put(`/api/districts/${id}`, data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
    },
    onSuccess: () => {
      setTimeout(() => {
        queryClient.invalidateQueries(['districts']);
        setLoading(false);
        setIsModalOpen(false);
        showNotification('District mis à jour avec succès');
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setLoading(false);
        toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
      }, 1000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => {
      setLoading(true);
      return axios.delete(`/api/districts/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
    },
    onSuccess: () => {
      setTimeout(() => {
        queryClient.invalidateQueries(['districts']);
        setLoading(false);
        setIsDeleteModalOpen(false);
        showNotification('District supprimé avec succès');
        // Ajuster la page si nécessaire
        const newTotalItems = (districts?.length || 1) - 1;
        const newTotalPages = Math.ceil(newTotalItems / itemsPerPage);
        if (currentPage > newTotalPages && newTotalPages > 0) {
          setCurrentPage(newTotalPages);
        }
      }, 1500);
    },
    onError: (error) => {
      setTimeout(() => {
        setLoading(false);
        toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
      }, 1000);
    },
  });

  const handleCreate = () => {
    setCurrentDistrict({ nomDistrict: '' });
    setIsModalOpen(true);
  };

  const handleEdit = (district) => {
    setCurrentDistrict(district);
    setIsModalOpen(true);
  };

  const handleDelete = (district) => {
    setCurrentDistrict(district);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (currentDistrict?.id) deleteMutation.mutate(currentDistrict.id);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    if (currentDistrict.id) {
      updateMutation.mutate({ id: currentDistrict.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const columns = [{ header: 'Nom du District', accessor: 'nomDistrict' }];
  const actions = [
    {
      icon: <Edit size={20} />,
      className: 'p-2 rounded-full bg-green-500 hover:bg-green-600 text-white',
      onClick: handleEdit,
    },
    {
      icon: <Trash2 size={20} />,
      className: 'p-2 rounded-full bg-red-500 hover:bg-red-600 text-white',
      onClick: handleDelete,
    },
  ];

  return (
    <div className="p-7 mt-1">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold dark:text-white">Liste des Districts</h1>
        <Button
          onClick={handleCreate}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white"
        >
          <Plus size={20} /> Nouveau District
        </Button>
      </div>
      {dataLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner /> {/* Utilisation correcte */}
        </div>
      ) : (
        <>
          <Table columns={columns} data={paginatedData.data} actions={actions} />
          <Pagination
            currentPage={currentPage}
            totalPages={paginatedData.totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={paginatedData.totalItems}
          />
        </>
      )}
      {/* Modal Ajout/Modification */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={currentDistrict?.id ? 'Modifier le District' : 'Créer un Nouveau District'}
        loading={loading}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">
              Nom du District
            </label>
            <input
              type="text"
              name="nomDistrict"
              defaultValue={currentDistrict?.nomDistrict}
              className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white"
            >
              {currentDistrict?.id ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      </Modal>
      {/* Modal Suppression */}
      <Modal
        type="delete"
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={loading}
      />
      {/* Notification */}
      <SuccessNotification
        show={showNotification}
        message={notificationMessage}
        onClose={() => setShowNotification(false)}
      />
    </div>
  );
};

export default Districts;