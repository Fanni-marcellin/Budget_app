import React from'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

// Contexts
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './hooks/useAuth'

// Layouts
import Layout from './components/Layout/Layout';
import AuthLayout from './components/Layout/AuthLayout';

// Pages Auth
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ResetPassword from './pages/Auth/ResetPassword';


// Pages Admin
import AdminDashboard from './pages/Admin/Dashboard';
import AdminDistricts from './pages/Admin/Districts';
import AdminCommunes from './pages/Admin/Communes';
import AdminProgrammes from './pages/Admin/Programmes';
import AdminActions from './pages/Admin/Actions';
import AdminActivites from './pages/Admin/Activites';
import AdminComptes from './pages/Admin/Comptes';
import AdminDepenses from './pages/Admin/Depenses';
import AdminRecettes from './pages/Admin/Recettes';
import AdminUtilisateurs from './pages/Admin/Utilisateurs';

// Pages User
import UserDashboard from './pages/User/Dashboard';
import UserProgrammes from './pages/User/Programmes';
import UserActions from './pages/User/Actions';
import UserActivites from './pages/User/Activites';
import UserComptes from './pages/User/Comptes';
import UserDepenses from './pages/User/Depenses';
import UserRecettes from './pages/User/Recettes';

// Autres pages
import LandingPage from './pages/LandingPage';
import NotFound from './pages/NotFound';
import useSocket from './hooks/useSocket';
import ProtectedRoute from './components/Layout/ProtectedRoute';

const queryClient = new QueryClient();


// Définissez AppContent AVANT le composant App
const AppContent = () => {
  const { user } = useAuth();  // Maintenant accessible
  useSocket(user);


    return (
    <Routes>
      {/* Routes publiques */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>
      <Route path="/" element={<LandingPage />} />

      {/* Routes protégées */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'USER']} />}>
        <Route element={<Layout />}>
          {/* Routes Admin */}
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
            <Route path="/admin/utilisateurs" element={<AdminUtilisateurs />} />
          </Route>

          {/* Routes User */}
          <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/programmes" element={<UserProgrammes />} />
            <Route path="/user/actions" element={<UserActions />} />
            <Route path="/user/activites" element={<UserActivites />} />
            <Route path="/user/comptes" element={<UserComptes />} />
            <Route path="/user/depenses" element={<UserDepenses />} />
            <Route path="/user/recettes" element={<UserRecettes />} />
          </Route>
        </Route>
      </Route>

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
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="colored"
            />
            <AppContent />
          </AuthProvider>
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;