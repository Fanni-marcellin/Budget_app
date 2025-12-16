import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import Chart from '../../components/UI/Chart';
import Card from '../../components/UI/Card';
import LoadingSkeleton from '../../components/UI/LoadingSkeleton';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [annee, setAnnee] = useState(new Date().getFullYear());

  // Récupérer les statistiques
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats', annee],
    queryFn: async () => {
      const response = await axios.get('/api/admin/stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: { annee },
      });
      return response.data;
    },
  });

  // Données pour les graphiques
  const programmesParType = {
    series: [
      {
        name: 'Programmes par Type',
        data: stats?.programmesParType || [0, 0, 0],
      },
    ],
    options: {
      chart: { type: 'pie' },
      labels: ['Administration', 'Développement', 'Santé'],
      colors: ['#1e3a8a', '#3b82f6', '#60a5fa'],
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: { width: 200 },
            legend: { position: 'bottom' },
          },
        },
      ],
    },
  };

  const recettesDepenses = {
    series: [
      {
        name: 'Recettes',
        data: stats?.recettesParMois || [],
      },
      {
        name: 'Dépenses',
        data: stats?.depensesParMois || [],
      },
    ],
    options: {
      chart: { type: 'bar' },
      plotOptions: { bar: { horizontal: false } },
      xaxis: {
        categories: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
      },
      colors: ['#10b981', '#ef4444'],
      responsive: [
        {
          breakpoint: 640,
          options: {
            plotOptions: { bar: { horizontal: true } },
          },
        },
      ],
    },
  };

  return (
    <div className="p-7 mt-0">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold dark:text-white">Dashborad</h1>
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-300">Année</label>
          <select
            value={annee}
            onChange={(e) => setAnnee(parseInt(e.target.value))}
            className="p-2 border rounded dark:bg-dark-700 dark:border-gray-600 dark:text-white"
          >
            {[2020, 2021, 2022, 2023, 2024, 2025].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton count={4} className="mb-4" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Programmes par Type">
            <Chart
              options={programmesParType.options}
              series={programmesParType.series}
              type="pie"
              height={300}
            />
          </Card>
          <Card title="Recettes vs Dépenses">
            <Chart
              options={recettesDepenses.options}
              series={recettesDepenses.series}
              type="bar"
              height={300}
            />
          </Card>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <h3 className="text-lg font-medium mb-2 dark:text-white">Communes</h3>
          <p className="text-3xl font-bold dark:text-white">{stats?.nombreCommunes || 0}</p>
        </Card>
        <Card>
          <h3 className="text-lg font-medium mb-2 dark:text-white">Programmes</h3>
          <p className="text-3xl font-bold dark:text-white">{stats?.nombreProgrammes || 0}</p>
        </Card>
        <Card>
          <h3 className="text-lg font-medium mb-2 dark:text-white">Utilisateurs</h3>
          <p className="text-3xl font-bold dark:text-white">{stats?.nombreUtilisateurs || 0}</p>
        </Card>
        <Card>
          <h3 className="text-lg font-medium mb-2 dark:text-white">Budget Total</h3>
          <p className="text-3xl font-bold dark:text-white">{stats?.budgetTotal || 0} Ar</p>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;