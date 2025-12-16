import React, { useState, useContext, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import Chart from 'react-apexcharts';
import { FileText, Activity, List, Wallet, TrendingUp, TrendingDown, DollarSign, AlertCircle, Calendar } from 'lucide-react';

// ==================== COMPOSANTS ====================

const StatCard = ({ title, value, icon: Icon, gradient, subtitle }) => (
  <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm hover:shadow-lg transition-all">
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <p className="text-md font-xl text-gray-900 dark:text-white">{title}</p>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
          {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
        </h3>
        {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
      </div>
      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
        <Icon className="w-10 h-10 text-white" />
      </div>
    </div>
  </div>
);

const DashboardSkeleton = () => {
  return (
    <div className="space-y-6 w-full overflow-hidden">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-3/4 animate-shimmer"></div>
                <div className="h-8 bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300 dark:from-gray-600 dark:via-gray-500 dark:to-gray-600 rounded w-1/2 animate-shimmer"></div>
              </div>
              <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 animate-shimmer flex-shrink-0"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Skeleton pour Actions, Activités, Budgets - MODIFIÉ pour 3 colonnes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm overflow-hidden">
            <div className="h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-48 mb-4 animate-shimmer"></div>
            <div className="w-full h-64 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 rounded-lg animate-shimmer"></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm overflow-hidden">
            <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-1/3 mb-3 animate-shimmer"></div>
            <div className="w-full h-48 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 rounded-lg animate-shimmer"></div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 rounded-xl p-6 overflow-hidden animate-shimmer">
        <div className="h-6 bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300 dark:from-gray-600 dark:via-gray-500 dark:to-gray-600 rounded w-1/4 mb-4 animate-shimmer"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-xl p-5 overflow-hidden">
              <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-2/3 mb-3 animate-shimmer"></div>
              <div className="h-8 bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300 dark:from-gray-600 dark:via-gray-500 dark:to-gray-600 rounded w-3/4 mb-3 animate-shimmer"></div>
              <div className="space-y-2">
                <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-shimmer"></div>
                <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded animate-shimmer"></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center items-center py-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">Chargement des données de la commune...</span>
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite linear;
          background-size: 1000px 100%;
        }
      `}</style>
    </div>
  );
};

// ==================== COMPOSANT PRINCIPAL ====================

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const [selectedAnnee, setSelectedAnnee] = useState(new Date().getFullYear());
  const [minLoadingTime, setMinLoadingTime] = useState(true);

  useEffect(() => {
    setMinLoadingTime(true);
    const timer = setTimeout(() => {
      setMinLoadingTime(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, [selectedAnnee]);

  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['user-dashboard', selectedAnnee],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('annee', selectedAnnee);

      const response = await axios.get(`/api/dashboard/user?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    },
    retry: 1
  });

  const communeData = dashboardData?.commune;

  // ==================== GRAPHIQUES ====================

  // MODIFIÉ: Actions par Type - PIEECHART au lieu de DonutChart
  const actionsPie = {
    options: {
      chart: { type: 'pie', fontFamily: 'Inter' },
      labels: ['Administration', 'Développement', 'Santé'],
      colors: ['#1e1b4b', '#6366f1', '#db2777'],
      legend: { position: 'bottom', fontSize: '12px' },
      dataLabels: { enabled: true, style: { fontSize: '12px', fontWeight: 'bold' } },
      tooltip: { theme: 'dark' }
    },
    series: communeData?.actionsParType?.map(a => a.count) || [0, 0, 0]
  };

  const activitesDonut = {
    options: {
      chart: { type: 'donut', fontFamily: 'Inter' },
      labels: ['Administration', 'Développement', 'Santé'],
      colors: ['#3b82f6', '#8b5cf6', '#ec4899'],
      legend: { position: 'bottom', fontSize: '12px' },
      dataLabels: { enabled: true, style: { fontSize: '12px' } },
      plotOptions: {
        pie: {
          donut: {
            size: '65%',
            labels: { show: true, total: { show: true, label: 'Total Activités', fontSize: '16px', fontWeight: 'bold' } }
          }
        }
      },
      tooltip: { theme: 'dark' }
    },
    series: communeData?.activitesParType?.map(a => a.count) || [0, 0, 0]
  };

  const budgetBar = {
    options: {
      chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'Inter' },
      plotOptions: { bar: { borderRadius: 10, columnWidth: '40px', distributed: false } },
      dataLabels: { enabled: false },
      xaxis: {
        categories: ['Administration', 'Développement', 'Santé'],
        labels: { style: { colors: '#64748b', fontSize: '14px', fontWeight: '500' } },
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: { show: false },
      colors: ['#4318FF', '#8b5cf6'],
      fill: {
        type: 'gradient',
        gradient: { type: 'vertical', shadeIntensity: 1, opacityFrom: 0.85, opacityTo: 1, stops: [0, 100] }
      },
      grid: { show: false },
      legend: { position: 'top', fontSize: '12px' },
      tooltip: { theme: 'dark' }
    },
    series: [
      {
        name: 'Fonctionnement',
        data: [
          communeData?.budgetsParType?.administrationCoordination?.fonctionnement || 0,
          communeData?.budgetsParType?.developpementEconomie?.fonctionnement || 0,
          communeData?.budgetsParType?.sante?.fonctionnement || 0
        ]
      },
      {
        name: 'Investissement',
        data: [
          communeData?.budgetsParType?.administrationCoordination?.investissement || 0,
          communeData?.budgetsParType?.developpementEconomie?.investissement || 0,
          communeData?.budgetsParType?.sante?.investissement || 0
        ]
      }
    ]
  };

  const recettesDepensesPie = {
    options: {
      chart: { type: 'pie', fontFamily: 'Inter' },
      labels: ['Recettes', 'Dépenses'],
      colors: ['#10b981', '#ef4444'],
      legend: { position: 'bottom', fontSize: '12px' },
      dataLabels: { enabled: true, style: { fontSize: '12px' } },
      tooltip: { theme: 'dark', y: { formatter: (val) => `${val.toLocaleString('fr-FR')} Ar` } }
    },
    series: [communeData?.recettes?.total || 0, communeData?.depenses?.total || 0]
  };

  const recettesArea = {
    options: {
      chart: { type: 'area', toolbar: { show: false }, height: 200 },
      dataLabels: { enabled: false },
      stroke: { curve: 'smooth', width: 2 },
      fill: {
        type: 'gradient',
        gradient: { shadeIntensity: 1, opacityFrom: 0.7, opacityTo: 0.2, stops: [0, 90, 100] }
      },
      xaxis: {
        categories: ['Fonctionnement', 'Investissement'],
        labels: { style: { colors: '#A3AED0', fontSize: '12px' } },
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: {
        labels: {
          style: { colors: '#A3AED0', fontSize: '12px' },
          formatter: (val) => `${(val / 1000000).toFixed(1)}M`
        }
      },
      colors: ['#10b981'],
      grid: {
        borderColor: '#E5E7EB',
        strokeDashArray: 5,
        yaxis: { lines: { show: true } },
        xaxis: { lines: { show: false } }
      },
      tooltip: { theme: 'dark', y: { formatter: (val) => `${val.toLocaleString('fr-FR')} Ar` } }
    },
    series: [{
      name: 'Recettes',
      data: [communeData?.recettes?.fonctionnement || 0, communeData?.recettes?.investissement || 0]
    }]
  };

  const depensesBar = {
    options: {
      chart: { type: 'bar', toolbar: { show: false }, height: 200 },
      plotOptions: { bar: { horizontal: true, borderRadius: 8, dataLabels: { position: 'top' } } },
      dataLabels: {
        enabled: true,
        formatter: (val) => `${(val / 1000000).toFixed(1)}M`,
        style: { fontSize: '11px', colors: ['#fff'] },
        offsetX: 30
      },
      xaxis: {
        categories: ['Fonctionnement', 'Investissement'],
        labels: {
          style: { colors: '#A3AED0', fontSize: '12px' },
          formatter: (val) => `${(val / 1000000).toFixed(0)}M`
        }
      },
      yaxis: { labels: { style: { colors: '#A3AED0', fontSize: '12px' } } },
      colors: ['#ef4444'],
      fill: {
        type: 'gradient',
        gradient: {
          shade: 'dark',
          type: 'horizontal',
          shadeIntensity: 0.5,
          gradientToColors: ['#dc2626'],
          opacityFrom: 1,
          opacityTo: 0.8,
          stops: [0, 100]
        }
      },
      grid: {
        borderColor: '#E5E7EB',
        xaxis: { lines: { show: true } },
        yaxis: { lines: { show: false } }
      },
      tooltip: { theme: 'dark', y: { formatter: (val) => `${val.toLocaleString('fr-FR')} Ar` } }
    },
    series: [{
      name: 'Dépenses',
      data: [communeData?.depenses?.fonctionnement || 0, communeData?.depenses?.investissement || 0]
    }]
  };

  const shouldShowSkeleton = isLoading || minLoadingTime;

  // ==================== RENDU ====================

  return (
    <div className="p-7 bg-white dark:bg-slate-950 min-h-screen overflow-x-hidden">
      <div className="mb-5 max-w-full">
        <h1 className="text-2xl -mt-1 font-bold px-1 text-gray-900 dark:text-white mb-1">
          Dashboard {/*- {user?.commune?.nomCommune || 'Commune'}*/}
        </h1>
        {/*<p className="text-sm text-gray-600 dark:text-gray-400 px-1 mb-4">
          District: {user?.commune?.district?.nomDistrict || 'N/A'}
        </p>*/}

        <div className="relative mt-2">
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
          <input
            type="number"
            value={selectedAnnee}
            onChange={(e) => setSelectedAnnee(e.target.value)}
            className="pl-11 pr-2 py-2.5 border dark:border-gray-600 rounded-lg dark:bg-slate-900 dark:text-white text-sm w-32 focus:ring-2 focus:ring-blue-500"
            placeholder="Année"
            min="1900"
            max="2100"
          />
        </div>
      </div>

      <div className="max-w-full overflow-hidden">
        {shouldShowSkeleton ? <DashboardSkeleton /> : error ? (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
              <div>
                <h3 className="text-lg font-semibold text-red-900 dark:text-red-200">Erreur de chargement</h3>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                  {error.message || 'Impossible de charger les données du dashboard'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 3 CARTES FINANCIÈRES */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard
                title="Total Recettes"
                value={`${(communeData?.recettes?.total || 0).toLocaleString('fr-FR')} Ar`}
                icon={TrendingUp}
                gradient="from-green-500 to-emerald-600"
              />
              <StatCard
                title="Total Dépenses"
                value={`${(communeData?.depenses?.total || 0).toLocaleString('fr-FR')} Ar`}
                icon={TrendingDown}
                gradient="from-red-500 to-rose-600"
              />
              <StatCard
                title={communeData?.solde?.statut === 'EXCEDENT' ? 'Excédent' : 'Déficit'}
                value={`${Math.abs(communeData?.solde?.montant || 0).toLocaleString('fr-FR')} Ar`}
                icon={DollarSign}
                gradient={communeData?.solde?.statut === 'EXCEDENT' ? 'from-blue-500 to-cyan-600' : 'from-orange-500 to-amber-600'}
              />
            </div>

            {/* 4 CARTES STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Programmes" value={communeData?.statistiques?.totalProgrammes || 0} icon={FileText} gradient="from-indigo-500 to-indigo-600" />
              <StatCard title="Actions" value={communeData?.statistiques?.totalActions || 0} icon={Activity} gradient="from-violet-500 to-violet-600" />
              <StatCard title="Activités" value={communeData?.statistiques?.totalActivites || 0} icon={List} gradient="from-fuchsia-500 to-fuchsia-600" />
              <StatCard title="Comptes" value={communeData?.statistiques?.totalComptes || 0} icon={Wallet} gradient="from-rose-500 to-rose-600" />
            </div>

            {/* GRAPHIQUES LIGNE 1 - MODIFIÉ: 3 colonnes au lieu de 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Actions par Type</h3>
                <Chart options={actionsPie.options} series={actionsPie.series} type="pie" height={240} />
              </div>

              <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Activités par Type</h3>
                <Chart options={activitesDonut.options} series={activitesDonut.series} type="donut" height={240} />
              </div>

              <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Budgets par Type</h3>
                <Chart options={budgetBar.options} series={budgetBar.series} type="bar" height={240} />
              </div>
            </div>

            {/* GRAPHIQUES LIGNE 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-4 shadow-sm overflow-hidden">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Recettes vs Dépenses</h3>
                <Chart options={recettesDepensesPie.options} series={recettesDepensesPie.series} type="pie" height={240} />
              </div>

              <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-4 shadow-sm overflow-hidden">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Recettes par Section</h3>
                <Chart options={recettesArea.options} series={recettesArea.series} type="area" height={240} />
              </div>

              <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-4 shadow-sm overflow-hidden">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Dépenses par Section</h3>
                <Chart options={depensesBar.options} series={depensesBar.series} type="bar" height={240} />
              </div>
            </div>

            {/* RÉSUMÉ FINANCIER */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 rounded-xl p-5 shadow-sm overflow-hidden">
              <h3 className="text-lg font-bold dark:text-white mb-4">Résumé Financier {selectedAnnee}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Recettes</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400 break-words">
                    {(communeData?.recettes?.total || 0).toLocaleString('fr-FR')} Ar
                  </p>
                  <div className="mt-3 space-y-1 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-600 dark:text-gray-400 flex-shrink-0">Fonctionnement:</span>
                      <span className="font-semibold dark:text-white text-right break-words">
                        {(communeData?.recettes?.fonctionnement || 0).toLocaleString('fr-FR')} Ar
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-600 dark:text-gray-400 flex-shrink-0">Investissement:</span>
                      <span className="font-semibold dark:text-white text-right break-words">
                        {(communeData?.recettes?.investissement || 0).toLocaleString('fr-FR')} Ar
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl p-4">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Dépenses</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400 break-words">
                    {(communeData?.depenses?.total || 0).toLocaleString('fr-FR')} Ar
                  </p>
                  <div className="mt-3 space-y-1 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-600 dark:text-gray-400 flex-shrink-0">Fonctionnement:</span>
                      <span className="font-semibold dark:text-white text-right break-words">
                        {(communeData?.depenses?.fonctionnement || 0).toLocaleString('fr-FR')} Ar
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-600 dark:text-gray-400 flex-shrink-0">Investissement:</span>
                      <span className="font-semibold dark:text-white text-right break-words">
                        {(communeData?.depenses?.investissement || 0).toLocaleString('fr-FR')} Ar
                      </span>
                    </div>
                  </div>
                </div>

                <div className={`bg-white dark:bg-slate-900 rounded-xl p-4 border-2 ${
                  communeData?.solde?.statut === 'EXCEDENT' ? 'border-green-500' : 'border-red-500'
                }`}>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Solde Budgétaire</p>
                  <p className={`text-2xl font-bold break-words ${
                    communeData?.solde?.statut === 'EXCEDENT' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {Math.abs(communeData?.solde?.montant || 0).toLocaleString('fr-FR')} Ar
                  </p>
                  <div className="mt-3 flex justify-between text-xs gap-2">
                    <span className="text-gray-600 dark:text-gray-400 flex-shrink-0">
                      {communeData?.solde?.statut === 'EXCEDENT' ? 'Excédent' : 'Déficit'}
                    </span>
                    <span className={`font-bold ${
                      communeData?.solde?.statut === 'EXCEDENT' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {Math.abs(parseFloat(communeData?.solde?.pourcentage || 0)).toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {!communeData?.statistiques?.totalProgrammes && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  <div>
                    <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-200">
                      Aucune donnée pour {selectedAnnee}
                    </h3>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                      Les graphiques affichent des valeurs vides en attendant que vous ajoutiez des programmes, actions et activités.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;