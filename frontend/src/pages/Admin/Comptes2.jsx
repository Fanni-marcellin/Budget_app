//pages/Admin/Comptes.jsx - Interface Admin Complète (Lecture Seule) pour COMPTES
import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  Search,
  Filter,
  Eye,
  FileBarChart,
  MapPin,
  BarChart3,
  Building,
  TrendingUp,
  TrendingDown,
  X,
  Users,
  Activity
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';

const AdminComptes = () => {
  const { user } = useContext(AuthContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedCompte, setSelectedCompte] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);

  // Récupérer tous les comptes pour supervision
  const { data: comptesData, isLoading } = useQuery({
    queryKey: ['admin-comptes-supervision', selectedCommune, selectedDistrict, selectedType],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCommune) params.append('communeId', selectedCommune);
      if (selectedDistrict) params.append('districtId', selectedDistrict);
      if (selectedType) params.append('typeCompte', selectedType);

      const response = await axios.get(`/api/comptes/admin/supervision?${params.toString()}`, {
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

  // Récupérer les districts pour les filtres
  const { data: districts } = useQuery({
    queryKey: ['districts'],
    queryFn: async () => {
      const response = await axios.get('/api/districts', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  const handleViewDetails = (compte) => {
    setSelectedCompte(compte);
    setIsDetailModalOpen(true);
  };

  const handleShowStats = () => {
    setIsStatsModalOpen(true);
  };

  // Filtrer les comptes localement
  const filteredComptes = comptesData?.comptes?.filter(compte => {
    const matchesSearch =
      compte.nomCategorie.toLowerCase().includes(searchTerm.toLowerCase()) ||
      compte.numero.toString().includes(searchTerm) ||
      compte.commune.nomCommune.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }) || [];

  const resetFilters = () => {
    setSelectedCommune('');
    setSelectedDistrict('');
    setSelectedType('');
    setSearchTerm('');
  };

  return (
    <div className="p-7 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Supervision des Comptes
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Vue d'ensemble de tous les comptes créés par les communes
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
      {comptesData?.statistiques && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900">
                <FileBarChart className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Comptes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {comptesData.statistiques.total}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
                <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Recettes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {comptesData.statistiques.parType.RECETTE}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-red-100 dark:bg-red-900">
                <TrendingDown className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Dépenses</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {comptesData.statistiques.parType.DEPENSE}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
                <Building className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Communes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Object.keys(comptesData.statistiques.parCommune).length}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900">
                <Activity className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Éléments</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {comptesData.statistiques.totalRecettes + comptesData.statistiques.totalDepenses}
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
          {/* Recherche textuelle */}
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher comptes..."
              className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
          </div>

          {/* Filtre par district */}
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
          >
            <option value="">Tous les districts</option>
            {districts?.map((district) => (
              <option key={district.id} value={district.id}>
                {district.nomDistrict}
              </option>
            ))}
          </select>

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

          {/* Filtre par type */}
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="">Tous les types</option>
            <option value="RECETTE">Recettes</option>
            <option value="DEPENSE">Dépenses</option>
          </select>

          <Button
            onClick={resetFilters}
            className="bg-gray-500 hover:bg-gray-600 text-white text-sm px-4 py-2"
          >
            Réinitialiser les filtres
          </Button>
        </div>
      </Card>

      {/* Liste des comptes */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
          </div>
        ) : filteredComptes.length === 0 ? (
          <div className="p-8 text-center">
            <FileBarChart className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              Aucun compte trouvé
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              Aucun compte ne correspond à vos critères de recherche.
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
                    Nom Catégorie
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Commune
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Recettes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Dépenses
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredComptes.map((compte) => (
                  <tr key={compte.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                        {compte.numero}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {compte.nomCategorie}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {compte.typeCompte === 'RECETTE' ? (
                          <TrendingUp size={16} className="text-green-500" />
                        ) : (
                          <TrendingDown size={16} className="text-red-500" />
                        )}
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          compte.typeCompte === 'RECETTE'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}>
                          {compte.typeCompte}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-purple-500" />
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {compte.commune.nomCommune}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {compte.commune.district.nomDistrict}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {compte._count.recettes}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                        {compte._count.depenses}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(compte)}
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

      {/* Modal Détails Compte */}
      {isDetailModalOpen && selectedCompte && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Détails du Compte: {selectedCompte.numero} - {selectedCompte.nomCategorie}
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
                    <span className="dark:text-gray-300">{selectedCompte.commune.nomCommune}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    District: {selectedCompte.commune.district.nomDistrict}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Type de Compte</h3>
                  <div className="flex items-center gap-2">
                    {selectedCompte.typeCompte === 'RECETTE' ? (
                      <TrendingUp size={20} className="text-green-500" />
                    ) : (
                      <TrendingDown size={20} className="text-red-500" />
                    )}
                    <span className="font-medium">{selectedCompte.typeCompte}</span>
                  </div>
                </div>
              </div>

              {/* Informations principales */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Numéro</h3>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{selectedCompte.numero}</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Recettes</h3>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {selectedCompte._count.recettes}
                  </p>
                  <p className="text-sm text-green-700 dark:text-green-300">éléments associés</p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-red-800 dark:text-red-300">Dépenses</h3>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {selectedCompte._count.depenses}
                  </p>
                  <p className="text-sm text-red-700 dark:text-red-300">éléments associés</p>
                </div>
              </div>

              {/* Catégorie */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-yellow-800 dark:text-yellow-300">Nom de la Catégorie</h3>
                <p className="text-gray-700 dark:text-gray-300 text-lg">{selectedCompte.nomCategorie}</p>
              </div>

              {/* Règles de numérotation */}
              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Règles de Numérotation</h3>
                <p className="text-purple-700 dark:text-purple-300 text-sm">
                  Les {selectedCompte.typeCompte === 'RECETTE' ? 'recettes' : 'dépenses'} de ce compte 
                  doivent avoir des numéros commençant par <strong>{selectedCompte.numero}</strong>
                </p>
                <div className="mt-2 text-xs text-purple-600 dark:text-purple-400">
                  <p>Exemples valides : {selectedCompte.numero}1, {selectedCompte.numero}01, {selectedCompte.numero}25, {selectedCompte.numero}125</p>
                </div>
              </div>

              {/* Métadonnées */}
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Créé le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedCompte.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Modifié le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedCompte.updatedAt).toLocaleDateString('fr-FR')}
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

      {/* Modal Statistiques */}
      {isStatsModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Statistiques des Comptes</h2>
              <button
                onClick={() => setIsStatsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>
            {comptesData?.statistiques && (
              <div className="space-y-6">
                {/* Vue d'ensemble */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {comptesData.statistiques.total}
                    </p>
                    <p className="text-blue-800 dark:text-blue-300 text-sm">Total Comptes</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {comptesData.statistiques.parType.RECETTE}
                    </p>
                    <p className="text-green-800 dark:text-green-300 text-sm">Recettes</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                      {comptesData.statistiques.parType.DEPENSE}
                    </p>
                    <p className="text-red-800 dark:text-red-300 text-sm">Dépenses</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {comptesData.statistiques.totalRecettes + comptesData.statistiques.totalDepenses}
                    </p>
                    <p className="text-purple-800 dark:text-purple-300 text-sm">Éléments</p>
                  </div>
                </div>

                {/* Comptes par commune */}
                <div>
                  <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Comptes par Commune</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {Object.entries(comptesData.statistiques.parCommune)
                      .sort(([, a], [, b]) => b - a)
                      .map(([commune, count]) => (
                        <div key={commune} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                          <span className="dark:text-gray-300">{commune}</span>
                          <span className="font-semibold text-blue-600 dark:text-blue-400">{count}</span>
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

export default AdminComptes;