// App.jsx - Version Corrigée avec Routes Complètes
import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

// Layouts
import Layout from './components/Layout/Layout';
import AuthLayout from './components/Layout/AuthLayout';
import ProtectedRoute from './components/Layout/ProtectedRoute';

// Pages Auth
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import AdminRegister from './pages/Auth/AdminRegister';
import ResetPassword from './pages/Auth/ResetPassword';

// Pages Admin - Vue supervision (ne crée pas, supervise seulement)
import AdminDashboard from './pages/Admin/Dashboard';
import AdminDistricts from './pages/Admin/Districts';
import AdminCommunes from './pages/Admin/Communes';
import AdminProgrammes from './pages/Admin/Programmes'; // Validation seulement
import AdminActions from './pages/Admin/Actions'; // Vue supervision
import AdminActivites from './pages/Admin/Activites'; // Vue supervision
import AdminComptes from './pages/Admin/Comptes'; // Vue des comptes
import AdminDepenses from './pages/Admin/Depenses'; // Vue des dépenses
import AdminRecettes from './pages/Admin/Recettes'; // Vue des recettes
import AdminUtilisateurs from './pages/Admin/Utilisateurs';
import AdminTableauxEquilibre from './pages/Admin/TableauxEquilibre';
import AdminRapports from './pages/Admin/Rapports';
import AdminFichePerformances from './pages/Admin/FichePerformances';


// Pages User - Création et gestion de ses données
import UserDashboard from './pages/User/Dashboard';
import UserProgrammes from './pages/User/Programmes';
import UserActions from './pages/User/Actions';
import UserActivites from './pages/User/Activites';
import UserComptes from './pages/User/Comptes';
import UserDepenses from './pages/User/Depenses';
import UserRecettes from './pages/User/Recettes';
import UserTableauxEquilibre from './pages/User/TableauxEquilibre';
import UserRapports from './pages/User/Rapports';
import UserFichePerformances from './pages/User/FichePerformances';

// Pages communes (Admin + User)
import Profil from './pages/Common/Profil';
import Parametres from './pages/Common/Parametres';

import ActivateAccount from './pages/Auth/ActivateAccount';

// Autres pages
import LandingPage from './pages/acceuil/LandingPage';
import NotFound from './pages/acceuil/NotFound';

// Hook Socket personnalisé
import useSocket from './hooks/useSocket';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const AppContent = () => {
  const { user } = useContext(AuthContext);
  
  // Initialiser les sockets pour les notifications temps réel
  useSocket();

  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/" element={<LandingPage />} />
      
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/activate-account" element={<ActivateAccount />} />
        <Route path="/register-admin" element={<AdminRegister />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* Routes protégées avec Layout */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'USER']} />}>
        <Route element={<Layout />}>
          
          {/* Routes ADMIN - Supervision et validation uniquement */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/districts" element={<AdminDistricts />} />
            <Route path="/admin/communes" element={<AdminCommunes />} />
            <Route path="/admin/programmes" element={<AdminProgrammes />} />
            <Route path="/admin/actions" element={<AdminActions />} />
            <Route path="/admin/activites" element={<AdminActivites />} />
            <Route path="/admin/comptes" element={<AdminComptes />} />
            <Route path="/admin/depenses" element={<AdminDepenses />} />
            <Route path="/admin/recettes" element={<AdminRecettes />} />
            <Route path="/admin/tableaux-equilibre" element={<AdminTableauxEquilibre />} />
            <Route path="/admin/rapports" element={<AdminRapports />} />
            <Route path="/admin/fiches-performance" element={<AdminFichePerformances />} />
            <Route path="/admin/utilisateurs" element={<AdminUtilisateurs />} />
            <Route path="/admin/profil" element={<Profil />} />
            <Route path="/admin/parametres" element={<Parametres />} />
          </Route>

          {/* Routes USER - Création et gestion */}
          <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/programmes" element={<UserProgrammes />} />
            <Route path="/user/actions" element={<UserActions />} />
            <Route path="/user/activites" element={<UserActivites />} />
            <Route path="/user/comptes" element={<UserComptes />} />
            <Route path="/user/depenses" element={<UserDepenses />} />
            <Route path="/user/recettes" element={<UserRecettes />} />
            <Route path="/user/tableaux-equilibre" element={<UserTableauxEquilibre />} />
            <Route path="/user/rapports" element={<UserRapports />} />
            <Route path="/user/fiches-performance" element={<UserFichePerformances />} />
            <Route path="/user/profil" element={<Profil />} />
            <Route path="/user/parametres" element={<Parametres />} />
          </Route>

          {/* Routes communes pour compatibilité */}
          <Route path="/profil" element={<Profil />} />
          <Route path="/parametres" element={<Parametres />} />
        </Route>
      </Route>

      {/* Redirection automatique selon le rôle */}
      <Route 
        path="/dashboard" 
        element={
          user?.role === 'ADMIN' ? 
          <Navigate to="/admin/dashboard" replace /> : 
          <Navigate to="/user/dashboard" replace />
        } 
      />

      {/* Route 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Router>
          <AuthProvider>
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="colored"
              className="toast-container"
            />
            <AppContent />
          </AuthProvider>
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;