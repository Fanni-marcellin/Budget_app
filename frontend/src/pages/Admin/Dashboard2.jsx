import React, { useState, useContext } from 'react';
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
  Calendar,
  Filter
} from 'lucide-react';

// Card de statistique simple et élégante
const StatCard = ({ title, value, icon: Icon, gradient }) => {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
            {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
          </h3>
        </div>
        <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center`}>
          <Icon className="w-7 h-7 text-white" />
        </div>
      </div>
    </div>
  );
};

// Skeleton simple
const DashboardSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="h-28 bg-gray-200 dark:bg-slate-700 rounded-xl" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-80 bg-gray-200 dark:bg-slate-700 rounded-xl" />
      ))}
    </div>
  </div>
);

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [selectedCommune, setSelectedCommune] = useState('');
  const [selectedAnnee, setSelectedAnnee] = useState(new Date().getFullYear());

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
      if (selectedAnnee) params.append('annee', selectedAnnee);

      const response = await axios.get(`/api/dashboard/admin?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    }
  });

  const stats = dashboardData?.statistiquesGlobales;

  // Donut Chart - Programmes
  const programmesDonutOptions = {
    chart: { type: 'donut', fontFamily: 'Inter, sans-serif' },
    labels: ['Administration', 'Développement', 'Santé'],
    colors: ['#1e1b4b', '#6366f1', '#db2777'],
    legend: { position: 'bottom', fontSize: '13px' },
    dataLabels: { enabled: true },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            total: { show: true, label: 'Total', fontSize: '16px', fontWeight: 600 }
          }
        }
      }
    },
    tooltip: { theme: 'dark' }
  };

  const programmesSeries = dashboardData?.programmesParType?.map(p => p.count) || [0, 0, 0];

  // Pie Chart - Recettes vs Dépenses
  const recettesDepensesPieOptions = {
    chart: { type: 'pie', fontFamily: 'Inter, sans-serif' },
    labels: ['Recettes', 'Dépenses'],
    colors: ['#6366f1', '#db2777'],
    legend: { position: 'bottom', fontSize: '13px' },
    dataLabels: { enabled: true },
    tooltip: { theme: 'dark', y: { formatter: (val) => `${val.toLocaleString('fr-FR')} Ar` } }
  };

  const recettesDepensesSeries = [
    dashboardData?.recettes?.total || 0,
    dashboardData?.depenses?.total || 0
  ];

  // Bar Chart - Budgets
  const budgetBarOptions = {
    chart: { type: 'bar', fontFamily: 'Inter, sans-serif', toolbar: { show: false } },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '60%',
        borderRadius: 6,
        distributed: false
      }
    },
    dataLabels: { enabled: false },
    xaxis: { categories: ['L1', 'L2', 'L3', 'M1', 'M2'] },
    yaxis: { labels: { formatter: (val) => `${(val / 1000000).toFixed(0)}M` } },
    colors: ['#6366f1'],
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        shadeIntensity: 0.5,
        gradientToColors: ['#1e1b4b'],
        opacityFrom: 1,
        opacityTo: 0.8
      }
    },
    tooltip: { theme: 'dark', y: { formatter: (val) => `${val.toLocaleString('fr-FR')} Ar` } }
  };

  const budgetBarSeries = [{
    name: 'Budget',
    data: [
      dashboardData?.budgets?.administrationCoordination?.fonctionnement || 0,
      dashboardData?.budgets?.administrationCoordination?.investissement || 0,
      dashboardData?.budgets?.developpementEconomie?.fonctionnement || 0,
      dashboardData?.budgets?.developpementEconomie?.investissement || 0,
      dashboardData?.budgets?.sante?.fonctionnement || 0
    ]
  }];

  return (
    <div className="p-6 bg-gray-50 dark:bg-slate-900 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Dashboard</h1>
        
        {/* Filtres */}
        <div className="flex gap-3">
          <select
            value={selectedCommune}
            onChange={(e) => setSelectedCommune(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-slate-800 dark:text-white text-sm"
          >
            <option value="">Toutes les communes</option>
            {communes?.map((commune) => (
              <option key={commune.id} value={commune.id}>{commune.nomCommune}</option>
            ))}
          </select>

          <select
            value={selectedAnnee}
            onChange={(e) => setSelectedAnnee(parseInt(e.target.value))}
            className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-slate-800 dark:text-white text-sm"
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
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Nombres des Districts"
              value={stats?.totalDistricts}
              icon={Building2}
              gradient="from-blue-500 to-blue-600"
            />
            <StatCard
              title="Nombres des Communes"
              value={stats?.totalCommunes}
              icon={MapPin}
              gradient="from-cyan-500 to-cyan-600"
            />
            <StatCard
              title="Nombres des Utilisateurs"
              value={stats?.totalUsers}
              icon={Users}
              gradient="from-purple-500 to-purple-600"
            />
            <StatCard
              title="Nombres des Programmes"
              value={stats?.totalProgrammes}
              icon={FileText}
              gradient="from-pink-500 to-pink-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Nombres des Actions"
              value={stats?.totalActions}
              icon={Activity}
              gradient="from-indigo-500 to-indigo-600"
            />
            <StatCard
              title="Nombres des Activités"
              value={stats?.totalActivites}
              icon={List}
              gradient="from-violet-500 to-violet-600"
            />
            <StatCard
              title="Nombres des Comptes"
              value={stats?.totalComptes}
              icon={Wallet}
              gradient="from-fuchsia-500 to-fuchsia-600"
            />
            <StatCard
              title="Total Budget"
              value={`${((dashboardData?.recettes?.total || 0) / 1000000).toFixed(1)}M`}
              icon={Calendar}
              gradient="from-rose-500 to-rose-600"
            />
          </div>

          {/* Graphiques */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
                Nombres des Programmes
              </h3>
              <Chart
                options={programmesDonutOptions}
                series={programmesSeries}
                type="donut"
                height={280}
              />
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
                Recettes vs Dépenses
              </h3>
              <Chart
                options={recettesDepensesPieOptions}
                series={recettesDepensesSeries}
                type="pie"
                height={280}
              />
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
                Budgets par Section
              </h3>
              <Chart
                options={budgetBarOptions}
                series={budgetBarSeries}
                type="bar"
                height={280}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;