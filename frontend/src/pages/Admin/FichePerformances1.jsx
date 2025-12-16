import React, { useState, useContext, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Eye, MapPin, Calendar, Activity, Search, Target, TrendingUp } from 'lucide-react';
import Button from '../../components/UI/Button';
import Modal from '../../components/UI/Modal';
import Pagination from '../../components/UI/Pagination';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';

const SearchResultsHeader = ({ totalItems, searchTerm, filterYear }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(false);
        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, [totalItems, searchTerm, filterYear]);

    if (!searchTerm && filterYear === 'TOUS') return null;

    return (
        <div className={`mb-4 transform transition-all duration-500 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
            <div className="bg-blue-50 dark:bg-blue-900/20 border-l-[5px] rounded-l-lg border-blue-500 p-4 rounded-r-lg">
                <p className="text-blue-700 dark:text-blue-300 font-medium">
                    {totalItems} résultat{totalItems > 1 ? 's' : ''} trouvé{totalItems > 1 ? 's' : ''}
                    {searchTerm && ` pour "${searchTerm}"`}
                    {filterYear !== 'TOUS' && ` pour l'année ${filterYear}`}
                </p>
            </div>
        </div>
    );
};

const EmptyState = ({ searchTerm, filterYear }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <tr>
            <td colSpan="10" className="px-6 py-16">
                <div className={`flex flex-col items-center justify-center transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
                    <div className="relative">
                        <Activity className={`h-24 w-24 text-gray-300 dark:text-gray-600 transform transition-all duration-500 ${isVisible ? 'scale-100 rotate-0' : 'scale-50 rotate-45'}`} style={{ transitionDelay: '200ms' }} />
                        <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-500 ${isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} style={{ transitionDelay: '400ms' }}>
                            <div className="h-32 w-32 rounded-full bg-gray-100 dark:bg-gray-800 -z-10" />
                        </div>
                    </div>
                    <h3 className={`mt-6 text-xl font-semibold text-gray-700 dark:text-gray-300 transform transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '300ms' }}>
                        {searchTerm || filterYear !== 'TOUS' ? 'Aucun résultat trouvé' : 'Aucune fiche de performance disponible'}
                    </h3>
                    <p className={`mt-2 text-gray-500 dark:text-gray-400 text-center max-w-md transform transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '400ms' }}>
                        {searchTerm || filterYear !== 'TOUS' ? 'Essayez de modifier vos critères de recherche ou de filtrage.' : 'Aucune fiche ne correspond à vos critères de recherche.'}
                    </p>
                </div>
            </td>
        </tr>
    );
};

const AdminFichePerformances = () => {
    const { user } = useContext(AuthContext);
    const { getAccentStyles } = useContext(ThemeContext);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentFiche, setCurrentFiche] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterYear, setFilterYear] = useState('TOUS');
    const [selectedCommune, setSelectedCommune] = useState('');
    const [activeTab, setActiveTab] = useState('ADMINISTRATION_COORDINATION');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;

    const typeProgrammes = [
        { value: 'ADMINISTRATION_COORDINATION', label: 'Administration et Coordination', subtitle: 'Fiches de performance - Administration et Coordination' },
        { value: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', label: 'Développement socio-économique et culturel', subtitle: 'Fiches de performance - Développement socio-économique et culturel' },
        { value: 'SANTE', label: 'Santé', subtitle: 'Fiches de performance - Santé' }
    ];

    const { data: fiches, isLoading: dataLoading } = useQuery({
        queryKey: ['admin-fiches-performance'],
        queryFn: async () => {
            const response = await axios.get('/api/fiches-performance', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            return response.data;
        },
        refetchInterval: 3000,
        refetchOnWindowFocus: true,
        refetchIntervalInBackground: true
    });

    const { data: communes } = useQuery({
        queryKey: ['communes'],
        queryFn: async () => {
            const response = await axios.get('/api/communes', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            return response.data;
        }
    });

    const handleView = (fiche) => {
        setCurrentFiche(fiche);
        setIsModalOpen(true);
    };

    const availableYears = useMemo(() => {
        if (!fiches) return [];
        const years = [...new Set(fiches.map(f => f.programme.annee))];
        return years.sort((a, b) => b - a);
    }, [fiches]);

    const { paginatedData, totalPages, totalItems } = useMemo(() => {
        if (!fiches) return { paginatedData: [], totalPages: 0, totalItems: 0 };

        const filtered = fiches.filter(fiche => {
            const matchesTab = fiche.programme.typeProgramme === activeTab;
            const matchesSearch = fiche.programme.commune?.nomCommune.toLowerCase().includes(searchTerm.toLowerCase()) ||
                fiche.programme.objectifGlobal?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                fiche.programme.indicateur?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesYear = filterYear === 'TOUS' || fiche.programme.annee.toString() === filterYear;
            const matchesCommune = !selectedCommune || fiche.programme.commune?.id === selectedCommune;

            return matchesTab && matchesSearch && matchesYear && matchesCommune;
        });

        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginated = filtered.slice(startIndex, endIndex);
        const pages = Math.ceil(filtered.length / itemsPerPage);

        return {
            paginatedData: paginated,
            totalPages: pages,
            totalItems: filtered.length
        };
    }, [fiches, activeTab, searchTerm, filterYear, selectedCommune, currentPage, itemsPerPage]);

    const currentTypeLabel = typeProgrammes.find(t => t.value === activeTab);

    return (
        <>
          <style>{`
            @keyframes loader-left {
              0% { z-index: 20; opacity: 0; transform: translate(-20px, -6px); }
              20% { z-index: 10; opacity: 1; transform: translate(0px, 0px); }
              40% { z-index: 9; transform: translate(0px, 4px); }
              60% { z-index: 8; transform: translate(0px, 8px); }
              80% { z-index: 7; opacity: 1; transform: translate(0px, 12px); }
              100% { z-index: 5; transform: translate(0px, 30px); opacity: 0; }
            }
            @keyframes loader-right {
              0% { z-index: 20; opacity: 0; transform: translate(20px, -6px); }
              20% { z-index: 10; opacity: 1; transform: translate(0px, 0px); }
              40% { z-index: 9; transform: translate(0px, 4px); }
              60% { z-index: 8; transform: translate(0px, 8px); }
              80% { z-index: 7; opacity: 1; transform: translate(0px, 12px); }
              100% { z-index: 5; transform: translate(0px, 30px); opacity: 0; }
            }
            @keyframes fade-in {
              from { opacity: 0; transform: translateY(-10px); }
              to { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in {
              animation: fade-in 0.5s ease-out;
            }
          `}</style>

            <div className="p-4 sm:p-6 lg:p-7">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-2 gap-4">
                    <h1 className="text-xl sm:text-2xl font-bold dark:text-white">
                        Fiches de Performance
                    </h1>
                </div>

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
                                    <div className="absolute bottom-1 left-5 right-5 h-1 rounded-t-full transition-all" style={getAccentStyles('background')} />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mb-4">
                    <p className="text-base text-lg font-normal text-gray-950 dark:text-gray-300 animate-fade-in">
                        {currentTypeLabel?.subtitle}
                    </p>
                </div>

                <div className="mb-4">
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="Rechercher par commune, objectif, indicateur..."
                                className="w-full sm:w-[322px] p-3 pl-10 border border-gray-400 rounded-lg dark:bg-slate-950 dark:border-gray-600 dark:text-white focus:ring-1 focus:ring-primary-500 transition-all text-sm"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        </div>

                        <select
                            value={selectedCommune}
                            onChange={(e) => {
                                setSelectedCommune(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="cursor-pointer p-3 border border-gray-300 rounded-lg dark:bg-slate-900 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-48 text-sm"
                        >
                            <option value="">Toutes les communes</option>
                            {communes?.map((commune) => (
                                <option key={commune.id} value={commune.id}>
                                    {commune.nomCommune}
                                </option>
                            ))}
                        </select>

                        <select
                            value={filterYear}
                            onChange={(e) => {
                                setFilterYear(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="cursor-pointer p-3 border rounded-lg border-gray-300 dark:bg-slate-900 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all md:w-48 text-sm"
                        >
                            <option value="TOUS">Toutes les années</option>
                            {availableYears.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>

                        <Button
                            onClick={() => {
                                setSearchTerm('');
                                setSelectedCommune('');
                                setFilterYear('TOUS');
                                setCurrentPage(1);
                            }}
                            className="w-[200px] h-[42px] border-gray-200 bg-slate-100 text-black dark:bg-slate-900 border border-b-1 font-bold dark:text-white focus:outline-none focus:ring-0 hover:bg-gray-100 px-4"
                        >
                            Réinitialiser
                        </Button>
                    </div>
                </div>

                <SearchResultsHeader totalItems={totalItems} searchTerm={searchTerm} filterYear={filterYear} />

                {dataLoading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-2xl shadow-sm">
                            <table className="min-w-full">
                                <thead className="bg-gray-100 dark:bg-slate-800 ease-in-out duration-300">
                                    <tr className="border-b dark:border-gray-800">
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Année</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Commune</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Objectif Global</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Indicateur Impact</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Unité</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Cible</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Réalisation</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Écart</th>
                                        <th className="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap sticky right-0 bg-gray-100 dark:bg-slate-800">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
                                    {paginatedData.length === 0 ? (
                                        <EmptyState searchTerm={searchTerm} filterYear={filterYear} />
                                    ) : (
                                        paginatedData.map((fiche) => (
                                            <tr key={fiche.id} className="hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors duration-150">
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={16} className="text-green-500" />
                                                        <span className="text-sm font-medium">{fiche.programme.annee}</span>
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white whitespace-nowrap">
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center gap-1">
                                                            <MapPin size={16} className="text-purple-600" />
                                                            <span className="text-sm font-medium">{fiche.programme.commune?.nomCommune || 'N/A'}</span>
                                                        </div>
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                                            {fiche.programme.commune?.district?.nomDistrict}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="max-w-[200px] truncate" title={fiche.programme.objectifGlobal}>
                                                        {fiche.programme.objectifGlobal || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="max-w-[150px] truncate" title={fiche.programme.indicateur}>
                                                        {fiche.programme.indicateur || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3">
                                                    <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${fiche.unite === 'NOMBRE' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                                        {fiche.unite === 'NOMBRE' ? 'Nombre' : 'Pourcentage'}
                                                    </span>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="flex items-center gap-1">
                                                        <Target size={14} className="text-orange-500" />
                                                        {fiche.cible}{fiche.unite === 'POURCENTAGE' ? '%' : ''}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 text-xs sm:text-sm text-gray-900 dark:text-white">
                                                    <div className="flex items-center gap-1">
                                                        <TrendingUp size={14} className="text-blue-500" />
                                                        {fiche.realisation}{fiche.unite === 'POURCENTAGE' ? '%' : ''}
                                                    </div>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${fiche.ecart >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {fiche.ecart > 0 ? '+' : ''}{fiche.ecart}{fiche.unite === 'POURCENTAGE' ? '%' : ''}
                                                    </span>
                                                </td>
                                                <td className="px-3 sm:px-6 py-3 whitespace-nowrap sticky right-0 bg-white dark:bg-slate-950">
                                                    <button
                                                        onClick={() => handleView(fiche)}
                                                        className="p-1.5 sm:p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transform transition-all duration-200 hover:scale-110"
                                                        title="Voir"
                                                    >
                                                        <Eye className="w-4 h-4 sm:w-[22px] sm:h-[22px]" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 0 && (
                            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} itemsPerPage={itemsPerPage} totalItems={totalItems} />
                        )}
                    </>
                )}

                <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
                    <div>
                        <h2 className="text-xl font-bold mb-4 dark:text-white">Détails de la Fiche de Performance</h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-lg">
                                    <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Commune</h3>
                                    <div className="flex items-center gap-2">
                                        <MapPin size={18} className="text-purple-500" />
                                        <span className="text-sm text-gray-900 dark:text-white">
                                            {currentFiche?.programme.commune?.nomCommune}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {currentFiche?.programme.commune?.district?.nomDistrict}
                                    </p>
                                </div>
                                <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-lg">
                                    <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Année</h3>
                                    <div className="flex items-center gap-2">
                                        <Calendar size={18} className="text-green-500" />
                                        <span className="text-sm text-gray-900 dark:text-white">{currentFiche?.programme.annee}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                <h3 className="text-sm font-semibold mb-2 text-blue-800 dark:text-blue-300">Objectif Global</h3>
                                <p className="text-sm text-gray-900 dark:text-white">
                                    {currentFiche?.programme.objectifGlobal || 'Non défini'}
                                </p>
                            </div>
                            <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-lg">
                                <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Indicateur</h3>
                                <p className="text-sm text-gray-900 dark:text-white">
                                    {currentFiche?.programme.indicateur || 'Non défini'}
                                </p>
                            </div>
                            <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-lg">
                                <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Unité</h3>
                                <span className={`inline-block px-3 py-1 rounded-full text-sm ${currentFiche?.unite === 'NOMBRE' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                    {currentFiche?.unite === 'NOMBRE' ? 'Nombre' : 'Pourcentage'}
                                </span>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg">
                                    <label className="block text-sm font-medium text-orange-700 dark:text-orange-300">Cible</label>
                                    <p className="mt-1 text-lg font-bold text-orange-900 dark:text-orange-100">
                                        {currentFiche?.cible}{currentFiche?.unite === 'POURCENTAGE' ? '%' : ''}
                                    </p>
                                </div>
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                                    <label className="block text-sm font-medium text-blue-700 dark:text-blue-300">Réalisation</label>
                                    <p className="mt-1 text-lg font-bold text-blue-900 dark:text-blue-100">
                                        {currentFiche?.realisation}{currentFiche?.unite === 'POURCENTAGE' ? '%' : ''}
                                    </p>
                                </div>
                                <div className={`p-3 rounded-lg ${currentFiche?.ecart >= 0 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                                    <label className={`block text-sm font-medium ${currentFiche?.ecart >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                                        Écart
                                    </label>
                                    <p className={`mt-1 text-lg font-bold ${currentFiche?.ecart >= 0 ? 'text-green-900 dark:text-green-100' : 'text-red-900 dark:text-red-100'}`}>
                                        {currentFiche?.ecart > 0 ? '+' : ''}{currentFiche?.ecart}{currentFiche?.unite === 'POURCENTAGE' ? '%' : ''}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end">
                                <Button onClick={() => setIsModalOpen(false)} className="bg-gray-200 dark:bg-slate-800 w-[185px] hover:bg-gray-300">
                                    Fermer
                                </Button>
                            </div>
                        </div>
                    </div>
                </Modal>
            </div>
        </>
    );
};

export default AdminFichePerformances;