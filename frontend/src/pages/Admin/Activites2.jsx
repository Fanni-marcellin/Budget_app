//pages/Admin/Activites.jsx - Interface Admin Complète (Lecture Seule) pour ACTIVITÉ

import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  Search,
  Filter,
  Eye,
  FileText,
  MapPin,
  Calendar,
  BarChart3,
  Building,
  Target,
  Activity,
  ChevronDown,
  X,
  List
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';

const AdminActivites = () => {
  const { user } = useContext(AuthContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState('');
  const [selectedActivite, setSelectedActivite] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);

  // Récupérer toutes les activités pour supervision
  const { data: activitesData, isLoading } = useQuery({
    queryKey: ['admin-activites-supervision', selectedCommune, selectedAction, selectedAnnee],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCommune) params.append('communeId', selectedCommune);
      if (selectedAction) params.append('actionId', selectedAction);
      if (selectedAnnee) params.append('annee', selectedAnnee);

      const response = await axios.get(`/api/activites/admin/supervision?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les communes pour les filtres
  const { data: communes } = useQuery({
    queryKey: ['communes'],
    queryFn: async () => {
      const response = await axios.get('/api/communes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les actions pour les filtres
  const { data: actions } = useQuery({
    queryKey: ['all-actions'],
    queryFn: async () => {
      const response = await axios.get('/api/actions/admin/supervision', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data.actions;
    }
  });

  const handleViewDetails = (activite) => {
    setSelectedActivite(activite);
    setIsDetailModalOpen(true);
  };

  const handleShowStats = () => {
    setIsStatsModalOpen(true);
  };

  // Filtrer les activités localement
  const filteredActivites = activitesData?.activites?.filter(activite => {
    const matchesSearch =
      activite.nomActivite.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activite.sourceVerification?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activite.indicateurResultats?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activite.action.programme.commune.nomCommune.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }) || [];

  const resetFilters = () => {
    setSelectedCommune('');
    setSelectedAction('');
    setSelectedAnnee('');
    setSearchTerm('');
  };

  return (
    <div className="p-7 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Supervision des Activités
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Vue d'ensemble de toutes les activités créées par les communes
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={handleShowStats}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
          >
            <BarChart3 size={18} /> Statistiques
          </Button>
        </div>
      </div>

      {/* Statistiques rapides */}
      {activitesData?.statistiques && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900">
                <Activity className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Activités</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {activitesData.statistiques.total}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
                <Building className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Communes Actives</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Object.keys(activitesData.statistiques.parCommune).length}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
                <List className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Actions Liées</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Object.keys(activitesData.statistiques.parAction).length}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900">
                <Target className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Moyenne/Commune</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Object.keys(activitesData.statistiques.parCommune).length > 0
                    ? Math.round(activitesData.statistiques.total / Object.keys(activitesData.statistiques.parCommune).length)
                    : 0
                  }
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Filtres */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={18} className="text-gray-500" />
          <span className="font-medium text-gray-900 dark:text-white">Filtres de Recherche</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {/* Recherche textuelle */}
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

          {/* Filtre par commune */}
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            value={selectedCommune}
            onChange={(e) => setSelectedCommune(e.target.value)}
          >
            <option value="">Toutes les communes</option>
            {communes?.map((commune) => (
              <option key={commune.id} value={commune.id}>
                {commune.nomCommune} ({commune.district.nomDistrict})
              </option>
            ))}
          </select>

          {/* Filtre par action */}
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

          {/* Filtre par année */}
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
        </div>

        <Button
          onClick={resetFilters}
          className="bg-gray-500 hover:bg-gray-600 text-white text-sm px-4 py-2"
        >
          Réinitialiser les filtres
        </Button>
      </Card>

      {/* Liste des activités */}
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
              Aucune activité trouvée
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              Aucune activité ne correspond à vos critères de recherche.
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Commune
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
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="text-sm text-gray-600 dark:text-gray-300 truncate" title={activite.resultatsAttendus}>
                          {activite.resultatsAttendus || 'Non définis'}
                        </p>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-blue-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {activite.action.nomAction}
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
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-purple-500" />
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {activite.action.programme.commune.nomCommune}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {activite.action.programme.commune.district.nomDistrict}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(activite)}
                        leftIcon={<Eye size={16} />}
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        Voir Détails
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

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
              {/* Informations de base */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Commune</h3>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-purple-500" />
                    <span className="dark:text-gray-300">{selectedActivite.action.programme.commune.nomCommune}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    District: {selectedActivite.action.programme.commune.district.nomDistrict}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Action</h3>
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-blue-500" />
                    <span className="dark:text-gray-300">{selectedActivite.action.nomAction}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Programme: {selectedActivite.action.programme.typeProgramme.replace(/_/g, ' ')}
                  </p>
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

                

                {/* Métadonnées */}
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                  <div className="grid grid-cols-3 gap-4 text-sm">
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

      {/* Modal Statistiques */}
      {isStatsModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Statistiques des Activités</h2>
              <button
                onClick={() => setIsStatsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>

            {activitesData?.statistiques && (
              <div className="space-y-6">
                {/* Activités par commune */}
                <div>
                  <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Activités par Commune</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {Object.entries(activitesData.statistiques.parCommune)
                      .sort(([, a], [, b]) => b - a)
                      .map(([commune, count]) => (
                        <div key={commune} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                          <span className="dark:text-gray-300">{commune}</span>
                          <span className="font-semibold text-blue-600 dark:text-blue-400">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Activités par action */}
                <div>
                  <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Activités par Action</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {Object.entries(activitesData.statistiques.parAction)
                      .sort(([, a], [, b]) => b - a)
                      .map(([action, count]) => (
                        <div key={action} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                          <span className="dark:text-gray-300 truncate">{action.length > 40 ? action.substring(0, 40) + '...' : action}</span>
                          <span className="font-semibold text-green-600 dark:text-green-400">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Activités par année */}
                <div>
                  <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Activités par Année</h3>
                  <div className="space-y-2">
                    {Object.entries(activitesData.statistiques.parAnnee)
                      .sort(([a], [b]) => b - a)
                      .map(([annee, count]) => (
                        <div key={annee} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                          <span className="dark:text-gray-300">{annee}</span>
                          <span className="font-semibold text-purple-600 dark:text-purple-400">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end mt-6">
              <Button
                onClick={() => setIsStatsModalOpen(false)}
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

export default AdminActivites;