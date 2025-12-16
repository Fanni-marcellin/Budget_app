//pages/Admin/Depenses.jsx - Interface Admin Complète (Lecture Seule) pour DÉPENSES
import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  Search,
  Filter,
  Eye,
  TrendingDown,
  MapPin,
  BarChart3,
  Building,
  DollarSign,
  Activity,
  Calendar,
  X,
  FileText
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';

const AdminDepenses = () => {
  const { user } = useContext(AuthContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedCompte, setSelectedCompte] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState('');
  const [selectedDepense, setSelectedDepense] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);

  // Récupérer toutes les dépenses pour supervision
  const { data: depensesData, isLoading } = useQuery({
    queryKey: ['admin-depenses-supervision', selectedCommune, selectedDistrict, selectedCompte, selectedSection, selectedAnnee],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCommune) params.append('communeId', selectedCommune);
      if (selectedDistrict) params.append('districtId', selectedDistrict);
      if (selectedCompte) params.append('compteId', selectedCompte);
      if (selectedSection) params.append('typeSection', selectedSection);
      if (selectedAnnee) params.append('annee', selectedAnnee);

      const response = await axios.get(`/api/depenses/admin/supervision?${params.toString()}`, {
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

  // Récupérer tous les comptes de dépense pour les filtres
  const { data: comptes } = useQuery({
    queryKey: ['all-comptes-depenses'],
    queryFn: async () => {
      const response = await axios.get('/api/comptes/admin/supervision?typeCompte=DEPENSE', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data.comptes;
    }
  });

  const handleViewDetails = (depense) => {
    setSelectedDepense(depense);
    setIsDetailModalOpen(true);
  };

  const handleShowStats = () => {
    setIsStatsModalOpen(true);
  };

  // Filtrer les dépenses localement
  const filteredDepenses = depensesData?.depenses?.filter(depense => {
    const matchesSearch =
      depense.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      depense.numero.toString().includes(searchTerm) ||
      depense.commune.nomCommune.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }) || [];

  const resetFilters = () => {
    setSelectedCommune('');
    setSelectedDistrict('');
    setSelectedCompte('');
    setSelectedSection('');
    setSelectedAnnee('');
    setSearchTerm('');
  };

  return (
    <div className="p-7 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Supervision des Dépenses
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Vue d'ensemble de toutes les dépenses créées par les communes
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
      {depensesData?.statistiques && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-red-100 dark:bg-red-900">
                <TrendingDown className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {depensesData.statistiques.total}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
                <FileText className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Fonctionnement</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {depensesData.statistiques.parType.FONCTIONNEMENT}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
                <FileText className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Investissement</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {depensesData.statistiques.parType.INVESTISSEMENT}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900">
                <Building className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Communes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Object.keys(depensesData.statistiques.parCommune).length}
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
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Avec Activité</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {depensesData.statistiques.avecActivite}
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
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Budget</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(depensesData.statistiques.montants.totalBudgetPrevisionnel)}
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

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-4 mb-4">
          {/* Recherche textuelle */}
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher dépenses..."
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

          {/* Filtre par compte */}
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            value={selectedCompte}
            onChange={(e) => setSelectedCompte(e.target.value)}
          >
            <option value="">Tous les comptes</option>
            {comptes?.map((compte) => (
              <option key={compte.id} value={compte.id}>
                {compte.numero} - {compte.nomCategorie}
              </option>
            ))}
          </select>

          {/* Filtre par section */}
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
          >
            <option value="">Toutes les sections</option>
            <option value="FONCTIONNEMENT">Fonctionnement</option>
            <option value="INVESTISSEMENT">Investissement</option>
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

          <Button
            onClick={resetFilters}
            className="bg-gray-500 hover:bg-gray-600 text-white text-sm px-4 py-2"
          >
            Réinitialiser
          </Button>
        </div>
      </Card>

      {/* Liste des dépenses */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
          </div>
        ) : filteredDepenses.length === 0 ? (
          <div className="p-8 text-center">
            <TrendingDown className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              Aucune dépense trouvée
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              Aucune dépense ne correspond à vos critères de recherche.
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
                    Libellé
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Compte
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    C. Admin
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Budget
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Section
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Commune
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Activité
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
                {filteredDepenses.map((depense) => (
                  <tr key={depense.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-red-600 dark:text-red-400">
                        {depense.numero}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 dark:text-white max-w-xs truncate" title={depense.libelle}>
                        {depense.libelle}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        {depense.compte.numero} - {depense.compte.nomCategorie}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(depense.compteAdministratif)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(depense.budgetPrevisionnel)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        depense.typeSection === 'FONCTIONNEMENT'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                      }`}>
                        {depense.typeSection}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-purple-500" />
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {depense.commune.nomCommune}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {depense.commune.district.nomDistrict}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {depense.activite ? (
                        <div className="flex items-center gap-2">
                          <Activity size={16} className="text-blue-500" />
                          <span className="text-sm text-gray-600 dark:text-gray-300 truncate max-w-32" title={depense.activite.nomActivite}>
                            {depense.activite.nomActivite}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Aucune</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-green-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {depense.annee}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(depense)}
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

      {/* Modal Détails Dépense */}
      {isDetailModalOpen && selectedDepense && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-5xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Détails de la Dépense: {selectedDepense.numero} - {selectedDepense.libelle}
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
                    <span className="dark:text-gray-300">{selectedDepense.commune.nomCommune}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    District: {selectedDepense.commune.district.nomDistrict}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Compte Parent</h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {selectedDepense.compte.numero} - {selectedDepense.compte.nomCategorie}
                  </p>
                </div>
              </div>

              {/* Numéro et libellé */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-red-800 dark:text-red-300">Numéro</h3>
                  <p className="text-3xl font-bold text-red-600 dark:text-red-400">{selectedDepense.numero}</p>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Libellé</h3>
                  <p className="text-gray-700 dark:text-gray-300">{selectedDepense.libelle}</p>
                </div>
              </div>

              {/* Montants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Compte Administratif</h3>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(selectedDepense.compteAdministratif)}
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Budget Prévisionnel</h3>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(selectedDepense.budgetPrevisionnel)}
                  </p>
                </div>
              </div>

              {/* Informations complémentaires */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Type de Section</h3>
                  <span className={`px-3 py-1 inline-flex text-sm font-medium rounded-full ${
                    selectedDepense.typeSection === 'FONCTIONNEMENT'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                  }`}>
                    {selectedDepense.typeSection}
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Année</h3>
                  <p className="text-lg font-medium">{selectedDepense.annee}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Activité Liée</h3>
                  {selectedDepense.activite ? (
                    <div>
                      <p className="font-medium text-blue-600 dark:text-blue-400">{selectedDepense.activite.nomActivite}</p>
                      <p className="text-xs text-gray-500 mt-1">Action: {selectedDepense.activite.action?.nomAction}</p>
                    </div>
                  ) : (
                    <p className="text-gray-500">Aucune activité liée</p>
                  )}
                </div>
              </div>

              {/* Métadonnées */}
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Créée le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedDepense.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Modifiée le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedDepense.updatedAt).toLocaleDateString('fr-FR')}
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
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Statistiques des Dépenses</h2>
              <button
                onClick={() => setIsStatsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>
            {depensesData?.statistiques && (
              <div className="space-y-6">
                {/* Vue d'ensemble */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                      {depensesData.statistiques.total}
                    </p>
                    <p className="text-red-800 dark:text-red-300 text-sm">Total Dépenses</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {depensesData.statistiques.parType.FONCTIONNEMENT}
                    </p>
                    <p className="text-green-800 dark:text-green-300 text-sm">Fonctionnement</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {depensesData.statistiques.parType.INVESTISSEMENT}
                    </p>
                    <p className="text-purple-800 dark:text-purple-300 text-sm">Investissement</p>
                  </div>
                  <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                      {depensesData.statistiques.avecActivite}
                    </p>
                    <p className="text-orange-800 dark:text-orange-300 text-sm">Avec Activité</p>
                  </div>
                </div>

                {/* Montants globaux */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Compte Administratif Total</h3>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(depensesData.statistiques.montants.totalCompteAdministratif)}
                    </p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Budget Prévisionnel Total</h3>
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(depensesData.statistiques.montants.totalBudgetPrevisionnel)}
                    </p>
                  </div>
                </div>

                {/* Dépenses par commune */}
                <div>
                  <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Dépenses par Commune</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {Object.entries(depensesData.statistiques.parCommune)
                      .sort(([, a], [, b]) => b - a)
                      .map(([commune, count]) => (
                        <div key={commune} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                          <span className="dark:text-gray-300">{commune}</span>
                          <span className="font-semibold text-red-600 dark:text-red-400">{count}</span>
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

export default AdminDepenses;