import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import Chart from '../../components/UI/Chart';
import Card from '../../components/UI/Card';
import LoadingSkeleton from '../../components/UI/LoadingSkeleton';
import Table from '../../components/UI/Table';

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const [annee, setAnnee] = useState(new Date().getFullYear());

  // Récupérer les programmes de l'utilisateur
  const { data: programmes, isLoading: isLoadingProgrammes } = useQuery({
    queryKey: ['user-programmes', user?.communeId, annee],
    queryFn: async () => {
      const response = await axios.get('/api/programmes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: { communeId: user.communeId, annee },
      });
      return response.data;
    },
    enabled: !!user,
  });

  // Récupérer les comptes de l'utilisateur
  const { data: comptes, isLoading: isLoadingComptes } = useQuery({
    queryKey: ['user-comptes', user?.communeId, annee],
    queryFn: async () => {
      const response = await axios.get('/api/comptes/avec-totaux', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: { communeId: user.communeId, annee },
      });
      return response.data;
    },
    enabled: !!user,
  });

  // Préparation des données pour les graphiques
  const depensesParType = {
    series: [
      {
        name: 'Dépenses par Type',
        data: programmes
          ? [
              programmes.filter(p => p.typeProgramme === 'ADMINISTRATION_COORDINATION').length,
              programmes.filter(p => p.typeProgramme === 'DEVELOPPEMENT_ECONOMIE_SOCIAL').length,
              programmes.filter(p => p.typeProgramme === 'SANTE').length,
            ]
          : [0, 0, 0],
      },
    ],
    options: {
      chart: { type: 'pie' },
      labels: ['Administration', 'Développement', 'Santé'],
      colors: ['#1e3a8a', '#3b82f6', '#60a5fa'],
    },
  };

  const recettesDepenses = {
    series: [
      {
        name: 'Recettes',
        data: comptes
          ?.filter(c => c.typeCompte === 'RECETTE')
          .map(c => c.totalBudget) || [],
      },
      {
        name: 'Dépenses',
        data: comptes
          ?.filter(c => c.typeCompte === 'DEPENSE')
          .map(c => c.totalBudget) || [],
      },
    ],
    options: {
      chart: { type: 'bar' },
      plotOptions: { bar: { horizontal: false } },
      xaxis: {
        categories: comptes
          ?.filter(c => c.typeCompte === 'RECETTE')
          .map(c => c.libelleParent) || [],
      },
      colors: ['#10b981', '#ef4444'],
    },
  };

  // Colonnes pour le tableau des programmes
  const programmeColumns = [
    { header: 'Type', accessor: 'typeProgramme' },
    { header: 'Année', accessor: 'annee' },
    { header: 'Statut', accessor: 'statut' },
    {
      header: 'Actions',
      cell: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          row.statut === 'APPROUVE' ? 'bg-green-100 text-green-800' :
          row.statut === 'REJETE' ? 'bg-red-100 text-red-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>
          {row.statut}
        </span>
      ),
    },
  ];

  return (
    <div className="p-7 mt-1">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold dark:text-white">Tableau de bord Utilisateur</h1>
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

      {(isLoadingProgrammes || isLoadingComptes) ? (
        <LoadingSkeleton count={4} className="mb-4" />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <Card title="Programmes par Type">
              <Chart
                options={depensesParType.options}
                series={depensesParType.series}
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

          <Card title="Mes Programmes">
            <Table
              columns={programmeColumns}
              data={programmes || []}
              actions={[
                {
                  label: 'Voir',
                  className: 'bg-blue-500 hover:bg-blue-600 text-white',
                  onClick: (row) => navigate(`/user/programmes/${row.id}`),
                },
              ]}
            />
          </Card>
        </>
      )}
    </div>
  );
};

export default UserDashboard;