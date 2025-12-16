// frontend/src/pages/User/Rapports.jsx
import React, { useState, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Download, Calendar, FileText, Activity, Target, List } from 'lucide-react';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { toast } from 'react-toastify';

const UserRapports = () => {
    const { user } = useContext(AuthContext);
    const { getAccentStyles } = useContext(ThemeContext);
    const [selectedAnnee, setSelectedAnnee] = useState('');
    const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
    const [currentPage, setCurrentPage] = useState(1);
    const [isExporting, setIsExporting] = useState(false);
    const itemsPerPage = 15;

    const typeProgrammes = [
        { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Cadre logique - Administration et Coordination' },
        { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement socio-économique et culturel', subtitle: 'Cadre logique - Développement socio-économique et culturel' },
        { value: 'SANTE', label: 'Santé', subtitle: 'Cadre logique - Santé' }
    ];

    // Récupérer les années disponibles
    const { data: yearsData } = useQuery({
        queryKey: ['rapport-years', user?.communeId],
        queryFn: async () => {
            const response = await axios.get('/api/rapports/years', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            return response.data;
        },
        enabled: !!user
    });

    // Récupérer les rapports
    const { data: rapportsData, isLoading } = useQuery({
        queryKey: ['rapports', user?.communeId, selectedAnnee, activeTab],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (selectedAnnee) params.append('annee', selectedAnnee);
            params.append('typeProgramme', activeTab);

            const response = await axios.get(`/api/rapports?${params.toString()}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            return response.data;
        },
        enabled: !!user && !!selectedAnnee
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
            // Détection nouveau programme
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

            // Détection nouvelle action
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

            // Dernière ligne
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

        // Calculer les fusions pour la page actuelle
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
        if (!selectedAnnee) {
            toast.error('Veuillez sélectionner une année');
            return;
        }

        setIsExporting(true);
        try {
            const params = new URLSearchParams();
            params.append('annee', selectedAnnee);
            params.append('typeProgramme', activeTab);

            const response = await axios.get(`/api/rapports/export?${params.toString()}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                responseType: 'blob'
            });

            // Créer un lien de téléchargement
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Cadre_Logique_${selectedAnnee}_${activeTab}.xlsx`);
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

    const currentTypeLabel = typeProgrammes.find(t => t.value === activeTab);

    // Fonction pour vérifier si une cellule doit être affichée (fusion)
    const shouldRenderCell = (index, mergeArray) => {
        const merge = mergeArray.find(m => index >= m.start && index <= m.end);
        return !merge || index === merge.start;
    };

    // Fonction pour obtenir le rowSpan
    const getRowSpan = (index, mergeArray) => {
        const merge = mergeArray.find(m => index === m.start);
        return merge ? merge.count : 1;
    };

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
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-2 gap-4">
                    <h1 className="text-xl sm:text-2xl font-bold dark:text-white">Cadre Logique (Rapports)</h1>
                </div>

                {/* Onglets de navigation */}
                <div className="mb-2 border-b border-gray-50 dark:border-gray-950 overflow-x-auto">
                    <div className="flex -space-x-7 min-w-max">
                        {typeProgrammes.map((type) => (
                            <button
                                key={type.value}
                                onClick={() => {
                                    setActiveTab(type.value);
                                    setCurrentPage(1);
                                }}
                                className={`-left-5 px-4 sm:px-6 py-3 text-md sm:text-md font-medium transition-all relative whitespace-nowrap ${activeTab === type.value
                                    ? 'text-gray-900 dark:text-white'
                                    : 'text-gray-600 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                            >
                                {type.label}
                                {activeTab === type.value && (
                                    <div
                                        className="absolute bottom-1 left-5 right-5 h-1 rounded-t-full transition-all"
                                        style={getAccentStyles('background')}
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sous-titre */}
                <div className="mb-4">
                    <p className="text-base text-lg font-normal text-gray-950 dark:text-gray-300 animate-fade-in">
                        {currentTypeLabel?.subtitle}
                    </p>
                </div>

                {/* Filtres */}
                <div className="mb-4">
                    <div className="flex flex-col md:flex-row gap-4 items-center">
                        <div className="flex items-center gap-2">
                            <Calendar className="text-primary-600" size={20} />
                            <select
                                value={selectedAnnee}
                                onChange={(e) => {
                                    setSelectedAnnee(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="p-3 border border-gray-300 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                  dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-48 text-sm"
                            >
                                <option value="">Sélectionner une année</option>
                                {yearsData?.years.map((year) => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Button
                            onClick={handleExport}
                            disabled={!selectedAnnee || isExporting}
                            className={`flex items-center gap-2 ${selectedAnnee && !isExporting
                                ? 'bg-green-600 hover:bg-green-700'
                                : 'bg-gray-400 cursor-not-allowed'
                                } text-white`}
                        >
                            <Download size={18} />
                            {isExporting ? 'Export en cours...' : 'Exporter vers Excel'}
                        </Button>
                    </div>
                </div>

                {/* Message si pas d'année sélectionnée */}
                {!selectedAnnee && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-4 rounded-r-lg mb-4">
                        <div className="flex items-center gap-3">
                            <Calendar className="text-yellow-600 dark:text-yellow-400" size={20} />
                            <p className="text-yellow-800 dark:text-yellow-300 font-medium">
                                Veuillez sélectionner une année pour afficher le cadre logique
                            </p>
                        </div>
                    </div>
                )}
                {/* Table */}
                {selectedAnnee && (
                    <>
                        {isLoading ? (
                            <div className="flex justify-center items-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                            </div>
                        ) : paginatedData.length === 0 ? (
                            <div className="bg-gray-50 dark:bg-slate-900 rounded-lg p-12 text-center">
                                <FileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                    Aucune donnée disponible
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Aucun programme approuvé trouvé pour cette année et ce type de programme.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                                    <table className="min-w-full border-collapse">
                                        <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                                            <tr>
                                                <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                                                    <div className="flex items-center gap-2">
                                                        <List size={16} />
                                                        Programme
                                                    </div>
                                                </th>
                                                <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                                                    <div className="flex items-center gap-2">
                                                        <Target size={16} />
                                                        Objectif Global
                                                    </div>
                                                </th>
                                                <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                                                    Indicateur d'Impact
                                                </th>
                                                <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider border-r border-blue-500">
                                                    <div className="flex items-center gap-2">
                                                        <Activity size={16} />
                                                        Actions
                                                    </div>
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
                                                    {/* Type Programme - Fusionné */}
                                                    {shouldRenderCell(index, merges.programme) && (
                                                        <td
                                                            rowSpan={getRowSpan(index, merges.programme)}
                                                            className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell bg-blue-50 dark:bg-blue-900/20 font-semibold"
                                                        >
                                                            {item.typeProgramme.replace(/_/g, ' ')}
                                                        </td>
                                                    )}

                                                    {/* Objectif Global - Fusionné */}
                                                    {shouldRenderCell(index, merges.programme) && (
                                                        <td
                                                            rowSpan={getRowSpan(index, merges.programme)}
                                                            className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                                                        >
                                                            {item.objectifGlobal || '-'}
                                                        </td>
                                                    )}

                                                    {/* Indicateur Impact - Fusionné */}
                                                    {shouldRenderCell(index, merges.programme) && (
                                                        <td
                                                            rowSpan={getRowSpan(index, merges.programme)}
                                                            className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                                                        >
                                                            {item.indicateurImpact || '-'}
                                                        </td>
                                                    )}

                                                    {/* Nom Action - Fusionné */}
                                                    {shouldRenderCell(index, merges.action) && (
                                                        <td
                                                            rowSpan={getRowSpan(index, merges.action)}
                                                            className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell bg-green-50 dark:bg-green-900/20 font-medium"
                                                        >
                                                            {item.nomAction || '-'}
                                                        </td>
                                                    )}

                                                    {/* Objectif Spécifique - Fusionné */}
                                                    {shouldRenderCell(index, merges.action) && (
                                                        <td
                                                            rowSpan={getRowSpan(index, merges.action)}
                                                            className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                                                        >
                                                            {item.objectifSpecifique || '-'}
                                                        </td>
                                                    )}

                                                    {/* Indicateur Effet - Fusionné */}
                                                    {shouldRenderCell(index, merges.action) && (
                                                        <td
                                                            rowSpan={getRowSpan(index, merges.action)}
                                                            className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 merged-cell"
                                                        >
                                                            {item.indicateurEffet || '-'}
                                                        </td>
                                                    )}

                                                    {/* Nom Activité - Non fusionné */}
                                                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800 bg-yellow-50 dark:bg-yellow-900/20">
                                                        {item.nomActivite || '-'}
                                                    </td>

                                                    {/* Résultats Attendus - Non fusionné */}
                                                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-800">
                                                        {item.resultatsAttendus || '-'}
                                                    </td>

                                                    {/* Indicateur Résultats - Non fusionné */}
                                                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                                                        {item.indicateurResultats || '-'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {totalPages > 1 && (
                                    <Pagination
                                        currentPage={currentPage}
                                        totalPages={totalPages}
                                        onPageChange={handlePageChange}
                                        itemsPerPage={itemsPerPage}
                                        totalItems={totalItems}
                                    />
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </>
    );
};
export default UserRapports;