//pages/Admin/Recettes.jsx - Interface Admin Complète (Lecture Seule) pour RECETTES
import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  Search,
  Filter,
  Eye,
  TrendingUp,
  MapPin,
  BarChart3,
  Building,
  DollarSign,
  Calendar,
  X,
  FileText
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';

const AdminRecettes = () => {
  const { user } = useContext(AuthContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedCompte, setSelectedCompte] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState('');
  const [selectedRecette, setSelectedRecette] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);

  // Récupérer toutes les recettes pour supervision
  const { data: recettesData, isLoading } = useQuery({
    queryKey: ['admin-recettes-supervision', selectedCommune, selectedDistrict, selectedCompte, selectedSection, selectedAnnee],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCommune) params.append('communeId', selectedCommune);
      if (selectedDistrict) params.append('districtId', selectedDistrict);
      if (selectedCompte) params.append('compteId', selectedCompte);
      if (selectedSection) params.append('typeSection', selectedSection);
      if (selectedAnnee) params.append('annee', selectedAnnee);

      const response = await axios.get(`/api/recettes/admin/supervision?${params.toString()}`, {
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

  // Récupérer tous les comptes de recette pour les filtres
  const { data: comptes } = useQuery({
    queryKey: ['all-comptes-recettes'],
    queryFn: async () => {
      const response = await axios.get('/api/comptes/admin/supervision?typeCompte=RECETTE', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data.comptes;
    }
  });

  const handleViewDetails = (recette) => {
    setSelectedRecette(recette);
    setIsDetailModalOpen(true);
  };

  const handleShowStats = () => {
    setIsStatsModalOpen(true);
  };

  // Filtrer les recettes localement
  const filteredRecettes = recettesData?.recettes?.filter(recette => {
    const matchesSearch =
      recette.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recette.numero.toString().includes(searchTerm) ||
      recette.commune.nomCommune.toLowerCase().includes(searchTerm.toLowerCase());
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
            Supervision des Recettes
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Vue d'ensemble de toutes les recettes créées par les communes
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
      {recettesData?.statistiques && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
                <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Recettes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {recettesData.statistiques.total}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900">
                <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Fonctionnement</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {recettesData.statistiques.parType.FONCTIONNEMENT}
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
                  {recettesData.statistiques.parType.INVESTISSEMENT}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900">
                <Building className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Communes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Object.keys(recettesData.statistiques.parCommune).length}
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
                  {new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(recettesData.statistiques.montants.totalBudget)}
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

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
          {/* Recherche textuelle */}
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher recettes..."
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
        </div>

        <Button
          onClick={resetFilters}
          className="bg-gray-500 hover:bg-gray-600 text-white text-sm px-4 py-2"
        >
          Réinitialiser les filtres
        </Button>
      </Card>

      {/* Liste des recettes */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
          </div>
        ) : filteredRecettes.length === 0 ? (
          <div className="p-8 text-center">
            <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              Aucune recette trouvée
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              Aucune recette ne correspond à vos critères de recherche.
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
                    Année
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredRecettes.map((recette) => (
                  <tr key={recette.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-green-600 dark:text-green-400">
                        {recette.numero}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 dark:text-white max-w-xs truncate" title={recette.libelle}>
                        {recette.libelle}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        {recette.compte.numero} - {recette.compte.nomCategorie}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(recette.compteAdministratif)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(recette.budget)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${recette.typeSection === 'FONCTIONNEMENT'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                        }`}>
                        {recette.typeSection}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-purple-500" />
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {recette.commune.nomCommune}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {recette.commune.district.nomDistrict}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-green-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {recette.annee}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(recette)}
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

      {/* Modal Détails Recette */}
      {isDetailModalOpen && selectedRecette && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-5xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Détails de la Recette: {selectedRecette.numero} - {selectedRecette.libelle}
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
                    <span className="dark:text-gray-300">{selectedRecette.commune.nomCommune}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    District: {selectedRecette.commune.district.nomDistrict}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Compte Parent</h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {selectedRecette.compte.numero} - {selectedRecette.compte.nomCategorie}
                  </p>
                </div>
              </div>

              {/* Numéro et libellé */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-green-800 dark:text-green-300">Numéro</h3>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">{selectedRecette.numero}</p>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Libellé</h3>
                  <p className="text-gray-700 dark:text-gray-300">{selectedRecette.libelle}</p>
                </div>
              </div>

              {/* Montants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Compte Administratif</h3>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(selectedRecette.compteAdministratif)}
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Budget</h3>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(selectedRecette.budget)}
                  </p>
                </div>
              </div>

              {/* Informations complémentaires */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Type de Section</h3>
                  <span className={`px-3 py-1 inline-flex text-sm font-medium rounded-full ${selectedRecette.typeSection === 'FONCTIONNEMENT'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                    }`}>
                    {selectedRecette.typeSection}
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Année</h3>
                  <p className="text-lg font-medium">{selectedRecette.annee}</p>
                </div>
              </div>

              {/* Métadonnées */}
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Informations</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Créée le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedRecette.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Modifiée le:</span>
                    <p className="font-medium dark:text-gray-300">
                      {new Date(selectedRecette.updatedAt).toLocaleDateString('fr-FR')}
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
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Statistiques des Recettes</h2>
              <button
                onClick={() => setIsStatsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>
            {recettesData?.statistiques && (
              <div className="space-y-6">
                {/* Vue d'ensemble */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {recettesData.statistiques.total}
                    </p>
                    <p className="text-green-800 dark:text-green-300 text-sm">Total Recettes</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {recettesData.statistiques.parType.FONCTIONNEMENT}
                    </p>
                    <p className="text-blue-800 dark:text-blue-300 text-sm">Fonctionnement</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {recettesData.statistiques.parType.INVESTISSEMENT}
                    </p>
                    <p className="text-purple-800 dark:text-purple-300 text-sm">Investissement</p>
                  </div>
                </div>

                {/* Montants globaux */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-300">Compte Administratif Total</h3>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(recettesData.statistiques.montants.totalCompteAdministratif)}
                    </p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 text-purple-800 dark:text-purple-300">Budget Total</h3>
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(recettesData.statistiques.montants.totalBudget)}
                    </p>
                  </div>
                </div>

                {/* Recettes par commune */}
                <div>
                  <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">Recettes par Commune</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {Object.entries(recettesData.statistiques.parCommune)
                      .sort(([, a], [, b]) => b - a)
                      .map(([commune, count]) => (
                        <div key={commune} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                          <span className="dark:text-gray-300">{commune}</span>
                          <span className="font-semibold text-green-600 dark:text-green-400">{count}</span>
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

export default AdminRecettes;