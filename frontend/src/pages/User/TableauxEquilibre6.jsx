import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Scale, TrendingUp, TrendingDown, Calendar, FileBarChart, RefreshCw } from 'lucide-react';
import { ThemeContext } from '../../context/ThemeContext';


// Composant EmptyState amélioré
const EmptyStateEquilibre = () => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 dark:from-slate-900 dark:via-blue-900/10 dark:to-purple-900/10 rounded-2xl p-16 mb-6">
      <div className={`flex flex-col items-center justify-center transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}>
        {/* Icône principale avec effet de pulsation */}
        <div className="relative mb-8">
          {/* Cercles d'arrière-plan animés */}
          <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`} style={{ transitionDelay: '400ms' }}>
            <div className="h-48 w-48 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 animate-pulse" />
          </div>

          {/* Cercle secondaire */}
          <div className={`absolute inset-0 flex items-center justify-center transform transition-all duration-700 ${isVisible ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`} style={{ transitionDelay: '300ms' }}>
            <div className="h-36 w-36 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 dark:from-blue-800/30 dark:to-purple-800/30" />
          </div>

          {/* Icône Scale animée */}
          <div className="relative z-10">
            <Scale
              className={`h-28 w-28 text-blue-400 dark:text-blue-500 transform transition-all duration-700 ${isVisible ? 'scale-100 rotate-0' : 'scale-50 rotate-45'
                }`}
              style={{ transitionDelay: '200ms' }}
              strokeWidth={1.5}
            />
          </div>

          {/* Icônes décoratives flottantes */}
          <TrendingUp
            className={`absolute -top-4 -right-4 h-8 w-8 text-green-400 dark:text-green-500 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100 rotate-12' : '-translate-y-4 opacity-0 rotate-45'
              }`}
            style={{ transitionDelay: '500ms' }}
          />
          <TrendingDown
            className={`absolute -bottom-4 -left-4 h-8 w-8 text-red-400 dark:text-red-500 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100 -rotate-12' : 'translate-y-4 opacity-0 -rotate-45'
              }`}
            style={{ transitionDelay: '600ms' }}
          />
        </div>

        {/* Titre principal */}
        <h3 className={`text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`} style={{ transitionDelay: '300ms' }}>
          Aucune donnée disponible
        </h3>

        {/* Description détaillée */}
        <p className={`text-gray-600 dark:text-gray-400 text-center max-w-2xl text-lg leading-relaxed mb-6 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`} style={{ transitionDelay: '400ms' }}>
          Cette commune ne dispose pas encore de données de recettes ou dépenses pour l'année sélectionnée.
          Veuillez vérifier les filtres ou créer des données budgétaires.
        </p>

        {/* Messages d'aide avec icônes */}
        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`} style={{ transitionDelay: '500ms' }}>
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-blue-100 dark:border-blue-900/30 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Vérifiez l'année</h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Essayez une autre année dans le filtre ci-dessus
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-pink-100 dark:border-pink-900/30 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg">
                <FileBarChart className="h-5 w-5 text-pink-600 dark:text-pink-400" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Créez des données</h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Ajoutez des recettes ou dépenses pour cette commune
            </p>
          </div>
        </div>

        {/* Badge informatif animé */}
        <div className={`mt-8 inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-lg transform transition-all duration-700 hover:scale-105 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`} style={{ transitionDelay: '600ms' }}>
          <Scale className="h-5 w-5 animate-pulse" />
          <span className="font-medium">Essayez de modifier vos filtres</span>
        </div>
      </div>
    </div>
  );
};

const TableauxEquilibreUser = () => {
  const { getAccentStyles } = useContext(ThemeContext);
  const [selectedAnnee, setSelectedAnnee] = useState(new Date().getFullYear().toString());
  const [selectedSection, setSelectedSection] = useState('');
  const [tempAnnee, setTempAnnee] = useState(new Date().getFullYear().toString());

  // Auto-update selectedAnnee après 300ms
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setSelectedAnnee(tempAnnee);
    }, 300);

    return () => clearTimeout(timer);
  }, [tempAnnee]);

  // Synchroniser tempAnnee quand selectedAnnee change (reset)
  React.useEffect(() => {
    setTempAnnee(selectedAnnee);
  }, [selectedAnnee]);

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
    const currentYear = new Date().getFullYear().toString();
    setSelectedAnnee(currentYear);
    setTempAnnee(currentYear);
    setSelectedSection('');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center py-20">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Chargement des données...</p>
      </div>
    );
  }

  const hasData = tableaux?.recettes?.comptesParents?.length > 0 || tableaux?.depenses?.comptesParents?.length > 0;
  const solde = tableaux?.equilibre?.solde || 0;
  const estExcedent = solde > 0;
  const estEquilibre = Math.abs(solde) < 0.01;
  const showFonctionnement = !selectedSection || selectedSection === 'FONCTIONNEMENT';
  const showInvestissement = !selectedSection || selectedSection === 'INVESTISSEMENT';

  return (
    <>
      <style>{`
  @keyframes fade-in {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes slide-in-right {
    from { opacity: 0; transform: translateX(20px); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes slide-up {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes bounce-gentle {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-3px); }
  }
  @keyframes pulse-soft {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.8; transform: scale(1.05); }
  }
  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  
  .animate-fade-in {
    animation: fade-in 0.5s ease-out forwards;
  }
  .animate-slide-in {
    animation: slide-in-right 0.6s ease-out forwards;
  }
  .animate-slide-up {
    animation: slide-up 0.7s ease-out forwards;
  }
  .animate-bounce-gentle {
    animation: bounce-gentle 2s ease-in-out infinite;
  }
  .animate-pulse-soft {
    animation: pulse-soft 2s ease-in-out infinite;
  }
  .animate-shimmer {
    animation: shimmer 3s infinite;
  }
  
  /* Responsive amélioré pour les tableaux */
  @media (max-width: 640px) {
    .overflow-x-auto table {
      font-size: 0.75rem;
    }
    .overflow-x-auto th,
    .overflow-x-auto td {
      padding: 0.5rem 0.25rem;
    }
  }
`}</style>


      <div className="p-4 sm:p-7">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center -mt-1 mb-4 sm:mb-6 gap-3 sm:gap-4">
          <div className="w-full sm:w-auto">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold dark:text-white flex items-center gap-2">
              Tableaux d'équilibre
            </h1>
            <p className="ml-0 sm:ml-2 text-gray-500 dark:text-gray-400 text-sm sm:text-lg font-bold mt-2 sm:mt-2 sm:-mb-4">
              Vue d'ensemble de l'équilibre budgétaire de votre commune
            </p>
          </div>
        </div>


        {/* Filtres - VERSION USER (sans commune) */}
        <div className="bg-white dark:bg-slate-950 rounded-xl shadow border border-gray-200 dark:border-gray-800 p-4 sm:p-4 mb-4">
          <h2 className="text-sm sm:text-lg font-semibold text-gray-800 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
            <FileBarChart size={18} className="text-primary-600 flex-shrink-0" />
            <span className="leading-tight">Filtres par année et section</span>
          </h2>

          <div className="space-y-3 sm:space-y-4">
            {/* Ligne 1: Année uniquement */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">


              {/* Ligne 2: Boutons Section + Actions */}
              {/*<div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                {/* Boutons Section 
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400">Section</span>
                  <button
                    onClick={() => setSelectedSection('')}
                    className={`px-3 sm:px-4 py-2 rounded sm:w-[100px] font-medium transition-all text-sm ${selectedSection === ''
                      ? 'text-white shadow-lg'
                      : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                      }`}
                    style={selectedSection === '' ? getAccentStyles('background') : {}}
                  >
                    TOUTES
                  </button>
                  <button
                    onClick={() => setSelectedSection('FONCTIONNEMENT')}
                    className={`px-3 sm:px-4 py-2 rounded-l-lg sm:w-[180px] font-medium transition-all text-sm ${selectedSection === 'FONCTIONNEMENT'
                      ? 'text-white shadow-lg'
                      : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                      }`}
                    style={selectedSection === 'FONCTIONNEMENT' ? getAccentStyles('background') : {}}
                  >
                    FONCTIONNEMENT
                  </button>
                  <button
                    onClick={() => setSelectedSection('INVESTISSEMENT')}
                    className={`px-3 sm:px-4 py-2 rounded-r-lg sm:w-[180px] font-medium transition-all text-sm ${selectedSection === 'INVESTISSEMENT'
                      ? 'text-white shadow-lg'
                      : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                      }`}
                    style={selectedSection === 'INVESTISSEMENT' ? getAccentStyles('background') : {}}
                  >
                    INVESTISSEMENT
                  </button>
                </div>
                {/* Bouton Réinitialiser 
                <button
                  onClick={resetFilters}
                  className="w-full sm:w-[180px] sm:ml-auto px-4 py-2 bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300 rounded-lg 
                hover:bg-gray-300 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-medium"
                >
                  <RefreshCw size={16} />
                  Réinitialiser
                </button>
              </div>*/}



              <div className="space-y-3 sm:space-y-4">
                {/* Ligne 1: Année */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-600 pointer-events-none z-10" size={18} />
                    <input
                      type="number"
                      placeholder="Ex: 2025"
                      min="2000"
                      max="2100"
                      value={tempAnnee}
                      onChange={(e) => setTempAnnee(e.target.value)}
                      className="w-[120px] lg:w-[180px] font-bold pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                       dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Ligne 2: Boutons Section CENTRÉS + Réinitialiser à droite */}
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  {/* ESPACE VIDE à gauche pour pousser les boutons au centre */}
                  <div className="hidden sm:block sm:flex-1"></div>

                  {/* Boutons Section - AU CENTRE */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 mr-1">Section</span>
                    <button
                      onClick={() => setSelectedSection('')}
                      className={`px-3 sm:px-4 py-2 rounded font-medium transition-all text-sm whitespace-nowrap ${selectedSection === ''
                          ? 'text-white shadow-lg'
                          : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                        }`}
                      style={selectedSection === '' ? getAccentStyles('background') : {}}
                    >
                      TOUTES
                    </button>
                    <button
                      onClick={() => setSelectedSection('FONCTIONNEMENT')}
                      className={`px-3 sm:px-4 py-2 rounded font-medium transition-all text-sm whitespace-nowrap ${selectedSection === 'FONCTIONNEMENT'
                          ? 'text-white shadow-lg'
                          : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                        }`}
                      style={selectedSection === 'FONCTIONNEMENT' ? getAccentStyles('background') : {}}
                    >
                      FONCTIONNEMENT
                    </button>
                    <button
                      onClick={() => setSelectedSection('INVESTISSEMENT')}
                      className={`px-3 sm:px-4 py-2 rounded font-medium transition-all text-sm whitespace-nowrap ${selectedSection === 'INVESTISSEMENT'
                          ? 'text-white shadow-lg'
                          : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                        }`}
                      style={selectedSection === 'INVESTISSEMENT' ? getAccentStyles('background') : {}}
                    >
                      INVESTISSEMENT
                    </button>
                  </div>

                  {/* ESPACE VIDE à droite SAUF pour le bouton Reset */}
                  <div className="flex-1 flex justify-end">
                    <button
                      onClick={resetFilters}
                      className="w-full sm:w-auto px-4 py-2 bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300 rounded-lg 
                      hover:bg-gray-300 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-medium"
                    >
                      <RefreshCw size={16} />
                      Réinitialiser
                    </button>
                  </div>
                </div>
              </div>

            </div>




          </div>
        </div>


        {/* Affichage EmptyState ou Données */}
        {!hasData ? (
          <EmptyStateEquilibre />
        ) : (
          <>
            {/* Bandeau Équilibre - VERSION AMÉLIORÉE */}
            {/*<div className={`mb-3 p-2 rounded-2xl shadow-xl transition-all duration-500 animate-slide-in ${estEquilibre
              ? 'bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600'
              : estExcedent
                ? 'bg-gradient-to-r from-emerald-500 via-green-500 to-teal-600'
                : 'bg-gradient-to-r from-rose-500 via-red-500 to-pink-600'
              }`}>
              <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="text-white text-center md:text-left">
                  <h3 className="text-lg sm:text-xl font-bold mb-1 flex items-center justify-center md:justify-start gap-3">
                    <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                      <Scale size={28} strokeWidth={2.5} />
                    </div>
                    {estEquilibre ? 'Budget Équilibré' : estExcedent ? 'Excédent Budgétaire' : 'Déficit Budgétaire'}
                  </h3>
                  <p className="text-white/90 text-sm sm:text-base font-medium">
                    {estEquilibre
                      ? 'Les recettes et dépenses sont parfaitement équilibrées'
                      : estExcedent
                        ? 'Les recettes dépassent les dépenses'
                        : 'Les dépenses dépassent les recettes'}
                  </p>
                </div>
                <div className="text-center bg-white/15 backdrop-blur-md px-8 py-1 rounded-xl shadow-lg border-2 border-white/20">
                  <p className="text-white/80 text-xs sm:text-sm font-bold uppercase tracking-wider mb-1">SOLDE</p>
                  <p className="text-xl sm:text-2xl font-black text-white">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Math.abs(solde))}
                  </p>
                </div>
              </div>
            </div>*/}


            {/* Bandeau Équilibre - VERSION PREMIUM 
            <div className={`mb-6 rounded-3xl shadow-2xl overflow-hidden transition-all duration-700 animate-fade-in relative ${estEquilibre
              ? 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600'
              : estExcedent
                ? 'bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600'
                : 'bg-gradient-to-br from-orange-500 via-rose-500 to-pink-600'
              }`}>
              {/* Effet de brillance animé 
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"
                style={{ animation: 'shimmer 3s infinite' }} />

              <div className="relative p-6 sm:p-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                  {/* Section gauche 
                  <div className="text-white text-center md:text-left flex-1">
                    <div className="flex items-center justify-center md:justify-start gap-4 mb-3">
                      <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl shadow-lg transform hover:scale-110 transition-transform duration-300">
                        <Scale size={32} strokeWidth={2.5} className="animate-pulse-soft" />
                      </div>
                      <div>
                        <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
                          {estEquilibre ? 'Budget Équilibré' : estExcedent ? 'Excédent Budgétaire' : 'Déficit Budgétaire'}
                        </h3>
                        <p className="text-white/90 text-sm sm:text-base font-medium mt-1">
                          {estEquilibre
                            ? '✨ Recettes = Dépenses'
                            : estExcedent
                              ? '📈 Recettes > Dépenses'
                              : '📉 Dépenses > Recettes'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Section droite - Solde 
                  <div className="relative">
                    <div className="bg-white/20 backdrop-blur-xl px-10 py-6 rounded-2xl shadow-2xl border-2 border-white/30 
                      transform hover:scale-105 transition-all duration-300 hover:shadow-3xl">
                      <p className="text-white/90 text-xs sm:text-sm font-black uppercase tracking-widest mb-2 text-center">
                        💰 SOLDE
                      </p>
                      <p className="text-3xl sm:text-4xl font-black text-white text-center tracking-tight">
                        {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Math.abs(solde))}
                      </p>
                    </div>
                    {/* Effet de lueur 
                    <div className="absolute inset-0 bg-white/20 blur-2xl rounded-2xl -z-10" />
                  </div>
                </div>
              </div>
            </div>*/}


            {/* Bandeau Équilibre - VERSION COMPACTE ET ÉLÉGANTE 
            <div className={`mb-4 rounded-xl shadow-lg overflow-hidden transition-all duration-500 ${estEquilibre
                ? 'bg-gradient-to-r from-slate-600 via-slate-700 to-slate-800'
                : estExcedent
                  ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600'
                  : 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-500'
              }`}>
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-4">
                {/* Section gauche - Compact 
                <div className="flex items-center gap-3 text-white">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Scale size={20} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold">
                      {estEquilibre ? 'Budget Équilibré' : estExcedent ? 'Excédent Budgétaire' : 'Déficit Budgétaire'}
                    </h3>
                    <p className="text-white/80 text-xs sm:text-sm">
                      {estEquilibre
                        ? 'Recettes = Dépenses'
                        : estExcedent
                          ? 'Recettes > Dépenses'
                          : 'Dépenses > Recettes'}
                    </p>
                  </div>
                </div>

                {/* Section droite - Solde Compact 
                <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/30">
                  <p className="text-white/80 text-xs font-bold uppercase tracking-wide mb-0.5 text-center">SOLDE</p>
                  <p className="text-lg sm:text-xl font-bold text-white text-center">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Math.abs(solde))}
                  </p>
                </div>
              </div>
            </div>*/}



            {/* Bandeau Équilibre - VERSION COMPACTE AVEC ANIMATION */}
            <div className={`mb-4 rounded-xl shadow-lg overflow-hidden transition-all duration-700 transform
  opacity-0 translate-y-4 animate-slide-up
  ${estEquilibre
                ? 'bg-gradient-to-r from-slate-600 via-slate-700 to-slate-800'
                : estExcedent
                  ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600'
                  : 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-500'
              }`}>
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-4">
                {/* Section gauche - Compact avec animation */}
                <div className="flex items-center gap-3 text-white transform transition-all duration-500 delay-100">
                  <div className="p-2 bg-white/20 rounded-lg transform hover:scale-110 transition-transform">
                    <Scale size={20} strokeWidth={2.5} className="animate-bounce-gentle" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold">
                      {estEquilibre ? 'Budget Équilibré' : estExcedent ? 'Excédent Budgétaire' : 'Déficit Budgétaire'}
                    </h3>
                    <p className="text-white/80 text-xs sm:text-sm">
                      {estEquilibre
                        ? 'Recettes = Dépenses'
                        : estExcedent
                          ? 'Recettes > Dépenses'
                          : 'Dépenses > Recettes'}
                    </p>
                  </div>
                </div>

                {/* Section droite - Solde Compact avec animation */}
                <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/30 
                    transform transition-all duration-500 delay-200 hover:scale-105">
                  <p className="text-white/80 text-xs font-bold uppercase tracking-wide mb-0.5 text-center">SOLDE</p>
                  <p className="text-lg sm:text-xl font-bold text-white text-center">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Math.abs(solde))}
                  </p>
                </div>
              </div>
            </div>




            <style jsx>{`
              @keyframes shimmer {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
              }
              @keyframes pulse-soft {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.7; }
              }
              .animate-shimmer {
                animation: shimmer 3s infinite;
              }
              .animate-pulse-soft {
                animation: pulse-soft 2s ease-in-out infinite;
              }
            `}</style>





            {/* Tableaux RECETTES et DÉPENSES */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
              {/* TABLEAU RECETTES */}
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

                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <table className="min-w-full text-sm sm:text-base">
                    <thead className="bg-gray-100 dark:bg-slate-800">
                      <tr className="border-b dark:border-gray-700">
                        <th className="px-2 sm:px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">N°</th>
                        <th className="px-2 sm:px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Libellé</th>
                        <th className="px-2 sm:px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">C.Admin</th>
                        <th className="px-2 sm:px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Budget</th>
                        <th className="px-2 sm:px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {tableaux.recettes?.comptesParents?.map((compte, index) => (
                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-900">
                          <td className="px-2 sm:px-4 py-3">
                            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                              {compte.compte.numero}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-3">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {compte.compte.nomCategorie}
                            </div>
                            <div className="text-xs text-gray-500">
                              {compte.nombreEnfants} élément(s)
                            </div>
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right">
                            <span className="text-sm font-medium text-green-600 dark:text-green-400">
                              {new Intl.NumberFormat('fr-FR').format(compte.totalCompteAdministratif)}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right">
                            <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                              {new Intl.NumberFormat('fr-FR').format(compte.totalBudget)}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right">
                            <span className="text-sm font-bold text-gray-900 dark:text-white">
                              {new Intl.NumberFormat('fr-FR').format(compte.totalCompteAdministratif + compte.totalBudget)}
                            </span>
                          </td>
                        </tr>
                      ))}

                      {showFonctionnement && tableaux.recettes?.totauxParSection?.FONCTIONNEMENT?.totalOperations > 0 && (
                        <tr className="bg-green-50 dark:bg-green-900/20 font-bold">
                          <td colSpan="2" className="px-2 sm:px-4 py-3 text-green-800 dark:text-green-300">
                            TOTAL FONCTIONNEMENT
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-green-700 dark:text-green-400">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.FONCTIONNEMENT.totalCompteAdministratif)}
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-purple-700 dark:text-purple-400">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.FONCTIONNEMENT.totalBudget)}
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-gray-900 dark:text-white">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.FONCTIONNEMENT.totalOperations)}
                          </td>
                        </tr>
                      )}

                      {showInvestissement && tableaux.recettes?.totauxParSection?.INVESTISSEMENT?.totalOperations > 0 && (
                        <tr className="bg-blue-50 dark:bg-blue-900/20 font-bold">
                          <td colSpan="2" className="px-2 sm:px-4 py-3 text-blue-800 dark:text-blue-300">
                            TOTAL INVESTISSEMENT
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-green-700 dark:text-green-400">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.INVESTISSEMENT.totalCompteAdministratif)}
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-purple-700 dark:text-purple-400">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.INVESTISSEMENT.totalBudget)}
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-gray-900 dark:text-white">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.recettes.totauxParSection.INVESTISSEMENT.totalOperations)}
                          </td>
                        </tr>
                      )}

                      <tr className="bg-green-100 dark:bg-green-900/40 font-bold text-lg">
                        <td colSpan="4" className="px-2 sm:px-4 py-3 text-gray-900 dark:text-white">
                          TOTAL GÉNÉRAL RECETTES
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-right text-green-700 dark:text-green-400">
                          {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(tableaux.recettes?.totalGeneral || 0)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* TABLEAU DÉPENSES */}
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

                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <table className="min-w-full text-sm sm:text-base">
                    <thead className="bg-gray-100 dark:bg-slate-800">
                      <tr className="border-b dark:border-gray-700">
                        <th className="px-2 sm:px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">N°</th>
                        <th className="px-2 sm:px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Libellé</th>
                        <th className="px-2 sm:px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">C.Admin</th>
                        <th className="px-2 sm:px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Budget</th>
                        <th className="px-2 sm:px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {tableaux.depenses?.comptesParents?.map((compte, index) => (
                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-900">
                          <td className="px-2 sm:px-4 py-3">
                            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                              {compte.compte.numero}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-3">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {compte.compte.nomCategorie}
                            </div>
                            <div className="text-xs text-gray-500">
                              {compte.nombreEnfants} élément(s)
                            </div>
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right">
                            <span className="text-sm font-medium text-green-600 dark:text-green-400">
                              {new Intl.NumberFormat('fr-FR').format(compte.totalCompteAdministratif)}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right">
                            <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                              {new Intl.NumberFormat('fr-FR').format(compte.totalBudget)}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right">
                            <span className="text-sm font-bold text-gray-900 dark:text-white">
                              {new Intl.NumberFormat('fr-FR').format(compte.totalCompteAdministratif + compte.totalBudget)}
                            </span>
                          </td>
                        </tr>
                      ))}

                      {showFonctionnement && tableaux.depenses?.totauxParSection?.FONCTIONNEMENT?.totalOperations > 0 && (
                        <tr className="bg-green-50 dark:bg-green-900/20 font-bold">
                          <td colSpan="2" className="px-2 sm:px-4 py-3 text-green-800 dark:text-green-300">
                            TOTAL FONCTIONNEMENT
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-green-700 dark:text-green-400">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.FONCTIONNEMENT.totalCompteAdministratif)}
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-purple-700 dark:text-purple-400">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.FONCTIONNEMENT.totalBudget)}
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-gray-900 dark:text-white">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.FONCTIONNEMENT.totalOperations)}
                          </td>
                        </tr>
                      )}

                      {showInvestissement && tableaux.depenses?.totauxParSection?.INVESTISSEMENT?.totalOperations > 0 && (
                        <tr className="bg-blue-50 dark:bg-blue-900/20 font-bold">
                          <td colSpan="2" className="px-2 sm:px-4 py-3 text-blue-800 dark:text-blue-300">
                            TOTAL INVESTISSEMENT
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-green-700 dark:text-green-400">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.INVESTISSEMENT.totalCompteAdministratif)}
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-purple-700 dark:text-purple-400">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.INVESTISSEMENT.totalBudget)}
                          </td>
                          <td className="px-2 sm:px-4 py-3 text-right text-gray-900 dark:text-white">
                            {new Intl.NumberFormat('fr-FR').format(tableaux.depenses.totauxParSection.INVESTISSEMENT.totalOperations)}
                          </td>
                        </tr>
                      )}

                      <tr className="bg-red-100 dark:bg-red-900/40 font-bold text-lg">
                        <td colSpan="4" className="px-2 sm:px-4 py-3 text-gray-900 dark:text-white">
                          TOTAL GÉNÉRAL DÉPENSES
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-right text-red-700 dark:text-red-400">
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
                <div className={`p-4 rounded-lg border ${estEquilibre
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                  : estExcedent
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                    : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                  }`}>
                  <p className={`text-sm font-medium mb-1 ${estEquilibre
                    ? 'text-blue-700 dark:text-blue-400'
                    : estExcedent
                      ? 'text-green-700 dark:text-green-400'
                      : 'text-red-700 dark:text-red-400'
                    }`}>
                    {estEquilibre ? 'Équilibré' : estExcedent ? 'Excédent' : 'Déficit'}
                  </p>
                  <p className={`text-2xl font-bold ${estEquilibre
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
    </>
  );
};
export default TableauxEquilibreUser;