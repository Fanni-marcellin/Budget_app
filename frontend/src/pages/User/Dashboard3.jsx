import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import Chart from 'react-apexcharts';
import { 
  FileText, 
  Activity, 
  List,
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';

// Réutilisez le composant StatCard du Dashboard Admin
const StatCard = ({ title, value, icon: Icon, color, subtitle, delay = 0 }) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
    pink: 'from-pink-500 to-pink-600',
    indigo: 'from-indigo-500 to-indigo-600',
    red: 'from-red-500 to-red-600',
    teal: 'from-teal-500 to-teal-600'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-slate-800"
    >
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colorClasses[color]} opacity-10 rounded-full -mr-16 -mt-16`} />
      
      <div className="relative p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              {title}
            </p>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
            </h3>
            {subtitle && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {subtitle}
              </p>
            )}
          </div>
          <div className={`p-3 bg-gradient-to-br ${colorClasses[color]} rounded-xl shadow-md`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const DashboardSkeleton = () => {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-32 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-96 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        ))}
      </div>
    </div>
  );
};

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const [selectedAnnee, setSelectedAnnee] = useState(new Date().getFullYear());

  // Récupérer les données du dashboard USER (automatiquement filtré par sa commune)
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['user-dashboard', selectedAnnee],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedAnnee) params.append('annee', selectedAnnee);

      const response = await axios.get(`/api/dashboard/user?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  const stats = dashboardData?.statistiquesGlobales;

  // Configurations des graphiques (identiques à Admin mais sans District/Commune)
  const programmesDonutOptions = {
    chart: {
      type: 'donut',
      fontFamily: 'Inter, sans-serif',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800
      }
    },
    labels: ['Administration & Coordination', 'Développement Économique', 'Santé'],
    colors: ['#3b82f6', '#8b5cf6', '#ec4899'],
    legend: {
      position: 'bottom',
      fontSize: '14px',
      fontWeight: 500
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: '14px',
        fontWeight: 'bold'
      }
    },
    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '16px',
              fontWeight: 600
            },
            value: {
              show: true,
              fontSize: '24px',
              fontWeight: 700
            },
            total: {
              show: true,
              label: 'Total',
              fontSize: '16px',
              fontWeight: 600
            }
          }
        }
      }
    },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: (val) => `${val} programme${val > 1 ? 's' : ''}`
      }
    }
  };

  const programmesSeries = dashboardData?.programmesParType?.map(p => p.count) || [0, 0, 0];

  const budgetBarOptions = {
    chart: {
      type: 'bar',
      fontFamily: 'Inter, sans-serif',
      toolbar: { show: false },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 1200
      }
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '45%',
        borderRadius: 12,
        dataLabels: {
          position: 'top'
        }
      }
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${(val / 1000000).toFixed(1)}M`,
      offsetY: -20,
      style: {
        fontSize: '12px',
        fontWeight: 600
      }
    },
    xaxis: {
      categories: ['Administration', 'Développement', 'Santé']
    },
    yaxis: {
      title: {
        text: 'Budget (Ar)'
      },
      labels: {
        formatter: (val) => `${(val / 1000000).toFixed(0)}M`
      }
    },
    colors: ['#3b82f6', '#8b5cf6'],
    legend: {
      position: 'top',
      horizontalAlign: 'right'
    },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: (val) => `${val.toLocaleString('fr-FR')} Ar`
      }
    }
  };

  const budgetBarSeries = [
    {
      name: 'Fonctionnement',
      data: [
        dashboardData?.budgets?.administrationCoordination?.fonctionnement || 0,
        dashboardData?.budgets?.developpementEconomie?.fonctionnement || 0,
        dashboardData?.budgets?.sante?.fonctionnement || 0
      ]
    },
    {
      name: 'Investissement',
      data: [
        dashboardData?.budgets?.administrationCoordination?.investissement || 0,
        dashboardData?.budgets?.developpementEconomie?.investissement || 0,
        dashboardData?.budgets?.sante?.investissement || 0
      ]
    }
  ];

  const recettesDepensesPieOptions = {
    chart: {
      type: 'pie',
      fontFamily: 'Inter, sans-serif'
    },
    labels: ['Recettes', 'Dépenses'],
    colors: ['#10b981', '#ef4444'],
    legend: {
      position: 'bottom'
    },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: (val) => `${val.toLocaleString('fr-FR')} Ar`
      }
    }
  };

  const recettesDepensesSeries = [
    dashboardData?.recettes?.total || 0,
    dashboardData?.depenses?.total || 0
  ];

  const evolutionLineOptions = {
    chart: {
      type: 'area',
      fontFamily: 'Inter, sans-serif',
      toolbar: { show: false }
    },
    dataLabels: {
      enabled: false
    },
    stroke: {
      curve: 'smooth',
      width: 3
    },
    xaxis: {
      categories: ['Fonctionnement', 'Investissement']
    },
    yaxis: {
      labels: {
        formatter: (val) => `${(val / 1000000).toFixed(0)}M`
      }
    },
    colors: ['#10b981', '#ef4444'],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.3
      }
    },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: (val) => `${val.toLocaleString('fr-FR')} Ar`
      }
    }
  };

  const evolutionLineSeries = [
    {
      name: 'Recettes',
      data: [
        dashboardData?.recettes?.fonctionnement || 0,
        dashboardData?.recettes?.investissement || 0
      ]
    },
    {
      name: 'Dépenses',
      data: [
        dashboardData?.depenses?.fonctionnement || 0,
        dashboardData?.depenses?.investissement || 0
      ]
    }
  ];

  return (
    <div className="p-4 sm:p-7">
      {/* Header avec filtre année */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Tableau de Bord - {user?.commune?.nomCommune}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Vue d'ensemble de vos données budgétaires
          </p>
        </div>

        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={selectedAnnee}
            onChange={(e) => setSelectedAnnee(parseInt(e.target.value))}
            className="pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl dark:bg-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 w-40 text-sm font-medium"
          >
            {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* Statistiques - 6 Cards (sans Districts et Communes) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard
              title="Programmes"
              value={stats?.totalProgrammes}
              icon={FileText}
              color="blue"
              delay={0}
            />
            <StatCard
              title="Actions"
              value={stats?.totalActions}
              icon={Activity}
              color="purple"
              delay={0.1}
            />
            <StatCard
              title="Activités"
              value={stats?.totalActivites}
              icon={List}
              color="pink"
              delay={0.2}
            />
            <StatCard
              title="Comptes"
              value={stats?.totalComptes}
              icon={Wallet}
              color="orange"
              delay={0.3}
            />
            <StatCard
              title="Total Recettes"
              value={`${((dashboardData?.recettes?.total || 0) / 1000000).toFixed(1)}M Ar`}
              icon={TrendingUp}
              color="green"
              delay={0.4}
            />
            <StatCard
              title="Total Dépenses"
              value={`${((dashboardData?.depenses?.total || 0) / 1000000).toFixed(1)}M Ar`}
              icon={TrendingDown}
              color="red"
              delay={0.5}
            />
          </div>

          {/* Graphiques */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-slate-800"
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                Programmes par Type
              </h3>
              <Chart
                options={programmesDonutOptions}
                series={programmesSeries}
                type="donut"
                height={320}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-slate-800"
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-purple-500" />
                Budgets par Type de Programme
              </h3>
              <Chart
                options={budgetBarOptions}
                series={budgetBarSeries}
                type="bar"
                height={320}
              />
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-slate-800"
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                Recettes vs Dépenses
              </h3>
              <Chart
                options={recettesDepensesPieOptions}
                series={recettesDepensesSeries}
                type="pie"
                height={320}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.9 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-slate-800"
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-orange-500" />
                Évolution par Section
              </h3>
              <Chart
                options={evolutionLineOptions}
                series={evolutionLineSeries}
                type="area"
                height={320}
              />
            </motion.div>
          </div>

          {/* Résumé Financier identique à Admin */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.0 }}
            className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800 rounded-2xl shadow-lg p-8 border border-blue-100 dark:border-slate-700"
          >
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Résumé Financier {selectedAnnee}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-md">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Total Recettes
                </p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {(dashboardData?.recettes?.total || 0).toLocaleString('fr-FR')} Ar
                </p>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Fonctionnement:</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {(dashboardData?.recettes?.fonctionnement || 0).toLocaleString('fr-FR')} Ar
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Investissement:</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {(dashboardData?.recettes?.investissement || 0).toLocaleString('fr-FR')} Ar
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-md">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Total Dépenses
                </p>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                  {(dashboardData?.depenses?.total || 0).toLocaleString('fr-FR')} Ar
                </p>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Fonctionnement:</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {(dashboardData?.depenses?.fonctionnement || 0).toLocaleString('fr-FR')} Ar
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Investissement:</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {(dashboardData?.depenses?.investissement || 0).toLocaleString('fr-FR')} Ar
                    </span>
                  </div>
                </div>
              </div>

              <div className={`bg-white dark:bg-slate-900 rounded-xl p-6 shadow-md border-2 ${
                dashboardData?.recettesVsDepenses?.difference >= 0 
                  ? 'border-green-500' 
                  : 'border-red-500'
              }`}>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Solde Budgétaire
                </p>
                <p className={`text-3xl font-bold ${
                  dashboardData?.recettesVsDepenses?.difference >= 0 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-red-600 dark:text-red-400'
                }`}>
                  {(dashboardData?.recettesVsDepenses?.difference || 0).toLocaleString('fr-FR')} Ar
                </p>
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Taux:</span>
                    <div className="flex items-center gap-2">
                      {dashboardData?.recettesVsDepenses?.difference >= 0 ? (
                        <TrendingUp className="w-5 h-5 text-green-500" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-500" />
                      )}
                      <span className={`text-lg font-bold ${
                        dashboardData?.recettesVsDepenses?.difference >= 0 
                          ? 'text-green-600 dark:text-green-400' 
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {dashboardData?.recettesVsDepenses?.pourcentage || 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;