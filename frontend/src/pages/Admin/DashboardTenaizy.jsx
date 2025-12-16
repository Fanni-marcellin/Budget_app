import React, { useState, useContext, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import Chart from 'react-apexcharts';
import {
  Building2,
  MapPin,
  Users,
  FileText,
  Activity,
  List,
  Wallet,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Calendar,
  MapPinned
} from 'lucide-react';

// Card élégante
const StatCard = ({ title, value, icon: Icon, gradient }) => (
  <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm hover:shadow-lg transition-all">
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <p className="text-md font-xl text-gray-900 dark:text-white">{title}</p>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
          {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
        </h3>
      </div>
      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
        <Icon className="w-10 h-10 text-white" />
      </div>
    </div>
  </div>
);

// Skeleton de chargement avec délai minimum de 6 secondes - Style Facebook/YouTube
const DashboardSkeleton = () => {
  return (
    <div className="space-y-6 w-full overflow-hidden">
      {/* Stats Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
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

      {/* Charts Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 animate-shimmer flex-shrink-0"></div>
              <div className="h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-48 animate-shimmer"></div>
            </div>
            <div className="w-full h-64 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 rounded-lg animate-shimmer"></div>
          </div>
        ))}
      </div>

      {/* Loading Text */}
      <div className="flex justify-center items-center py-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">Chargement des données...</span>
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite linear;
          background-size: 1000px 100%;
        }
      `}</style>
    </div>
  );
};

// Alerte solde
const SoldeAlert = ({ commune, solde }) => {
  if (!solde) return null;
  const isExcedent = solde.statut === 'EXCEDENT';

  return (
    <div className={`rounded-xl p-6 border-l-4 ${isExcedent
      ? 'bg-green-50 dark:bg-green-900/20 border-green-500'
      : 'bg-red-50 dark:bg-red-900/20 border-red-500'
      }`}>
      <div className="flex items-start gap-4">
        {isExcedent ? (
          <div className="p-3 bg-green-100 dark:bg-green-800/30 rounded-full">
            <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
        ) : (
          <div className="p-3 bg-red-100 dark:bg-red-800/30 rounded-full">
            <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
        )}
        <div>
          <h3 className={`text-lg font-bold ${isExcedent ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
            }`}>
            {commune?.nomCommune} - {isExcedent ? 'Excédent Budgétaire' : 'Déficit Budgétaire'}
          </h3>
          <p className={`text-3xl font-bold mt-1 ${isExcedent ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
            {solde.montant.toLocaleString('fr-FR')} Ar ({Math.abs(parseFloat(solde.pourcentage)).toFixed(2)}%)
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {isExcedent ? 'Les recettes dépassent les dépenses ✓' : 'Les dépenses dépassent les recettes ⚠'}
          </p>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState(new Date().getFullYear());
  const [minLoadingTime, setMinLoadingTime] = useState(true);

  // Gérer le temps de chargement minimum de 6 secondes
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinLoadingTime(false);
    }, 6000);

    return () => clearTimeout(timer);
  }, [selectedCommune, selectedAnnee]);

  // Réinitialiser le timer quand les filtres changent
  useEffect(() => {
    setMinLoadingTime(true);
  }, [selectedCommune, selectedAnnee]);

  const { data: communes } = useQuery({
    queryKey: ['communes'],
    queryFn: async () => {
      const response = await axios.get('/api/communes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['admin-dashboard', selectedCommune, selectedAnnee],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCommune) params.append('communeId', selectedCommune);
      params.append('annee', selectedAnnee);

      const response = await axios.get(`/api/dashboard/admin?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  const adminStats = dashboardData?.admin;
  const communeData = dashboardData?.commune;

  // DonutChart - Approuvés
  const approuvesOptions = {
    chart: { type: 'donut', fontFamily: 'Inter' },
    labels: ['Administration', 'Développement', 'Santé'],
    colors: ['#1e1b4b', '#6366f1', '#db2777'],
    legend: { position: 'bottom', fontSize: '12px' },
    dataLabels: { enabled: true, style: { fontSize: '12px', fontWeight: 'bold' } },
    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          labels: { show: true, total: { show: true, label: 'Approuvés', fontSize: '16px' } }
        }
      }
    },
    tooltip: { theme: 'dark' }
  };
  const approuvesSeries = adminStats?.programmesApprouves?.map(p => p.count) || [0, 0, 0];

  // PieChart - Rejetés
  const rejetesOptions = {
    chart: { type: 'pie', fontFamily: 'Inter' },
    labels: ['Administration', 'Développement', 'Santé'],
    colors: ['#2b0ea8ff', '#1e7ac5d7', '#e21ca7ff'],
    legend: { position: 'bottom', fontSize: '12px' },
    dataLabels: { enabled: true, style: { fontSize: '12px' } },
    tooltip: { theme: 'dark' }
  };
  const rejetesSeries = adminStats?.programmesRejetes?.map(p => p.count) || [0, 0, 0];

  // BarChart - En Attente (CORRIGÉ POUR ÊTRE BLEU)
  const enAttenteOptions = {
    chart: { type: 'bar', height: "100%", fontFamily: 'Inter', toolbar: { show: false } },
    plotOptions: {
      bar: {
        borderRadius: 10,
        columnWidth: '40px',
        distributed: false // Changé de true à false pour uniformiser la couleur
      }
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: ['Administration', 'Développement', 'Santé'],
      labels: { 
        style: { 
          colors: '#64748b', // Couleur plus visible
          fontSize: '14px', 
          fontWeight: '500' 
        } 
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: { show: false },
    colors: ['#3b82f6'], // Bleu uniforme pour toutes les barres
    fill: {
      type: 'gradient',
      gradient: {
        type: 'vertical',
        shadeIntensity: 1,
        opacityFrom: 0.85,
        opacityTo: 1,
        stops: [0, 100],
        colorStops: [
          {
            offset: 0,
            color: '#3b82f6',
            opacity: 0.85
          },
          {
            offset: 100,
            color: '#1d4ed8',
            opacity: 1
          }
        ]
      }
    },
    grid: { show: false },
    legend: { show: false },
    tooltip: { theme: 'dark' }
  };
  const enAttenteSeries = [{
    name: 'En Attente',
    data: adminStats?.programmesEnAttente?.map(p => p.count) || [0, 0, 0]
  }];

  // Si commune sélectionnée
  let actionsDonut, activitesDonut, budgetBar, recettesDepensesPie, recettesBar, depensesBar, evolutionLine;

  if (communeData) {
    actionsDonut = {
      options: {
        chart: { type: 'donut' },
        labels: ['Administration', 'Développement', 'Santé'],
        colors: ['#3b82f6', '#8b5cf6', '#ec4899'],
        legend: { position: 'bottom', fontSize: '12px' },
        plotOptions: { pie: { donut: { size: '65%', labels: { show: true, total: { show: true, label: 'Actions' } } } } },
        tooltip: { theme: 'dark' }
      },
      series: communeData.actionsParType?.map(a => a.count) || [0, 0, 0]
    };

    activitesDonut = {
      options: { ...actionsDonut.options, plotOptions: { pie: { donut: { size: '65%', labels: { show: true, total: { show: true, label: 'Activités' } } } } } },
      series: communeData.activitesParType?.map(a => a.count) || [0, 0, 0]
    };

    budgetBar = {
      options: {
        chart: { type: 'bar', toolbar: { show: false } },
        plotOptions: { bar: { borderRadius: 10, columnWidth: '40px' } },
        dataLabels: { enabled: false },
        xaxis: {
          categories: ['Administration', 'Développement', 'Santé'],
          labels: { style: { colors: '#A3AED0', fontSize: '14px' } },
          axisBorder: { show: false },
          axisTicks: { show: false }
        },
        yaxis: { show: false },
        colors: ['#4318FF', '#8b5cf6'],
        fill: {
          type: 'gradient',
          gradient: {
            type: 'vertical',
            shadeIntensity: 1,
            opacityFrom: 0.7,
            opacityTo: 0.9
          }
        },
        grid: { show: false },
        legend: { position: 'top', fontSize: '12px' },
        tooltip: { theme: 'dark' }
      },
      series: [
        {
          name: 'Fonctionnement', data: [
            communeData.budgetsParType?.administrationCoordination?.fonctionnement || 0,
            communeData.budgetsParType?.developpementEconomie?.fonctionnement || 0,
            communeData.budgetsParType?.sante?.fonctionnement || 0
          ]
        },
        {
          name: 'Investissement', data: [
            communeData.budgetsParType?.administrationCoordination?.investissement || 0,
            communeData.budgetsParType?.developpementEconomie?.investissement || 0,
            communeData.budgetsParType?.sante?.investissement || 0
          ]
        }
      ]
    };

    recettesDepensesPie = {
      options: {
        chart: { type: 'pie' },
        labels: ['Recettes', 'Dépenses'],
        colors: ['#10b981', '#ef4444'],
        legend: { position: 'bottom', fontSize: '12px' },
        dataLabels: { enabled: true },
        tooltip: { theme: 'dark' }
      },
      series: [communeData.recettes?.total || 0, communeData.depenses?.total || 0]
    };

    recettesBar = {
      options: {
        chart: { type: 'bar', toolbar: { show: false } },
        plotOptions: { bar: { horizontal: true, borderRadius: 6 } },
        dataLabels: { enabled: true, formatter: (val) => `${(val / 1000000).toFixed(1)}M` },
        xaxis: { categories: ['Fonctionnement', 'Investissement'] },
        colors: ['#10b981'],
        tooltip: { theme: 'dark' }
      },
      series: [{ name: 'Recettes', data: [communeData.recettes?.fonctionnement || 0, communeData.recettes?.investissement || 0] }]
    };

    depensesBar = {
      options: { ...recettesBar.options, colors: ['#ef4444'] },
      series: [{ name: 'Dépenses', data: [communeData.depenses?.fonctionnement || 0, communeData.depenses?.investissement || 0] }]
    };

    evolutionLine = {
      options: {
        chart: {
          toolbar: { show: false },
          dropShadow: {
            enabled: true,
            top: 13,
            left: 0,
            blur: 10,
            opacity: 0.1,
            color: '#4318FF'
          }
        },
        colors: ['#10b981', '#ef4444'],
        markers: {
          size: 0,
          colors: 'white',
          strokeColors: ['#10b981', '#ef4444'],
          strokeWidth: 2,
          strokeOpacity: 0.9,
          fillOpacity: 1,
          shape: 'circle'
        },
        tooltip: { theme: 'dark' },
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', type: 'gradient', width: 3 },
        xaxis: {
          categories: ['Fonctionnement', 'Investissement'],
          labels: { style: { colors: '#A3AED0', fontSize: '14px', fontWeight: '500' } },
          axisBorder: { show: false },
          axisTicks: { show: false }
        },
        yaxis: { show: false },
        legend: { show: true, position: 'top' },
        grid: { show: false }
      },
      series: [
        { name: 'Recettes', data: [communeData.recettes?.fonctionnement || 0, communeData.recettes?.investissement || 0] },
        { name: 'Dépenses', data: [communeData.depenses?.fonctionnement || 0, communeData.depenses?.investissement || 0] }
      ]
    };
  }

  // Afficher le skeleton si en chargement OU si le temps minimum n'est pas écoulé
  const shouldShowSkeleton = isLoading || minLoadingTime;

  return (
    <div className="p-6 bg-white dark:bg-slate-950 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold px-1 text-gray-900 dark:text-white mb-4">Dashboard</h1>
        <div className="flex gap-3">
          {/* Select Commune avec icône */}
          <div className="relative flex-1 max-w-md">
            <MapPinned className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <select
              value={selectedCommune}
              onChange={(e) => setSelectedCommune(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 border dark:border-gray-600 rounded-lg dark:bg-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              <option value="">Toutes les communes</option>
              {communes?.map((c) => (
                <option key={c.id} value={c.id}>{c.nomCommune} ({c.district.nomDistrict})</option>
              ))}
            </select>
          </div>
          
          {/* Input Année avec icône */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              type="number"
              value={selectedAnnee}
              onChange={(e) => setSelectedAnnee(e.target.value)}
              className="pl-11 pr-4 py-2.5 border dark:border-gray-600 rounded-lg dark:bg-slate-900 dark:text-white text-sm w-40 focus:ring-2 focus:ring-blue-500"
              placeholder="Année"
              min="1900"
              max="2100"
            />
          </div>
        </div>
      </div>

      {shouldShowSkeleton ? <DashboardSkeleton /> : (
        <div className="space-y-6">
          {/* SECTION ADMIN */}
          <div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard title="Nombre total de Districts" value={adminStats?.statistiquesGlobales?.totalDistricts} icon={Building2} gradient="from-blue-500 to-blue-600" />
                <StatCard title="Nombre total de Communes" value={adminStats?.statistiquesGlobales?.totalCommunes} icon={MapPin} gradient="from-cyan-500 to-cyan-600" />
                <StatCard title="Nombre total d'Utilisateurs" value={adminStats?.statistiquesGlobales?.totalUsers} icon={Users} gradient="from-purple-500 to-purple-600" />
                <StatCard title="Total total de Programmes" value={adminStats?.statistiquesGlobales?.totalProgrammesAnnee} icon={FileText} gradient="from-pink-500 to-pink-600" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Programmes Approuvés</h3>
                  </div>
                  <Chart options={approuvesOptions} series={approuvesSeries} type="donut" height={280} />
                </div>

                <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <XCircle className="w-6 h-6 text-red-600" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Programmes Rejetés</h3>
                  </div>
                  <Chart options={rejetesOptions} series={rejetesSeries} type="pie" height={280} />
                </div>

                <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-6 h-6 text-yellow-600" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Programmes En Attente</h3>
                  </div>
                  <Chart options={enAttenteOptions} series={enAttenteSeries} type="bar" height={280} />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION COMMUNE */}
          {communeData && (
            <div className="border-t-4 border-blue-500 pt-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Commune: {communeData.commune?.nomCommune} ({communeData.commune?.district?.nomDistrict})
              </h2>

              {communeData.solde && <div className="mb-4"><SoldeAlert commune={communeData.commune} solde={communeData.solde} /></div>}

              <div className="grid grid-cols-4 gap-4 mb-6">
                <StatCard title="Programmes" value={communeData.statistiques?.totalProgrammes} icon={FileText} gradient="from-indigo-500 to-indigo-600" />
                <StatCard title="Actions" value={communeData.statistiques?.totalActions} icon={Activity} gradient="from-violet-500 to-violet-600" />
                <StatCard title="Activités" value={communeData.statistiques?.totalActivites} icon={List} gradient="from-fuchsia-500 to-fuchsia-600" />
                <StatCard title="Comptes" value={communeData.statistiques?.totalComptes} icon={Wallet} gradient="from-rose-500 to-rose-600" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Actions par Type</h3>
                  <Chart options={actionsDonut.options} series={actionsDonut.series} type="donut" height={260} />
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Activités par Type</h3>
                  <Chart options={activitesDonut.options} series={activitesDonut.series} type="donut" height={260} />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Budgets par Type de Programme</h3>
                  <Chart options={budgetBar.options} series={budgetBar.series} type="bar" height={260} />
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Recettes vs Dépenses</h3>
                  <Chart options={recettesDepensesPie.options} series={recettesDepensesPie.series} type="pie" height={260} />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Recettes par Section</h3>
                  <Chart options={recettesBar.options} series={recettesBar.series} type="bar" height={220} />
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Dépenses par Section</h3>
                  <Chart options={depensesBar.options} series={depensesBar.series} type="bar" height={220} />
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Évolution par Section</h3>
                  <Chart options={evolutionLine.options} series={evolutionLine.series} type="area" height={220} />
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 rounded-xl p-5 mt-4">
                <h3 className="text-lg font-bold dark:text-white mb-4">Résumé Financier {selectedAnnee}</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-slate-900 rounded-xl p-4">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Recettes</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {(communeData.recettes?.total || 0).toLocaleString('fr-FR')} Ar
                    </p>
                    <div className="mt-3 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Fonctionnement:</span>
                        <span className="font-semibold dark:text-white">{(communeData.recettes?.fonctionnement || 0).toLocaleString('fr-FR')} Ar</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Investissement:</span>
                        <span className="font-semibold dark:text-white">{(communeData.recettes?.investissement || 0).toLocaleString('fr-FR')} Ar</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-xl p-4">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Dépenses</p>
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                      {(communeData.depenses?.total || 0).toLocaleString('fr-FR')} Ar
                    </p>
                    <div className="mt-3 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Fonctionnement:</span>
                        <span className="font-semibold dark:text-white">{(communeData.depenses?.fonctionnement || 0).toLocaleString('fr-FR')} Ar</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Investissement:</span>
                        <span className="font-semibold dark:text-white">{(communeData.depenses?.investissement || 0).toLocaleString('fr-FR')} Ar</span>
                      </div>
                    </div>
                  </div>

                  <div className={`bg-white dark:bg-slate-900 rounded-xl p-4 border-2 ${communeData.solde?.statut === 'EXCEDENT' ? 'border-green-500' : 'border-red-500'
                    }`}>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Solde Budgétaire</p>
                    <p className={`text-2xl font-bold ${communeData.solde?.statut === 'EXCEDENT' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      }`}>
                      {Math.abs(communeData.solde?.montant || 0).toLocaleString('fr-FR')} Ar
                    </p>
                    <div className="mt-3 flex justify-between text-xs">
                      <span className="text-gray-600 dark:text-gray-400">{communeData.solde?.statut === 'EXCEDENT' ? 'Excédent' : 'Déficit'}</span>
                      <span className={`font-bold ${communeData.solde?.statut === 'EXCEDENT' ? 'text-green-600' : 'text-red-600'
                        }`}>
                        {Math.abs(parseFloat(communeData.solde?.pourcentage || 0)).toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;