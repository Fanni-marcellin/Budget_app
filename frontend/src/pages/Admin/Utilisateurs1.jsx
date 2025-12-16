// pages/Admin/Utilisateurs.jsx - Gestion des utilisateurs pour l'admin
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  Users, UserCheck, UserX, Clock, Mail, MapPin, Calendar, Search,
  Filter, MoreHorizontal, Check, X, Eye, RotateCcw, Trash2, Lock, Unlock
} from 'lucide-react';
import Button from '../../components/UI/Button';
import Card from '../../components/UI/Card';
import { toast } from 'react-toastify';

const AdminUtilisateurs = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('TOUS');
  const [roleFilter, setRoleFilter] = useState('TOUS');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState(''); // 'APPROVE' ou 'REJECT'
  const [commentaire, setCommentaire] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [actionType, setActionType] = useState(''); // 'delete', 'block'

  const queryClient = useQueryClient();

  // Récupérer tous les utilisateurs
  const { data: utilisateurs = [], isLoading, error } = useQuery({
    queryKey: ['admin-utilisateurs', { status: statusFilter, role: roleFilter, search: searchTerm }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'TOUS') params.append('statut', statusFilter);
      if (roleFilter !== 'TOUS') params.append('role', roleFilter);

      const response = await axios.get(`/api/utilisateurs?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    refetchInterval: 30000 // Actualiser toutes les 30 secondes
  });

  // Récupérer les utilisateurs en attente spécifiquement
  const { data: utilisateursEnAttente = [] } = useQuery({
    queryKey: ['utilisateurs-en-attente'],
    queryFn: async () => {
      const response = await axios.get('/api/utilisateurs/en-attente', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    refetchInterval: 15000 // Plus fréquent pour les nouveaux comptes
  });

  // Mutation pour approuver un utilisateur
  const approveUserMutation = useMutation({
    mutationFn: async ({ userId, commentaire }) => {
      const response = await axios.post(`/api/utilisateurs/${userId}/approve`,
        { commentaire },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(`Utilisateur ${data.utilisateur.nomComplet} approuvé avec succès`);
      queryClient.invalidateQueries(['admin-utilisateurs']);
      queryClient.invalidateQueries(['utilisateurs-en-attente']);
      queryClient.invalidateQueries(['notifications']);
      setShowApprovalModal(false);
      setCommentaire('');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'approbation');
    }
  });

  // Mutation pour rejeter un utilisateur
  const rejectUserMutation = useMutation({
    mutationFn: async ({ userId, commentaire }) => {
      const response = await axios.post(`/api/utilisateurs/${userId}/reject`,
        { commentaire },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(`Utilisateur ${data.utilisateur.nomComplet} rejeté`);
      queryClient.invalidateQueries(['admin-utilisateurs']);
      queryClient.invalidateQueries(['utilisateurs-en-attente']);
      queryClient.invalidateQueries(['notifications']);
      setShowApprovalModal(false);
      setCommentaire('');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors du rejet');
    }
  });

  // Mutation pour réactiver un utilisateur
  const reactivateUserMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await axios.post(`/api/utilisateurs/${userId}/reactivate`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(`Utilisateur ${data.utilisateur.nomComplet} réactivé`);
      queryClient.invalidateQueries(['admin-utilisateurs']);
      queryClient.invalidateQueries(['utilisateurs-en-attente']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la réactivation');
    }
  });


  // Mutation pour bloquer
  const blockUserMutation = useMutation({
    mutationFn: async ({ userId, commentaire }) => {
      const response = await axios.post(`/api/utilisateurs/${userId}/block`,
        { commentaire },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success('Utilisateur bloqué');
      queryClient.invalidateQueries(['admin-utilisateurs']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  });

  // Mutation pour débloquer
  const unblockUserMutation = useMutation({
    mutationFn: async (userId) => {
      const response = await axios.post(`/api/utilisateurs/${userId}/unblock`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Utilisateur débloqué');
      queryClient.invalidateQueries(['admin-utilisateurs']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  });

  // Mutation pour supprimer
  const deleteUserMutation = useMutation({
    mutationFn: async ({ userId, commentaire }) => {
      const response = await axios.delete(`/api/utilisateurs/${userId}`,
        {
          data: { commentaire },
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success('Utilisateur supprimé');
      queryClient.invalidateQueries(['admin-utilisateurs']);
      setShowDeleteModal(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  });



  // Filtrer les utilisateurs
  const filteredUtilisateurs = utilisateurs.filter(user => {
    const matchesSearch = user.nomComplet.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.commune?.nomCommune?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'TOUS' || user.statut === statusFilter;
    const matchesRole = roleFilter === 'TOUS' || user.role === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  const handleApprovalAction = (user, action) => {
    setSelectedUser(user);
    setApprovalAction(action);
    setShowApprovalModal(true);
  };

  const handleApprovalSubmit = () => {
    if (approvalAction === 'REJECT' && !commentaire.trim()) {
      toast.error('Un commentaire est obligatoire pour rejeter une inscription');
      return;
    }

    if (approvalAction === 'APPROVE') {
      approveUserMutation.mutate({ userId: selectedUser.id, commentaire });
    } else if (approvalAction === 'REJECT') {
      rejectUserMutation.mutate({ userId: selectedUser.id, commentaire });
    }
  };

  const getStatusBadge = (statut) => {
    const styles = {
      'ACTIF': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'EN_ATTENTE': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'REJETE': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
    };

    const labels = {
      'ACTIF': 'Actif',
      'EN_ATTENTE': 'En attente',
      'REJETE': 'Rejeté'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[statut]}`}>
        {labels[statut]}
      </span>
    );
  };

  const getRoleBadge = (role) => {
    return role === 'ADMIN' ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">
        Admin
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
        Commune
      </span>
    );
  };

  if (error) {
    return (
      <div className="p-6">
        <Card>
          <div className="text-center py-8">
            <X className="mx-auto h-12 w-12 text-red-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              Erreur de chargement
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              {error.response?.data?.message || 'Impossible de charger les utilisateurs'}
            </p>
          </div>
        </Card>
      </div>
    );
  }



  const handleAction = (user, action) => {
    setSelectedUser(user);
    if (action === 'view') {
      setShowViewModal(true);
    } else if (action === 'delete') {
      setActionType('delete');
      setShowDeleteModal(true);
    } else if (action === 'block') {
      setActionType('block');
      setShowBlockModal(true);
    }
  };

  const handleDeleteSubmit = () => {
    if (!commentaire.trim()) {
      toast.error('Un commentaire est obligatoire');
      return;
    }
    deleteUserMutation.mutate({ userId: selectedUser.id, commentaire });
  };

  const handleBlockSubmit = () => {
    if (!commentaire.trim()) {
      toast.error('Un commentaire est obligatoire');
      return;
    }
    blockUserMutation.mutate({ userId: selectedUser.id, commentaire });
    setShowBlockModal(false);
    setCommentaire('');
  };




  return (
    <div className="p-7 space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl -mt-1 font-bold text-gray-900 dark:text-white">
            Listes des Utilisateurs
          </h1>
          <span>Suivez les utilisateurs </span>
          <p className="text-gray-600 dark:text-gray-400">
            Gérez les comptes utilisateurs et leurs permissions
          </p>
        </div>
      </div>


      {/* Filtres et recherche */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher par nom, email ou commune..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="TOUS">Tous les statuts</option>
              <option value="EN_ATTENTE">En attente</option>
              <option value="ACTIF">Actifs</option>
              <option value="REJETE">Rejetés</option>
            </select>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="TOUS">Tous les rôles</option>
              <option value="ADMIN">Administrateurs</option>
              <option value="USER">Communes</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Liste des utilisateurs */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
          </div>
        ) : filteredUtilisateurs.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              Aucun utilisateur trouvé
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              Aucun utilisateur ne correspond à vos critères de recherche.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Rôle
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Commune/District
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Créé le
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredUtilisateurs.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          {user.photoUrl ? (
                            <img
                              src={`http://localhost:3227${user.photoUrl}`}
                              alt={user.nomComplet}
                              className="h-10 w-10 rounded-full object-cover"
                              onError={(e) => {
                                // Fallback vers initiale si erreur
                                e.target.style.display = 'none';
                                e.target.parentElement.innerHTML = `
              <div class="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                <span class="text-sm font-medium text-white">${user.nomComplet.charAt(0).toUpperCase()}</span>
              </div>
            `;
                              }}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                              <span className="text-sm font-medium text-white">
                                {user.nomComplet.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {user.nomComplet}
                          </div>
                        </div>
                      </div>
                    </td>
                   
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">{user.email}</div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRoleBadge(user.role)}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {user.role === 'ADMIN' ? (
                        'Hôtel des Finances'
                      ) : (
                        <div>
                          <div>{user.commune?.nomCommune || 'Non définie'}</div>
                          {user.commune?.district && (
                            <div className="text-xs text-gray-400">
                              {user.commune.district.nomDistrict}
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(user.statut)}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        {/* Afficher */}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAction(user, 'view')}
                          leftIcon={<Eye size={16} />}
                          title="Voir les détails"
                        />

                        {/* MODIFIER CETTE CONDITION */}
                        {user.statut === 'EN_ATTENTE' && user.activationCode === null && (
                          <>
                            <Button
                              className='bg-green-500'
                              size="sm"
                              onClick={() => handleApprovalAction(user, 'APPROVE')}
                              leftIcon={<Check size={16} />}
                            >
                              Approuver
                            </Button>
                            <Button
                              className='bg-red-500'
                              size="sm"
                              onClick={() => handleApprovalAction(user, 'REJECT')}
                              leftIcon={<X size={16} />}
                            >
                              Rejeter
                            </Button>
                          </>
                        )}

                        {/* Message si approuvé mais pas activé */}
                        {user.statut === 'ACTIF' && user.activationCode !== null && (
                          <span className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                            ⏳ En attente d'activation
                          </span>
                        )}

                        {user.statut === 'ACTIF' && !user.isBlocked && user.activationCode === null && (
                          <>
                            {/* Bloquer */}
                            <Button
                              size="sm"
                              className="bg-orange-600"
                              onClick={() => handleAction(user, 'block')}
                              leftIcon={<Lock size={16} />}
                              title="Bloquer"
                            />
                          </>
                        )}

                        {user.isBlocked && (
                          <Button
                            size="sm"
                            className="bg-green-600"
                            onClick={() => unblockUserMutation.mutate(user.id)}
                            loading={unblockUserMutation.isPending}
                            leftIcon={<Unlock size={16} />}
                            title="Débloquer"
                          />
                        )}

                        {user.statut === 'REJETE' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => reactivateUserMutation.mutate(user.id)}
                            loading={reactivateUserMutation.isPending}
                            leftIcon={<RotateCcw size={16} />}
                          >
                            Réactiver
                          </Button>
                        )}

                        {/* Supprimer (toujours) */}
                        <Button
                          size="sm"
                          className="bg-red-600"
                          onClick={() => handleAction(user, 'delete')}
                          leftIcon={<Trash2 size={16} />}
                          title="Supprimer"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal Affichage Détails */}
      {showViewModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Détails de l'utilisateur
              </h3>
              <button onClick={() => setShowViewModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Photo */}
              {selectedUser.photoUrl && (
                <div className="flex justify-center mb-6">
                  <img
                    src={`http://localhost:3227${selectedUser.photoUrl}`}
                    alt={selectedUser.nomComplet}
                    className="w-32 h-32 rounded-full object-cover border-4 border-blue-500"
                  />
                </div>
              )}

              {/* Infos */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Nom</p>
                  <p className="text-base text-gray-900 dark:text-white">{selectedUser.nomComplet}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</p>
                  <p className="text-base text-gray-900 dark:text-white">{selectedUser.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Téléphone</p>
                  <p className="text-base text-gray-900 dark:text-white">{selectedUser.telephone || 'Non renseigné'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Rôle</p>
                  <p className="text-base text-gray-900 dark:text-white">{selectedUser.role}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Statut</p>
                  {getStatusBadge(selectedUser.statut)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Bloqué</p>
                  <p className="text-base text-gray-900 dark:text-white">{selectedUser.isBlocked ? 'Oui' : 'Non'}</p>
                </div>
                {selectedUser.commune && (
                  <>
                    <div>
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Commune</p>
                      <p className="text-base text-gray-900 dark:text-white">{selectedUser.commune.nomCommune}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">District</p>
                      <p className="text-base text-gray-900 dark:text-white">{selectedUser.commune.district?.nomDistrict}</p>
                    </div>
                  </>
                )}
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Inscrit le</p>
                  <p className="text-base text-gray-900 dark:text-white">
                    {new Date(selectedUser.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <Button onClick={() => setShowViewModal(false)}>Fermer</Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Suppression */}
      {showDeleteModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-red-600 mb-4">
              ⚠️ Supprimer l'utilisateur
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Êtes-vous sûr de vouloir supprimer <strong>{selectedUser.nomComplet}</strong> ?
              Cette action est irréversible.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Motif de suppression *
              </label>
              <textarea
                value={commentaire}
                onChange={(e) => setCommentaire(e.target.value)}
                rows={3}
                className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:text-white"
                placeholder="Expliquez pourquoi..."
                required
              />
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setShowDeleteModal(false)} className="flex-1">
                Annuler
              </Button>
              <Button
                className="flex-1 bg-red-600"
                onClick={handleDeleteSubmit}
                loading={deleteUserMutation.isPending}
              >
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Blocage */}
      {showBlockModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-orange-600 mb-4">
              🔒 Bloquer l'utilisateur
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Bloquer <strong>{selectedUser.nomComplet}</strong> ? Il ne pourra plus se connecter.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Motif du blocage *
              </label>
              <textarea
                value={commentaire}
                onChange={(e) => setCommentaire(e.target.value)}
                rows={3}
                className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:text-white"
                placeholder="Expliquez pourquoi..."
                required
              />
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setShowBlockModal(false)} className="flex-1">
                Annuler
              </Button>
              <Button
                className="flex-1 bg-orange-600"
                onClick={handleBlockSubmit}
                loading={blockUserMutation.isPending}
              >
                Bloquer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal d'approbation/rejet */}
      {showApprovalModal && selectedUser && (
        <div className="fixed -inset-10 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white  dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              {approvalAction === 'APPROVE' ? 'Approuver l\'utilisateur' : 'Rejeter l\'utilisateur'}
            </h3>

            <div className="mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Nom :</strong> {selectedUser.nomComplet}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Email :</strong> {selectedUser.email}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Commune :</strong> {selectedUser.commune?.nomCommune}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {approvalAction === 'APPROVE' ? 'Message de bienvenue (optionnel)' : 'Motif du rejet *'}
              </label>
              <textarea
                value={commentaire}
                onChange={(e) => setCommentaire(e.target.value)}
                rows={3}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder={approvalAction === 'APPROVE'
                  ? 'Message personnalisé pour l\'utilisateur...'
                  : 'Expliquez pourquoi cette inscription est rejetée...'
                }
                required={approvalAction === 'REJECT'}
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowApprovalModal(false);
                  setCommentaire('');
                }}
                className="flex-1"
              >
                Annuler
              </Button>
              <Button
                variant={approvalAction === 'APPROVE' ? 'success' : 'danger'}
                onClick={handleApprovalSubmit}
                loading={approveUserMutation.isPending || rejectUserMutation.isPending}
                className="flex-1"
              >
                {approvalAction === 'APPROVE' ? 'Approuver' : 'Rejeter'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminUtilisateurs;