import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Scale, Printer, TrendingUp, TrendingDown, Calendar, Download, FileBarChart, AlertCircle, RefreshCw, MapPin } from 'lucide-react';
import { ThemeContext } from '../../context/ThemeContext';
import { toast } from 'react-toastify';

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

<style>{`
  @keyframes fade-in {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes slide-in-right {
    from { opacity: 0; transform: translateX(20px); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes pulse-soft {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.8; transform: scale(1.05); }
  }
  .animate-fade-in {
    animation: fade-in 0.5s ease-out;
  }
  .animate-slide-in {
    animation: slide-in-right 0.6s ease-out;
  }
`}</style>

const TableauxEquilibreAdmin = () => {
  const { getAccentStyles } = useContext(ThemeContext);
  const [selectedAnnee, setSelectedAnnee] = useState(new Date().getFullYear().toString());
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [tempAnnee, setTempAnnee] = useState(new Date().getFullYear().toString());

  const [isPrinting, setIsPrinting] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printOptions, setPrintOptions] = useState({
    orientation: 'landscape',
    format: 'A4'
  });


  // Auto-update selectedAnnee après 300ms de pause dans la saisie
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setSelectedAnnee(tempAnnee);
    }, 300);

    return () => clearTimeout(timer);
  }, [tempAnnee]);

  // Synchroniser tempAnnee avec selectedAnnee au chargement et au reset
  React.useEffect(() => {
    setTempAnnee(selectedAnnee);
  }, [selectedAnnee]);

  const { data: communes } = useQuery({
    queryKey: ['communes'],
    queryFn: async () => {
      const response = await fetch('/api/communes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.json();
    }
  });

  const { data: tableaux, isLoading, error } = useQuery({
    queryKey: ['tableaux-equilibre-admin', selectedCommune, selectedAnnee, selectedSection],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCommune) params.append('communeId', selectedCommune);
      if (selectedAnnee) params.append('annee', selectedAnnee);
      if (selectedSection) params.append('typeSection', selectedSection);

      const response = await fetch(`/api/tableaux-equilibre/admin/supervision?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.json();
    },
    enabled: !!selectedCommune
  });

  const resetFilters = () => {
    const currentYear = new Date().getFullYear().toString();
    setSelectedAnnee(currentYear);
    setTempAnnee(currentYear);
    setSelectedSection('');
    setSelectedCommune('');
  };

  const handleExport = async () => {
    if (!selectedAnnee) {
      toast.error('Veuillez sélectionner une année');
      return;
    }
    if (!selectedCommune) {
      toast.error('Veuillez sélectionner une commune');
      return;
    }

    // ✅ VÉRIFIER S'IL Y A DES DONNÉES AVANT D'EXPORTER
    if (!hasData) {
      toast.error('Aucune donnée disponible pour l\'exportation. Votre commune ne contient aucun programme, action ou activité pour l\'année ' + selectedAnnee + '. Veuillez vérifier l\'année ou créer des données.');
      return;
    }

    setIsExporting(true);
    try {
      const params = new URLSearchParams();
      params.append('annee', selectedAnnee);
      params.append('communeId', selectedCommune);
      if (selectedSection) params.append('typeSection', selectedSection);

      const response = await fetch(`/api/tableaux-equilibre/export?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'export');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const communeName = communes?.find(c => c.id === selectedCommune)?.nomCommune || 'Commune';
      link.setAttribute('download', `Tableaux_Equilibre_${selectedAnnee}_${communeName}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Export Excel réussi !');
    } catch (error) {
      console.error('Erreur export:', error);
      toast.error('Erreur lors de l\'export Excel');
    } finally {
      setIsExporting(false);
    }
  };



  const handlePrint = async () => {
    if (!selectedAnnee) {
      toast.error('Veuillez sélectionner une année');
      return;
    }
    if (!selectedCommune) {
      toast.error('Veuillez sélectionner une commune');
      return;
    }

    if (!hasData) {
      toast.error('Aucune donnée disponible pour l\'impression. Votre commune ne contient aucun programme, action ou activité pour l\'année ' + selectedAnnee + '. Veuillez vérifier l\'année ou créer des données.');
      return;
    }

    setShowPrintModal(true);
  };

  const confirmPrint = async () => {
    setShowPrintModal(false);
    setIsPrinting(true);

    try {
      const params = new URLSearchParams();
      params.append('annee', selectedAnnee);
      params.append('communeId', selectedCommune);
      if (selectedSection) params.append('typeSection', selectedSection);
      params.append('orientation', printOptions.orientation);
      params.append('format', printOptions.format);

      const response = await fetch(`/api/tableaux-equilibre/imprimer?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'impression');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const communeName = communes?.find(c => c.id === selectedCommune)?.nomCommune || 'Commune';
      link.setAttribute('download', `Tableaux_Equilibre_${selectedAnnee}_${communeName}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Impression PDF réussie !');
    } catch (error) {
      console.error('Erreur impression:', error);
      toast.error('Erreur lors de l\'impression');
    } finally {
      setIsPrinting(false);
    }
  };



  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <div className="flex items-center gap-3">
          <AlertCircle className="text-red-600" size={24} />
          <div>
            <h3 className="font-semibold text-red-800 dark:text-red-300">Erreur de chargement</h3>
            <p className="text-red-600 dark:text-red-400">{error.message}</p>
          </div>
        </div>
      </div>
    );
  }

  const hasData = selectedCommune && tableaux && (tableaux.recettes?.comptesParents?.length > 0 || tableaux.depenses?.comptesParents?.length > 0);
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-3 sm:gap-4">
          <div className="w-full sm:w-auto">
            <h1 className="text-lg sm:text-xl -mt-1 md:text-2xl font-bold dark:text-white flex items-center gap-2">
              Tableaux d'équilibre
            </h1>
            <p className="ml-0 sm:ml-2 text-gray-500 dark:text-gray-400 text-sm sm:text-lg font-bold mt-2 sm:mt-2 sm:-mb-4">
              Vue d'ensemble de l'équilibre budgétaire par commune
            </p>
          </div>
        </div>

        {/* Filtres - VERSION AMÉLIORÉE ET RESPONSIVE */}
        <div className="bg-white dark:bg-slate-950 rounded-xl shadow border border-gray-200 dark:border-gray-800 p-2 sm:p-4 mb-4">
          <h2 className="text-sm sm:text-lg font-semibold text-gray-800 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
            <FileBarChart size={18} className="text-primary-600 flex-shrink-0" />
            <span className="leading-tight">Filtres par commune, année et section</span>
          </h2>

          <div className="space-y-3 sm:space-y-4">
            {/* Ligne 2: Boutons Section + Actions alignés */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 flex-wrap">

              {/* Filtres à gauche (Commune + Année) */}
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                {/* Filtre Commune */}
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-600 pointer-events-none" size={18} />
                  <select
                    value={selectedCommune}
                    onChange={(e) => setSelectedCommune(e.target.value)}
                    className="w-[120px] lg:w-[180px] pl-10 pr-4 py-2 border border-b-2 border-gray-500 rounded-lg dark:bg-slate-900 dark:border-gray-600 
                  dark:text-white focus:ring-2 focus:ring-purple-500 text-sm cursor-pointer"
                  >
                    <option value="">Commune</option>
                    {communes?.map((commune) => (
                      <option key={commune.id} value={commune.id} title={commune.nomCommune}>
                        {commune.nomCommune.length > 35
                          ? commune.nomCommune.substring(0, 16) + '...'
                          : commune.nomCommune}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtre Année */}
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-600 pointer-events-none" size={18} />
                  <input
                    type="number"
                    placeholder="Année"
                    value={tempAnnee}
                    onChange={(e) => setTempAnnee(e.target.value)}
                    className="w-[120px] lg:w-[120px] pl-10 pr-4 py-2 border border-b-2 border-gray-500 rounded-lg font-bold dark:bg-slate-900 dark:border-gray-600 
                  dark:text-white focus:ring-2 focus:ring-primary-500 text-sm w-28"
                  />
                </div>
              </div>


              {/* Boutons Section au centre */}
              <div className="flex justify-center items-center gap-2 w-full sm:w-auto order-first sm:order-none">
                <button
                  onClick={() => setSelectedSection('')}
                  className={`px-3 sm:px-6 py-[9px] rounded font-medium transition-all text-sm ${selectedSection === ''
                    ? 'text-white shadow-lg'
                    : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                    }`}
                  style={selectedSection === '' ? getAccentStyles('background') : {}}
                >
                  TOUTES
                </button>
                <button
                  onClick={() => setSelectedSection('FONCTIONNEMENT')}
                  className={`px-3 sm:px-5 py-2.5 rounded-l-lg  font-bold transition-all text-sm ${selectedSection === 'FONCTIONNEMENT'
                    ? 'text-white shadow-lg'
                    : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                    }`}
                  style={selectedSection === 'FONCTIONNEMENT' ? getAccentStyles('background') : {}}
                >
                  FONCTIONNEMENT
                </button>
                <button
                  onClick={() => setSelectedSection('INVESTISSEMENT')}
                  className={`px-3 sm:px-5 py-2.5 rounded-r-lg font-bold transition-all text-sm ${selectedSection === 'INVESTISSEMENT'
                    ? 'text-white shadow-lg'
                    : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                    }`}
                  style={selectedSection === 'INVESTISSEMENT' ? getAccentStyles('background') : {}}
                >
                  INVESTISSEMENT
                </button>
              </div>

              {/* Boutons Export + Réinitialiser à droite */}
              <div className="flex justify-end w-full sm:w-auto gap-2">
                <button
                  onClick={handleExport}
                  disabled={!selectedCommune || !selectedAnnee || isExporting}
                  className={`px-4 sm:px-6 py-[9px] rounded transition flex items-center justify-center gap-2 text-sm font-bold ${selectedCommune && selectedAnnee && !isExporting
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-green-600 cursor-not-allowed text-white'
                    }`}
                >
                  <Download size={16} />
                  {isExporting ? 'Export...' : 'Exporter'}
                </button>

                <button
                  onClick={handlePrint}
                  disabled={!selectedCommune || !selectedAnnee || isPrinting}
                  className={`px-4 sm:px-6 py-[9px] rounded transition flex items-center justify-center gap-2 text-sm font-bold ${selectedCommune && selectedAnnee && !isPrinting
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-gray-400 cursor-not-allowed text-white'
                    }`}
                >
                  <Printer size={16} />
                  {isPrinting ? 'Impression...' : 'Imprimer'}
                </button>

                <button
                  onClick={resetFilters}
                  className="px-4 sm:px-6 py-[9px] rounded bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300 
                  hover:bg-gray-300 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 text-sm font-bold"
                >
                  <RefreshCw size={16} />
                  Réinitialiser
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Message si pas de commune sélectionnée - VERSION AMÉLIORÉE */}
        {!selectedCommune && (
          //<div className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-orange-100 to-orange-50 dark:from-orange-900/30 dark:via-orange-800/20 dark:to-orange-900/30 border-2 border-orange-300 dark:border-orange-600 rounded-2xl p-8 mb-6 shadow-xl animate-fade-in">
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-10 via-orange-100 to-orange-50 dark:from-orange-900/10 dark:via-orange-800/20 dark:to-orange-900/30 border-2 border-orange-200 dark:border-orange-600 rounded-2xl p-8 mb-6 shadow-xl animate-fade-in">
            {/* Cercles décoratifs animés */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-200/30 dark:bg-orange-700/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-orange-300/20 dark:bg-orange-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>

            <div className="relative flex flex-col md:flex-row items-center gap-6">
              {/* Icône animée */}
              <div className="flex-shrink-0">
                <div className="relative">
                  <div className="absolute inset-0 bg-orange-400/20 rounded-full animate-ping"></div>
                  <div className="relative bg-gradient-to-br from-blue-600 to-orange-400 p-4 rounded-full shadow-lg">
                    <MapPin className="text-white" size={40} strokeWidth={2.5} />
                  </div>
                </div>
              </div>

              {/* Contenu textuel */}
              <div className="flex-1 text-center md:text-left">
                <h3 className="font-bold text-orange-900 dark:text-orange-200 text-2xl mb-3 flex items-center justify-center md:justify-start gap-2">
                  <span className="inline-block animate-bounce">📍</span>
                  Sélection de commune requise
                </h3>
                <p className="text-orange-800 dark:text-orange-300 text-base leading-relaxed mb-4">
                  Veuillez sélectionner une commune dans le filtre ci-dessus pour consulter son tableau d'équilibre budgétaire.
                  Chaque commune dispose de ses propres données de recettes et dépenses.
                </p>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-200 dark:bg-orange-800/40 text-orange-800 dark:text-orange-200 rounded-full text-sm font-medium">
                    <Calendar size={14} />
                    Filtrage par année
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-200 dark:bg-orange-800/40 text-orange-800 dark:text-orange-200 rounded-full text-sm font-medium">
                    <FileBarChart size={14} />
                    Par section budgétaire
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-200 dark:bg-orange-800/40 text-orange-800 dark:text-orange-200 rounded-full text-sm font-medium">
                    <Scale size={14} />
                    Équilibre en temps réel
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedCommune && !hasData && (
          <EmptyStateEquilibre />
        )}

        {hasData && (
          <>
            {/* Bandeau Équilibre - VERSION AMÉLIORÉE */}
            <div className={`b-4 mb-4 rounded-xl shadow-lg overflow-hidden transition-all duration-700 transform
                opacity-0 translate-y-4 animate-slide-up 
                ${estEquilibre
                ? 'bg-gradient-to-r from-slate-600 via-slate-700 to-slate-800'
                : estExcedent
                  ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600'
                  : 'bg-gradient-to-r from-blue-500 via-blue-500 to-pink-400'
              }`}>
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-4">
                {/* Section gauche - Compact avec animation */}
                <div className="flex items-center gap-3 text-white transform transition-all duration-500 delay-100">
                  <div className="p-2 bg-white/20 rounded-full transform hover:scale-110 transition-transform">
                    <Scale size={20} strokeWidth={2.5} className="animate-bounce-gentle" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold">
                      {estEquilibre ? 'Budget Équilibré' : estExcedent ? 'Excédent Budgétaire' : 'Déficit Budgétaire'}
                    </h3>
                    <p className="text-white/80 text-xs sm:text-sm">
                      {estEquilibre
                        ? 'Les recettes et dépenses sont parfaitement équilibrées'
                        : estExcedent
                          ? 'Les recettes dépassent les dépenses'
                          : 'Les dépenses dépassent les recettes'}
                    </p>
                  </div>
                </div>
                {/* Section droite - Solde Compact avec animation */}
                <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/30 
                 transform transition-all duration-500 delay-200 hover:scale-105">
                  <div className="flex justify-between items-center text-white/80 text-xs font-bold uppercase tracking-wide mb-1">
                    <p className="text-xl mr-4">SOLDE : </p>
                    <span className="text-lg sm:text-xl font-bold text-white">
                      {new Intl.NumberFormat('fr-FR').format(Math.abs(solde))} Ar
                    </span>
                  </div>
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
                    Total: {new Intl.NumberFormat('fr-FR').format(tableaux.recettes?.totalGeneral || 0)} Ar
                  </p>
                </div>

                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <table className="min-w-full text-sm sm:text-base">
                    <thead className="bg-gray-100 dark:bg-slate-800">
                      <tr className="border-b dark:border-gray-700">
                        <th className="px-2 sm:px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">N°</th>
                        <th className="px-2 sm:px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Libellé</th>
                        <th className="px-2 sm:px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Compte Administratif</th>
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
                            <div className="text-sm font-medium max-w-[180px] truncate text-gray-900 dark:text-white">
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
                        <td colSpan="4" className="px-3 sm:px-4 py-4 text-gray-900 dark:text-white">
                          TOTAL GÉNÉRAL RECETTES
                        </td>
                        <td className="px-3 sm:px-4 py-4 text-right text-green-700 dark:text-green-400">
                          {/*{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(tableaux.recettes?.totalGeneral || 0)}*/}
                          {new Intl.NumberFormat('fr-FR').format(tableaux.recettes?.totalGeneral || 0)} Ar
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
                    Total: {new Intl.NumberFormat('fr-FR').format(tableaux.depenses?.totalGeneral || 0)} Ar
                  </p>
                </div>

                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <table className="min-w-full text-sm sm:text-base">
                    <thead className="bg-gray-100 dark:bg-slate-800">
                      <tr className="border-b dark:border-gray-700">
                        <th className="px-2 sm:px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">N°</th>
                        <th className="px-2 sm:px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Libellé</th>
                        <th className="px-2 sm:px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Compte Administratif</th>
                        <th className="px-2 sm:px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 whitespace-nowrap">Budget Prévisionnel</th>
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
                            <div className="text-sm font-medium max-w-[180px] truncate text-gray-900 dark:text-white">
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
                        <td colSpan="4" className="px-3 sm:px-4 py-3 text-gray-900 dark:text-white">
                          TOTAL GÉNÉRAL DÉPENSES
                        </td>
                        <td className="px-3 sm:px-4 py-3 text-right text-red-700 dark:text-red-400">
                          {new Intl.NumberFormat('fr-FR').format(tableaux.depenses?.totalGeneral || 0)} Ar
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
                    {new Intl.NumberFormat('fr-FR').format(tableaux.equilibre?.totalRecettes || 0)} Ar
                  </p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm text-red-700 dark:text-red-400 font-medium mb-1">Total Dépenses</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {new Intl.NumberFormat('fr-FR').format(tableaux.equilibre?.totalDepenses || 0)} Ar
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
                    {new Intl.NumberFormat('fr-FR').format(Math.abs(solde))} Ar
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>




      {/* ✅ MODAL OPTIONS D'IMPRESSION - INSÉRER ICI */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-xl font-bold mb-4 dark:text-white">Options d'impression</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 dark:text-gray-300">Orientation</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPrintOptions({ ...printOptions, orientation: 'portrait' })}
                    className={`flex-1 py-2 px-4 rounded border ${printOptions.orientation === 'portrait'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 dark:border-gray-600 dark:text-gray-300'
                      }`}
                  >
                    Portrait
                  </button>
                  <button
                    onClick={() => setPrintOptions({ ...printOptions, orientation: 'landscape' })}
                    className={`flex-1 py-2 px-4 rounded border ${printOptions.orientation === 'landscape'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 dark:border-gray-600 dark:text-gray-300'
                      }`}
                  >
                    Paysage
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 dark:text-gray-300">Format</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPrintOptions({ ...printOptions, format: 'A4' })}
                    className={`flex-1 py-2 px-4 rounded border ${printOptions.format === 'A4'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 dark:border-gray-600 dark:text-gray-300'
                      }`}
                  >
                    A4
                  </button>
                  <button
                    onClick={() => setPrintOptions({ ...printOptions, format: 'A3' })}
                    className={`flex-1 py-2 px-4 rounded border ${printOptions.format === 'A3'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 dark:border-gray-600 dark:text-gray-300'
                      }`}
                  >
                    A3
                  </button>
                  <button
                    onClick={() => setPrintOptions({ ...printOptions, format: 'Letter' })}
                    className={`flex-1 py-2 px-4 rounded border ${printOptions.format === 'Letter'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 dark:border-gray-600 dark:text-gray-300'
                      }`}
                  >
                    Letter
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setShowPrintModal(false)}
                className="flex-1 py-2 px-4 rounded border border-gray-300 dark:border-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                Annuler
              </button>
              <button
                onClick={confirmPrint}
                className="flex-1 py-2 px-4 rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                Imprimer
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
};

export default TableauxEquilibreAdmin;