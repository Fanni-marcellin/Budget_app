// frontend/src/pages/Admin/Rapports.jsx
import React, { useState, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Download, Calendar, FileText, MapPin, BarChart3, X } from 'lucide-react';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const AdminRapports = () => {
  const { user } = useContext(AuthContext);
  const [selectedAnnee, setSelectedAnnee] = useState(new Date().getFullYear().toString());
  const [selectedCommune, setSelectedCommune] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const itemsPerPage = 15;

  // Récupérer les années disponibles
  const { data: yearsData } = useQuery({
    queryKey: ['rapport-years-admin'],
    queryFn: async () => {
      const response = await axios.get('/api/rapports/years', {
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

  // Récupérer les rapports avec statistiques - CORRECTION ICI
  const { data: rapportsData, isLoading } = useQuery({
    queryKey: ['rapports-admin', selectedAnnee, selectedCommune],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedAnnee) params.append('annee', selectedAnnee);
      if (selectedCommune) params.append('communeId', selectedCommune);

      // CORRECTION: Enlever tous les espaces dans l'URL
      const response = await axios.get(`/api/rapports/admin/supervision?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    enabled: !!selectedCommune
  });

  // Fonction pour détecter les fusions de cellules
  const calculateMerges = (data) => {
    const merges = {
      programme: [],
      action: []
    };

    let currentProgrammeId = null;
    let programmeStartIndex = 0;
    let currentActionId = null;
    let actionStartIndex = 0;

    data.forEach((item, index) => {
      if (item.programmeId !== currentProgrammeId) {
        if (currentProgrammeId !== null && index > programmeStartIndex) {
          merges.programme.push({
            start: programmeStartIndex,
            end: index - 1,
            count: index - programmeStartIndex
          });
        }
        currentProgrammeId = item.programmeId;
        programmeStartIndex = index;
      }

      if (item.actionId !== currentActionId) {
        if (currentActionId !== null && index > actionStartIndex) {
          merges.action.push({
            start: actionStartIndex,
            end: index - 1,
            count: index - actionStartIndex
          });
        }
        currentActionId = item.actionId;
        actionStartIndex = index;
      }

      if (index === data.length - 1) {
        merges.programme.push({
          start: programmeStartIndex,
          end: index,
          count: index - programmeStartIndex + 1
        });
        merges.action.push({
          start: actionStartIndex,
          end: index,
          count: index - actionStartIndex + 1
        });
      }
    });

    return merges;
  };

  // Pagination et fusion
  const { paginatedData, totalPages, totalItems, merges } = useMemo(() => {
    if (!rapportsData?.rapports) return { paginatedData: [], totalPages: 0, totalItems: 0, merges: {} };

    const filtered = rapportsData.rapports;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginated = filtered.slice(startIndex, endIndex);
    const pages = Math.ceil(filtered.length / itemsPerPage);

    const pageMerges = calculateMerges(paginated);

    return {
      paginatedData: paginated,
      totalPages: pages,
      totalItems: filtered.length,
      merges: pageMerges
    };
  }, [rapportsData, currentPage, itemsPerPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleExport = async () => {
    {/*if (!selectedAnnee) {
      toast.error('Veuillez sélectionner une année');
      return;
    }*/}

    if (!selectedCommune) {
      toast.error('Veuillez sélectionner une commune');
      return;
    }

    setIsExporting(true);
    try {
      const params = new URLSearchParams();
      params.append('annee', selectedAnnee);
      params.append('communeId', selectedCommune);

      // CORRECTION: Enlever tous les espaces dans l'URL
      const response = await axios.get(`/api/rapports/export?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        responseType: 'blob'
      });

      const communeName = communes?.find(c => c.id === selectedCommune)?.nomCommune || 'Commune';
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Cadre_Logique_${selectedAnnee}_${communeName.replace(/\s+/g, '_')}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Export Excel réussi !');
    } catch (error) {
      console.error('Erreur export:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de l\'export');
    } finally {
      setIsExporting(false);
    }
  };

  const resetFilters = () => {
    setSelectedAnnee(new Date().getFullYear().toString());
    setSelectedCommune('');
    setCurrentPage(1);
  };

  const shouldRenderCell = (index, mergeArray) => {
    const merge = mergeArray.find(m => index >= m.start && index <= m.end);
    return !merge || index === merge.start;
  };

  const getRowSpan = (index, mergeArray) => {
    const merge = mergeArray.find(m => index === m.start);
    return merge ? merge.count : 1;
  };

  // Récupérer le nom de la commune sélectionnée
  const selectedCommuneName = communes?.find(c => c.id === selectedCommune)?.nomCommune || '';

  return (
    <>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        .merged-cell {
          vertical-align: middle;
        }
      `}</style>

      <div className="p-4 sm:p-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-6 gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold dark:text-white">
              Document de Performance ( Cadre Logique )
            </h1>
            <p className="ml-2 text-gray-500 dark:text-gray-400 text-md font-bold mt-4 -mb-4">
              Vue d'ensemble de tous les programmes, actions et activités exécuter chaque année
            </p>
          </div>
          <Button
            onClick={() => setIsStatsModalOpen(true)}
            disabled={!selectedAnnee || !selectedCommune}
            className={`flex items-center gap-2 ${selectedAnnee && selectedCommune
              ? 'bg-purple-600 hover:bg-purple-700'
              : 'bg-purple-500 cursor-not-allowed'
              } text-white`}
          >
            <BarChart3 size={18} /> Statistiques
          </Button>
        </div>

        {/* Filtres - Style amélioré */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 mb-6 border border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            {/* Filtre Année */}
            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center gap-2">
                <Calendar className="text-primary-600" size={20} />
                <input
                  type="number"
                  placeholder="Année (ex: 2025)"
                  min="2000"
                  max="2100"
                  value={selectedAnnee}
                  onChange={(e) => {
                    setSelectedAnnee(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="p-3 border border-gray-300 rounded-lg dark:bg-slate-900 dark:border-gray-600 
      dark:text-white focus:ring-2 focus:ring-primary-500 transition-all w-40 text-sm"
                />
              </div>
            </div>

            {/* Filtre Commune */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <MapPin className="inline mr-2" size={16} />
                Commune
              </label>
              <select
                value={selectedCommune}
                onChange={(e) => {
                  setSelectedCommune(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full p-3 border border-gray-300 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                  dark:text-white focus:ring-2 focus:ring-purple-500 transition-all text-sm"
              >
                <option value="">Sélectionner une commune</option>
                {communes?.map((commune) => (
                  <option key={commune.id} value={commune.id}>
                    {commune.nomCommune}
                  </option>
                ))}
              </select>
            </div>

            {/* Boutons d'action */}
            <div className="flex gap-2 md:mt-7">
              <Button
                onClick={resetFilters}
                className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-4"
              >
                <X size={18} />
                Réinitialiser
              </Button>

              <Button
                onClick={handleExport}
                disabled={!selectedAnnee || !selectedCommune || isExporting}
                className={`flex items-center gap-2 ${selectedAnnee && selectedCommune && !isExporting
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-gray-400 cursor-not-allowed'
                  } text-white px-4`}
              >
                <Download size={18} />
                {isExporting ? 'Export...' : 'Exporter vers Excel'}
              </Button>
            </div>
          </div>
        </div>

        {/* Message si pas de commune sélectionnée */}
        {!selectedCommune && (
          <div className="bg-orange-50 dark:bg-orange-900/20 border-l-4 border-orange-500 p-6 rounded-lg mb-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <MapPin className="text-orange-600 dark:text-orange-400" size={24} />
              <div>
                <h3 className="font-semibold text-orange-800 dark:text-orange-300 text-lg">
                  Sélection de commune requise
                </h3>
                <p className="text-orange-700 dark:text-orange-400 text-sm mt-1">
                  Veuillez sélectionner une commune dans le filtre ci-dessus pour afficher son cadre logique.
                  Les données de chaque commune sont consultables individuellement.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Affichage de la commune sélectionnée */}
        {selectedCommune && selectedCommuneName && (
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-l-4 border-blue-500 p-4 rounded-r-lg mb-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <MapPin className="text-blue-600 dark:text-blue-400" size={20} />
              <p className="text-blue-800 dark:text-blue-300 font-medium">
                Affichage des données pour : <span className="font-bold">{selectedCommuneName}</span> - Année {selectedAnnee}
              </p>
            </div>
          </div>
        )}

        {/* Table */}
        {selectedCommune && (
          <>
            {isLoading ? (
              <div className="flex flex-col justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                <p className="text-gray-600 dark:text-gray-400">Chargement des données...</p>
              </div>
            ) : paginatedData.length === 0 ? (
              <div className="bg-gray-50 dark:bg-slate-900 rounded-lg p-12 text-center">
                <FileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Aucune donnée disponible
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Aucun programme trouvé pour cette commune et cette année.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                  <table className="min-w-full border-collapse">
                    <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                      <tr>
                        <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                          Programme
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                          Objectif Global
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                          Indicateur d'Impact
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                          Actions
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                          Objectifs Spécifiques
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                          Indicateur d'Effet
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                          Activités
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                          Résultats Attendus
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider">
                          Indicateur de Résultats
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-950">
                      {paginatedData.map((item, index) => (
                        <tr
                          key={`${item.programmeId}-${item.actionId}-${item.activiteId}-${index}`}
                          className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors"
                        >
                          {shouldRenderCell(index, merges.programme) && (
                            <td
                              rowSpan={getRowSpan(index, merges.programme)}
                              className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell bg-blue-50 dark:bg-blue-900/20 font-semibold"
                            >
                              {item.typeProgramme.replace(/_/g, ' ')}
                            </td>
                          )}

                          {shouldRenderCell(index, merges.programme) && (
                            <td
                              rowSpan={getRowSpan(index, merges.programme)}
                              className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                            >
                              {item.objectifGlobal || '-'}
                            </td>
                          )}

                          {shouldRenderCell(index, merges.programme) && (
                            <td
                              rowSpan={getRowSpan(index, merges.programme)}
                              className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                            >
                              {item.indicateurImpact || '-'}
                            </td>
                          )}

                          {shouldRenderCell(index, merges.action) && (
                            <td
                              rowSpan={getRowSpan(index, merges.action)}
                              className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell bg-green-50 dark:bg-green-900/20 font-medium"
                            >
                              {item.nomAction || '-'}
                            </td>
                          )}

                          {shouldRenderCell(index, merges.action) && (
                            <td
                              rowSpan={getRowSpan(index, merges.action)}
                              className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                            >
                              {item.objectifSpecifique || '-'}
                            </td>
                          )}

                          {shouldRenderCell(index, merges.action) && (
                            <td
                              rowSpan={getRowSpan(index, merges.action)}
                              className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                            >
                              {item.indicateurEffet || '-'}
                            </td>
                          )}

                          <td className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 bg-yellow-50 dark:bg-yellow-900/20">
                            {item.nomActivite || '-'}
                          </td>

                          <td className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800">
                            {item.resultatsAttendus || '-'}
                          </td>

                          <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                            {item.indicateurResultats || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="mt-4">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                      itemsPerPage={itemsPerPage}
                      totalItems={totalItems}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* Modal Statistiques */}
        {isStatsModalOpen && rapportsData?.statistiques && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6 rounded-t-2xl">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    <BarChart3 size={28} />
                    Statistiques - {selectedCommuneName}
                  </h2>
                  <button
                    onClick={() => setIsStatsModalOpen(false)}
                    className="p-2 hover:bg-white/20 rounded-full transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-6 rounded-xl border-l-4 border-blue-500">
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-300 mb-2">
                    Total des Entrées
                  </h3>
                  <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                    {rapportsData.statistiques.total}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Répartition par Type de Programme
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(rapportsData.statistiques.parTypeProgramme)
                      .sort(([, a], [, b]) => b - a)
                      .map(([type, count]) => (
                        <div
                          key={type}
                          className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:shadow-md transition-shadow"
                        >
                          <span className="font-medium text-gray-900 dark:text-white">
                            {type.replace(/_/g, ' ')}
                          </span>
                          <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full font-bold">
                            {count}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 bg-gray-50 dark:bg-slate-900 p-4 rounded-b-2xl border-t border-gray-200 dark:border-gray-700">
                <Button
                  onClick={() => setIsStatsModalOpen(false)}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white"
                >
                  Fermer
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminRapports;