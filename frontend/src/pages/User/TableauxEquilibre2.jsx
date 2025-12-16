
import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Scale, TrendingUp, TrendingDown, Calendar, FileBarChart, RefreshCw } from 'lucide-react';
import { ThemeContext } from '../../context/ThemeContext';

const EmptyState = () => {
  const [isVisible, setIsVisible] = useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`flex flex-col items-center justify-center py-16 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
      <div className="relative">
        <Scale
          className={`h-24 w-24 text-gray-300 dark:text-gray-600 transform transition-all duration-500 ${isVisible ? 'scale-100 rotate-0' : 'scale-50 rotate-45'}`}
          style={{ transitionDelay: '200ms' }}
        />
        <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-500 ${isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`} style={{ transitionDelay: '400ms' }}>
          <div className="h-32 w-32 rounded-full bg-gray-100 dark:bg-gray-800 -z-10" />
        </div>
      </div>
      <h3 className={`mt-6 text-xl font-semibold text-gray-700 dark:text-gray-300 transform transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '300ms' }}>
        Aucune donnée disponible
      </h3>
      <p className={`mt-2 text-gray-500 dark:text-gray-400 text-center max-w-md transform transition-all duration-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '400ms' }}>
        Aucune donnée ne correspond aux filtres sélectionnés.
      </p>
    </div>
  );
};

const TableauxEquilibreUser = () => {
  const { getAccentStyles } = useContext(ThemeContext);
  const [selectedAnnee, setSelectedAnnee] = useState('');
  const [selectedSection, setSelectedSection] = useState('');

  const { data: tableaux, isLoading } = useQuery({
    queryKey: ['tableaux-equilibre-user', selectedAnnee, selectedSection],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedAnnee) params.append('annee', selectedAnnee);
      if (selectedSection) params.append('typeSection', selectedSection);

      const response = await fetch(`/api/tableaux-equilibre?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.json();
    }
  });

  const resetFilters = () => {
    setSelectedAnnee('');
    setSelectedSection('');
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  const hasData = tableaux?.recettes?.comptesParents?.length > 0 || tableaux?.depenses?.comptesParents?.length > 0;
  const solde = tableaux?.equilibre?.solde || 0;
  const estExcedent = solde > 0;
  const estEquilibre = Math.abs(solde) < 0.01;

  // CORRECTION 1: Afficher les totaux selon la section sélectionnée
  const afficherFonctionnement = !selectedSection || selectedSection === 'FONCTIONNEMENT';
  const afficherInvestissement = !selectedSection || selectedSection === 'INVESTISSEMENT';

  return (
    <div className="p-4 sm:p-7">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-6 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Scale size={28} className="text-blue-600" />
            Tableaux d'Équilibre
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Vue d'ensemble de l'équilibre budgétaire
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex items-center gap-2">
          <Calendar className="text-gray-400" size={20} />
          <input
            type="number"
            placeholder="Année (ex: 2025)"
            min="1900"
            max="2090"
            value={selectedAnnee}
            onChange={(e) => setSelectedAnnee(e.target.value)}
            onBlur={(e) => {
              // Validation: si la valeur est inférieure à 1900 ou vide, la remettre à vide
              if (e.target.value && (parseInt(e.target.value) < 1900 || parseInt(e.target.value) > 2090)) {
                setSelectedAnnee('');
              }
            }}
            className="p-2 border border-gray-300 rounded-lg dark:bg-slate-800 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 w-40"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Section:</span>
          <button
            onClick={() => setSelectedSection('')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectedSection === '' 
                ? 'text-white shadow-lg' 
                : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
            }`}
            style={selectedSection === '' ? getAccentStyles('background') : {}}
          >
            TOUTES
          </button>
          <button
            onClick={() => setSelectedSection('FONCTIONNEMENT')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectedSection === 'FONCTIONNEMENT' 
                ? 'text-white shadow-lg' 
                : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
            }`}
            style={selectedSection === 'FONCTIONNEMENT' ? getAccentStyles('background') : {}}
          >
            FONCTIONNEMENT
          </button>
          <button
            onClick={() => setSelectedSection('INVESTISSEMENT')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectedSection === 'INVESTISSEMENT' 
                ? 'text-white shadow-lg' 
                : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
            }`}
            style={selectedSection === 'INVESTISSEMENT' ? getAccentStyles('background') : {}}
          >
            INVESTISSEMENT
          </button>
        </div>

        <button
          onClick={resetFilters}
          className="px-4 py-2 bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-700 transition flex items-center gap-2"
        >
          <RefreshCw size={16} />
          Réinitialiser
        </button>
      </div>

      {!hasData ? (
        <div className="bg-white dark:bg-slate-950 rounded-2xl shadow-lg p-6">
          <EmptyState />
        </div>
      ) : (
        <>
          <div className={`mb-6 p-6 rounded-2xl shadow-lg transition-all duration-500 ${
            estEquilibre 
              ? 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500' 
              : estExcedent 
                ? 'bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500' 
                : 'bg-gradient-to-r from-rose-500 via-red-500 to-pink-500'
          }`}>
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-white">
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <Scale size={24} />
                  {estEquilibre ? 'Budget Équilibré' : estExcedent ? 'Excédent Budgétaire' : 'Déficit Budgétaire'}
                </h3>
                <p className="text-white/90 text-sm">
                  {estEquilibre 
                    ? 'Les recettes et dépenses sont équilibrées' 
                    : estExcedent 
                      ? 'Les recettes dépassent les dépenses' 
                      : 'Les dépenses dépassent les recettes'}
                </p>
              </div>
              <div className="text-center bg-white/10 backdrop-blur-sm px-8 py-4 rounded-xl">
                <p className="text-white/80 text-sm font-medium mb-1">SOLDE</p>
                <p className="text-3xl font-bold text-white">
                  {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Math.abs(solde))}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
            <div className="bg-white dark:bg-slate-950 rounded-2xl overflow-hidden shadow-lg border-2 border-blue-200 dark:border-blue-800">
              <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <TrendingUp size={24} />
                  RECETTES
                </h2>
                <p className="text-white/90 text-sm mt-1">
                  Total: {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(tableaux.recettes?.totalGeneral || 0)}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-100 dark:bg-slate-800">
                    <tr className="border-b dark:border-gray-700">
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400">N°</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400">Libellé</th>
                      <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400">C.Admin</th>
                      <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400">Budget</th>
                      <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                    {tableaux.recettes?.comptesParents?.map((compte, index) => (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-900">
                        <td className="px-4 py-3">
                          <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                            {compte.compte.numero}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {compte.compte.nomCategorie}
                          </div>
                          <div className="text-xs text-gray-500">
                            {compte.nombreEnfants} élément(s)
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-medium text-green-600 dark:text-green-400">
                            {new Intl.NumberFormat('fr-FR').format(compte.totalCompteAdministratif)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                            {new Intl.NumberFormat('fr-FR').format(compte.totalBudget)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-bold text-gray-900 dark:text-white">
                            {new Intl.NumberFormat('fr-FR').format(compte.totalCompteAdministratif + compte.totalBudget)}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {afficherFonctionnement && tableaux.recettes?.totauxParSection?.FONCTIONNEMENT?.totalOperations > 0 && (
                      <tr className="bg-green-50 dark:bg-green-900/20 font-bold">
                        <td colSpan="2" className="px-4 py-3 text-green-800 dark:text-green-300">
                          TOTAL FONCTIONNEMENT
                        </td>
                        <td className="px-4 py-3 text-right text-green-700 dark:text-green-400">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.FONCTIONNEMENT.totalCompteAdministratif)}
                        </td>
                        <td className="px-4 py-3 text-right text-purple-700 dark:text-purple-400">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.FONCTIONNEMENT.totalBudget)}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-900 dark:text-white">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.FONCTIONNEMENT.totalOperations)}
                        </td>
                      </tr>
                    )}

                    {afficherInvestissement && tableaux.recettes?.totauxParSection?.INVESTISSEMENT?.totalOperations > 0 && (
                      <tr className="bg-blue-50 dark:bg-blue-900/20 font-bold">
                        <td colSpan="2" className="px-4 py-3 text-blue-800 dark:text-blue-300">
                          TOTAL INVESTISSEMENT
                        </td>
                        <td className="px-4 py-3 text-right text-green-700 dark:text-green-400">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.INVESTISSEMENT.totalCompteAdministratif)}
                        </td>
                        <td className="px-4 py-3 text-right text-purple-700 dark:text-purple-400">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.INVESTISSEMENT.totalBudget)}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-900 dark:text-white">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.INVESTISSEMENT.totalOperations)}
                        </td>
                      </tr>
                    )}

                    <tr className="bg-green-100 dark:bg-green-900/40 font-bold text-lg">
                      <td colSpan="4" className="px-4 py-4 text-gray-900 dark:text-white">
                        TOTAL GÉNÉRAL RECETTES
                      </td>
                      <td className="px-4 py-4 text-right text-green-700 dark:text-green-400">
                        {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(tableaux.recettes?.totalGeneral || 0)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-950 rounded-2xl overflow-hidden shadow-lg border-2 border-red-200 dark:border-red-800">
              <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <TrendingDown size={24} />
                  DÉPENSES
                </h2>
                <p className="text-white/90 text-sm mt-1">
                  Total: {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(tableaux.depenses?.totalGeneral || 0)}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-100 dark:bg-slate-800">
                    <tr className="border-b dark:border-gray-700">
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400">N°</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400">Libellé</th>
                      <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400">C.Admin</th>
                      <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400">Budget</th>
                      <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                    {tableaux.depenses?.comptesParents?.map((compte, index) => (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-900">
                        <td className="px-4 py-3">
                          <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                            {compte.compte.numero}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {compte.compte.nomCategorie}
                          </div>
                          <div className="text-xs text-gray-500">
                            {compte.nombreEnfants} élément(s)
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-medium text-green-600 dark:text-green-400">
                            {new Intl.NumberFormat('fr-FR').format(compte.totalCompteAdministratif)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                            {new Intl.NumberFormat('fr-FR').format(compte.totalBudget)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-bold text-gray-900 dark:text-white">
                            {new Intl.NumberFormat('fr-FR').format(compte.totalCompteAdministratif + compte.totalBudget)}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {afficherFonctionnement && tableaux.depenses?.totauxParSection?.FONCTIONNEMENT?.totalOperations > 0 && (
                      <tr className="bg-green-50 dark:bg-green-900/20 font-bold">
                        <td colSpan="2" className="px-4 py-3 text-green-800 dark:text-green-300">
                          TOTAL FONCTIONNEMENT
                        </td>
                        <td className="px-4 py-3 text-right text-green-700 dark:text-green-400">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.FONCTIONNEMENT.totalCompteAdministratif)}
                        </td>
                        <td className="px-4 py-3 text-right text-purple-700 dark:text-purple-400">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.FONCTIONNEMENT.totalBudget)}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-900 dark:text-white">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.FONCTIONNEMENT.totalOperations)}
                        </td>
                      </tr>
                    )}

                    {afficherInvestissement && tableaux.depenses?.totauxParSection?.INVESTISSEMENT?.totalOperations > 0 && (
                      <tr className="bg-blue-50 dark:bg-blue-900/20 font-bold">
                        <td colSpan="2" className="px-4 py-3 text-blue-800 dark:text-blue-300">
                          TOTAL INVESTISSEMENT
                        </td>
                        <td className="px-4 py-3 text-right text-green-700 dark:text-green-400">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.INVESTISSEMENT.totalCompteAdministratif)}
                        </td>
                        <td className="px-4 py-3 text-right text-purple-700 dark:text-purple-400">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.INVESTISSEMENT.totalBudget)}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-900 dark:text-white">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.INVESTISSEMENT.totalOperations)}
                        </td>
                      </tr>
                    )}

                    <tr className="bg-red-100 dark:bg-red-900/40 font-bold text-lg">
                      <td colSpan="4" className="px-4 py-4 text-gray-900 dark:text-white">
                        TOTAL GÉNÉRAL DÉPENSES
                      </td>
                      <td className="px-4 py-4 text-right text-red-700 dark:text-red-400">
                        {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(tableaux.depenses?.totalGeneral || 0)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Résumé de l'Équilibre Budgétaire</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm text-green-700 dark:text-green-400 font-medium mb-1">Total Recettes</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(tableaux.equilibre?.totalRecettes || 0)}
                </p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-700 dark:text-red-400 font-medium mb-1">Total Dépenses</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(tableaux.equilibre?.totalDepenses || 0)}
                </p>
              </div>
              <div className={`p-4 rounded-lg border ${
                estEquilibre 
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' 
                  : estExcedent 
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                    : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
              }`}>
                <p className={`text-sm font-medium mb-1 ${
                  estEquilibre 
                    ? 'text-blue-700 dark:text-blue-400' 
                    : estExcedent 
                      ? 'text-green-700 dark:text-green-400' 
                      : 'text-red-700 dark:text-red-400'
                }`}>
                  {estEquilibre ? 'Équilibré' : estExcedent ? 'Excédent' : 'Déficit'}
                </p>
                <p className={`text-2xl font-bold ${
                  estEquilibre 
                    ? 'text-blue-600 dark:text-blue-400' 
                    : estExcedent 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                }`}>
                  {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Math.abs(solde))}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TableauxEquilibreUser;