import React, { useState, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  Search, Filter, Eye, TrendingDown, MapPin, BarChart3, Building, DollarSign, Activity, Calendar, X, ChevronDown, ChevronRight
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';

const AdminDepenses = () => {
  const { user } = useContext(AuthContext);
  const { getAccentStyles } = useContext(ThemeContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState('');
  const [selectedDepense, setSelectedDepense] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
  const [activeSection, setActiveSection] = useState('FONCTIONNEMENT');
  const [expandedComptes, setExpandedComptes] = useState({});

  const typeProgrammes = [
    { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination' },
    { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement Économique et Social' },
    { value: 'SANTE', label: 'Santé' }
  ];

  // Récupérer toutes les dépenses
  const { data: depensesData, isLoading } = useQuery({
    queryKey: ['admin-depenses-supervision', selectedCommune, selectedDistrict, activeTab, activeSection, selectedAnnee],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCommune) params.append('communeId', selectedCommune);
      if (selectedDistrict) params.append('districtId', selectedDistrict);
      if (selectedAnnee) params.append('annee', selectedAnnee);

      const response = await axios.get(`/api/depenses/admin/supervision?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les communes
  const { data: communes } = useQuery({
    queryKey: ['communes'],
    queryFn: async () => {
      const response = await axios.get('/api/communes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les districts
  const { data: districts } = useQuery({
    queryKey: ['districts'],
    queryFn: async () => {
      const response = await axios.get('/api/districts', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Filtrer et organiser
  const filteredAndGroupedDepenses = useMemo(() => {
    let filtered = depensesData?.depenses?.filter(depense => {
      if (!depense.activite) return false;

      const matchesTab = depense.activite?.action?.programme?.typeProgramme === activeTab;
      const matchesSection = depense.typeSection === activeSection;
      const matchesSearch =
        depense.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        depense.numero.toString().includes(searchTerm) ||
        depense.commune.nomCommune.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesTab && matchesSection && matchesSearch;
    }) || [];

    // Grouper par compte parent
    const grouped = {};
    filtered.forEach(depense => {
      const compteKey = depense.compteId;
      if (!grouped[compteKey]) {
        grouped[compteKey] = {
          compte: depense.compte,
          enfants: []
        };
      }
      grouped[compteKey].enfants.push(depense);
    });

    return grouped;
  }, [depensesData, activeTab, activeSection, searchTerm]);

  const handleViewDetails = (depense) => {
    setSelectedDepense(depense);
    setIsDetailModalOpen(true);
  };

  const handleShowStats = () => {
    setIsStatsModalOpen(true);
  };

  const toggleCompte = (compteId) => {
    setExpandedComptes(prev => ({
      ...prev,
      [compteId]: !prev[compteId]
    }));
  };

  const resetFilters = () => {
    setSelectedCommune('');
    setSelectedDistrict('');
    setSelectedAnnee('');
    setSearchTerm('');
  };

  // Statistiques
  const stats = useMemo(() => {
    const filtered = depensesData?.depenses?.filter(d => {
      if (!d.activite) return false;
      return d.activite?.action?.programme?.typeProgramme === activeTab &&
        d.typeSection === activeSection;
    }) || [];

    return {
      total: filtered.length,
      communes: new Set(filtered.map(d => d.communeId)).size,
      totalCompteAdmin: filtered.reduce((sum, d) => sum + d.compteAdministratif, 0),
      totalBudget: filtered.reduce((sum, d) => sum + d.budgetPrevisionnel, 0),
      avecActivite: filtered.filter(d => d.activiteId).length
    };
  }, [depensesData, activeTab, activeSection]);

  return (
    <div className="p-7 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Supervision des Dépenses
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Vue d'ensemble de toutes les dépenses par programme
          </p>
        </div>
        <Button
          onClick={handleShowStats}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
        >
          <BarChart3 size={18} /> Statistiques
        </Button>
      </div>

      {/* Onglets Type de Programme */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-1">
          {typeProgrammes.map((type) => (
            <button
              key={type.value}
              onClick={() => setActiveTab(type.value)}
              className={`px-6 py-3 text-sm font-medium transition-all relative ${activeTab === type.value
                  ? 'text-gray-900 dark:text-white'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
            >
              {type.label}
              {activeTab === type.value && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full transition-all"
                  style={getAccentStyles('background')}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Titre dynamique */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          {typeProgrammes.find(t => t.value === activeTab)?.label}
        </h2>
      </div>

      {/* Boutons Section */}
      <div className="flex justify-center gap-4">
        <button
          onClick={() => setActiveSection('FONCTIONNEMENT')}
          className={`px-8 py-3 rounded-lg font-medium transition-all ${activeSection === 'FONCTIONNEMENT'
              ? 'text-white shadow-lg'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          style={activeSection === 'FONCTIONNEMENT' ? getAccentStyles('background') : {}}
        >
          FONCTIONNEMENT
        </button>
        <button
          onClick={() => setActiveSection('INVESTISSEMENT')}
          className={`px-8 py-3 rounded-lg font-medium transition-all ${activeSection === 'INVESTISSEMENT'
              ? 'text-white shadow-lg'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          style={activeSection === 'INVESTISSEMENT' ? getAccentStyles('background') : {}}
        >
          INVESTISSEMENT
        </button>
      </div>

      {/* Statistiques */}
      {depensesData?.statistiques && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-red-100 dark:bg-red-900">
                <TrendingDown className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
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
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.communes}</p>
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
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.avecActivite}</p>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
                <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">C. Admin</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(stats.totalCompteAdmin)}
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
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Budget</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(stats.totalBudget)}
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
          <span className="font-medium text-gray-900 dark:text-white">Filtres</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher..."
              className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
          </div>
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
          >
            <option value="">Tous les districts</option>
            {districts?.map((district) => (
              <option key={district.id} value={district.id}>{district.nomDistrict}</option>
            ))}
          </select>
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
            value={selectedCommune}
            onChange={(e) => setSelectedCommune(e.target.value)}
          >
            <option value="">Toutes les communes</option>
            {communes?.map((commune) => (
              <option key={commune.id} value={commune.id}>
                {commune.nomCommune}
              </option>
            ))}
          </select>
          <select
            className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
            value={selectedAnnee}
            onChange={(e) => setSelectedAnnee(e.target.value)}
          >
            <option value="">Toutes les années</option>
            {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
        <Button onClick={resetFilters} className="bg-gray-500 hover:bg-gray-600 text-white text-sm px-4 py-2">
          Réinitialiser
        </Button>
      </Card>

      {/* Tableau */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          </div>
        ) : Object.keys(filteredAndGroupedDepenses).length === 0 ? (
          <div className="p-8 text-center">
            <TrendingDown className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              Aucune dépense trouvée
            </h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {Object.entries(filteredAndGroupedDepenses).map(([compteId, groupe]) => (
              <div key={compteId} className="border-b border-gray-200 dark:border-gray-700 last:border-0">
                <div
                  className="bg-gray-100 dark:bg-gray-800 p-4 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700"
                  onClick={() => toggleCompte(compteId)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {expandedComptes[compteId] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                      <span className="font-bold text-lg">{groupe.compte.numero}</span>
                      <span className="ml-3">{groupe.compte.nomCategorie}</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {groupe.enfants.length} dépense{groupe.enfants.length > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                {expandedComptes[compteId] && (
                  <table className="min-w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800/50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Numéro</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Libellé</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Commune</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">C. Admin</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Budget</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Activité</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Année</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {groupe.enfants.map((depense) => (
                        <tr key={depense.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-bold">{depense.numero}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm">{depense.libelle}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <MapPin size={16} className="text-purple-500" />
                              <span className="text-sm">{depense.commune.nomCommune}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium">
                              {new Intl.NumberFormat('fr-FR').format(depense.compteAdministratif)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium">
                              {new Intl.NumberFormat('fr-FR').format(depense.budgetPrevisionnel)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {depense.activite ? (
                              <span className="text-sm truncate max-w-32 inline-block">
                                {depense.activite.nomActivite}
                              </span>
                            ) : (
                              <span className="text-sm text-gray-400">Aucune</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Calendar size={16} className="text-green-500" />
                              <span className="text-sm">{depense.annee}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <Button
                              size="sm"
                              onClick={() => handleViewDetails(depense)}
                              className="bg-blue-500 hover:bg-blue-600 text-white"
                            >
                              <Eye size={16} />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ))}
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
                  <span className={`px-3 py-1 inline-flex text-sm font-medium rounded-full ${selectedDepense.typeSection === 'FONCTIONNEMENT'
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