import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import Chart from 'react-apexcharts';
import { 
  Building, 
  MapPin, 
  Users, 
  FileText, 
  Activity, 
  List,
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Filter
} from 'lucide-react';
import { motion } from 'framer-motion';

// Composant Card de statistique avec animation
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

// Skeleton Loader
const DashboardSkeleton = () => {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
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

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const { getAccentStyles } = useContext(ThemeContext);
  
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState(new Date().getFullYear());

  // Récupérer les communes pour le filtre
  const { data: communes } = useQuery({
    queryKey: ['communes'],
    queryFn: async () => {
      const response = await axios.get('/api/communes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Récupérer les données du dashboard
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['admin-dashboard', selectedCommune, selectedAnnee],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCommune) params.append('communeId', selectedCommune);
      if (selectedAnnee) params.append('annee', selectedAnnee);

      const response = await axios.get(`/api/dashboard/admin?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  // Configuration des graphiques avec react-apexcharts
  const stats = dashboardData?.statistiquesGlobales;

  // DonutChart - Programmes par Type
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
              fontWeight: 600,
              color: '#6b7280'
            }
          }
        }
      }
    },
    tooltip: {
      enabled: true,
      theme: 'dark',
      y: {
        formatter: (val) => `${val} programme${val > 1 ? 's' : ''}`
      }
    }
  };

  const programmesSeries = dashboardData?.programmesParType?.map(p => p.count) || [0, 0, 0];

  // BarChart - Budgets par Type de Programme
  const budgetBarOptions = {
    chart: {
      type: 'bar',
      fontFamily: 'Inter, sans-serif',
      toolbar: { show: false },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800
      }
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '55%',
        borderRadius: 8,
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
        fontWeight: 600,
        colors: ['#1f2937']
      }
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent']
    },
    xaxis: {
      categories: ['Administration', 'Développement', 'Santé'],
      labels: {
        style: {
          fontSize: '12px',
          fontWeight: 500
        }
      }
    },
    yaxis: {
      title: {
        text: 'Budget (Ar)',
        style: {
          fontSize: '14px',
          fontWeight: 600
        }
      },
      labels: {
        formatter: (val) => `${(val / 1000000).toFixed(0)}M`
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'vertical',
        shadeIntensity: 0.5,
        opacityFrom: 0.9,
        opacityTo: 0.7
      }
    },
    colors: ['#3b82f6', '#8b5cf6'],
    legend: {
      position: 'top',
      horizontalAlign: 'right',
      fontSize: '14px',
      fontWeight: 500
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

  // PieChart - Dépenses vs Recettes
  const recettesDepensesPieOptions = {
    chart: {
      type: 'pie',
      fontFamily: 'Inter, sans-serif',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800
      }
    },
    labels: ['Recettes', 'Dépenses'],
    colors: ['#10b981', '#ef4444'],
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
      },
      formatter: (val) => `${val.toFixed(1)}%`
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

  // LineChart - Évolution Recettes vs Dépenses par Section
  const evolutionLineOptions = {
    chart: {
      type: 'area',
      fontFamily: 'Inter, sans-serif',
      toolbar: { show: false },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800
      }
    },
    dataLabels: {
      enabled: false
    },
    stroke: {
      curve: 'smooth',
      width: 3
    },
    xaxis: {
      categories: ['Fonctionnement', 'Investissement'],
      labels: {
        style: {
          fontSize: '12px',
          fontWeight: 500
        }
      }
    },
    yaxis: {
      title: {
        text: 'Montant (Ar)',
        style: {
          fontSize: '14px',
          fontWeight: 600
        }
      },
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
    legend: {
      position: 'top',
      horizontalAlign: 'right',
      fontSize: '14px',
      fontWeight: 500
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

  // BarChart - Comptes par Catégorie
  const comptesBarOptions = {
    chart: {
      type: 'bar',
      fontFamily: 'Inter, sans-serif',
      toolbar: { show: false },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800
      }
    },
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 8,
        dataLabels: {
          position: 'top'
        }
      }
    },
    dataLabels: {
      enabled: true,
      offsetX: 30,
      style: {
        fontSize: '12px',
        fontWeight: 600
      }
    },
    xaxis: {
      categories: ['Recettes', 'Dépenses'],
      labels: {
        style: {
          fontSize: '12px',
          fontWeight: 500
        }
      }
    },
    colors: ['#3b82f6'],
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'horizontal',
        shadeIntensity: 0.5,
        opacityFrom: 0.9,
        opacityTo: 0.7
      }
    },
    tooltip: {
      theme: 'dark'
    }
  };

  const comptesSeries = [{
    name: 'Nombre de Comptes',
    data: dashboardData?.comptesParCategorie?.map(c => c.count) || [0, 0]
  }];

  return (
    <div className="p-4 sm:p-7">
      {/* Header avec filtres */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Tableau de Bord Administrateur
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Vue d'ensemble des statistiques et données budgétaires
          </p>
        </div>

        {/* Filtres */}
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={selectedCommune}
              onChange={(e) => setSelectedCommune(e.target.value)}
              className="pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl dark:bg-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full sm:w-64 text-sm font-medium"
            >
              <option value="">Toutes les communes</option>
              {communes?.map((commune) => (
                <option key={commune.id} value={commune.id}>
                  {commune.nomCommune}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={selectedAnnee}
              onChange={(e) => setSelectedAnnee(parseInt(e.target.value))}
              className="pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl dark:bg-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full sm:w-40 text-sm font-medium"
            >
              {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* Statistiques Globales - Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Districts"
              value={stats?.totalDistricts}
              icon={Building}
              color="blue"
              delay={0}
            />
            <StatCard
              title="Communes"
              value={stats?.totalCommunes}
              icon={MapPin}
              color="green"
              delay={0.1}
            />
            <StatCard
              title="Utilisateurs"
              value={stats?.totalUsers}
              icon={Users}
              color="purple"
              delay={0.2}
            />
            <StatCard
              title="Programmes"
              value={stats?.totalProgrammes}
              icon={FileText}
              color="orange"
              delay={0.3}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Actions"
              value={stats?.totalActions}
              icon={Activity}
              color="pink"
              delay={0.4}
            />
            <StatCard
              title="Activités"
              value={stats?.totalActivites}
              icon={List}
              color="indigo"
              delay={0.5}
            />
            <StatCard
              title="Comptes"
              value={stats?.totalComptes}
              icon={Wallet}
              color="teal"
              delay={0.6}
            />
            <StatCard
              title="Différence R-D"
              value={`${(dashboardData?.recettesVsDepenses?.difference || 0).toLocaleString('fr-FR')} Ar`}
              icon={dashboardData?.recettesVsDepenses?.difference >= 0 ? TrendingUp : TrendingDown}
              color={dashboardData?.recettesVsDepenses?.difference >= 0 ? 'green' : 'red'}
              subtitle={`${dashboardData?.recettesVsDepenses?.pourcentage || 0}%`}
              delay={0.7}
            />
          </div>

          {/* Graphiques Principaux */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Programmes par Type - DonutChart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.8 }}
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

            {/* Budgets par Type de Programme - BarChart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.9 }}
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
            {/* Recettes vs Dépenses - PieChart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 1.0 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-slate-800"
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                Recettes vs Dépenses (Total)
              </h3>
              <Chart
                options={recettesDepensesPieOptions}
                series={recettesDepensesSeries}
                type="pie"
                height={320}
              />
            </motion.div>

            {/* Évolution par Section - LineChart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 1.1 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-slate-800"
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-orange-500" />
                Recettes vs Dépenses par Section
              </h3>
              <Chart
                options={evolutionLineOptions}
                series={evolutionLineSeries}
                type="area"
                height={320}
              />
            </motion.div>
          </div>

          {/* Comptes par Catégorie - BarChart Horizontal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 1.2 }}
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-slate-800"
          >
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-teal-500" />
              Comptes par Catégorie
            </h3>
            <Chart
              options={comptesBarOptions}
              series={comptesSeries}
              type="bar"
              height={200}
            />
          </motion.div>

          {/* Résumé Financier */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.3 }}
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

export default AdminDashboard;