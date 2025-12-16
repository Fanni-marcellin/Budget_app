// components/Layout/Sidebar.jsx 
import React, { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Home,
  List,
  Activity,
  DollarSign,
  FileBarChart,
  UserRound,
  UserCheck,
  CheckSquare,
  UserCog,
  Settings,
  Eye,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const { user, logout } = useContext(AuthContext);
  const { theme, accentColor, setAccentColor, availableColors, getAccentClasses } = useContext(ThemeContext);
  const location = useLocation();
  const navigate = useNavigate();

  // ADMIN : Supervise, valide, voit tout (ne crée PAS les programmes)
  const adminMenus = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin/dashboard' },
    { name: 'Districts', icon: <Home size={20} />, path: '/admin/districts' },
    { name: 'Communes', icon: <Users size={20} />, path: '/admin/communes' },
    { name: 'Validation Programmes', icon: <CheckSquare size={20} />, path: '/admin/programmes' },
    { name: 'Suivi Actions', icon: <Eye size={18} />, path: '/admin/actions' },
    { name: 'Suivi Activités', icon: <Activity size={20} />, path: '/admin/activites' },
    { name: 'Vue Comptes', icon: <FileBarChart size={20} />, path: '/admin/comptes' },
    { name: 'Vue Dépenses', icon: <DollarSign size={20} />, path: '/admin/depenses' },
    { name: 'Vue Recettes', icon: <DollarSign size={20} />, path: '/admin/recettes' },
    { name: 'Gestion Utilisateurs', icon: <UserCheck size={20} />, path: '/admin/utilisateurs' },
    { name: 'Mon Profil', icon: <UserCog size={20} />, path: '/admin/profil' },
    { name: 'Paramètres', icon: <Settings size={20} />, path: '/admin/parametres' },
  ];

  // USER : Crée et gère ses propres données
  const userMenus = [
    { name: 'Tableau de bord', icon: <LayoutDashboard size={18} />, path: '/user/dashboard' },
    { name: 'Mes Programmes', icon: <FileText size={18} />, path: '/user/programmes' },
    { name: 'Mes Actions', icon: <List size={18} />, path: '/user/actions' },
    { name: 'Mes Activités', icon: <Activity size={18} />, path: '/user/activites' },
    { name: 'Mes Comptes', icon: <FileBarChart size={18} />, path: '/user/comptes' },
    { name: 'Mes Dépenses', icon: <DollarSign size={18} />, path: '/user/depenses' },
    { name: 'Mes Recettes', icon: <DollarSign size={18} />, path: '/user/recettes' },
    { name: 'Mon Profil', icon: <UserRound size={18} />, path: '/user/profil' },
    { name: 'Paramètres', icon: <Settings size={18} />, path: '/user/parametres' },
  ];

  const menus = user?.role === 'ADMIN' ? adminMenus : userMenus;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`bg-slate-100 dark:bg-slate-950 h-screen fixed left-0 top-0 bottom-0 z-40 ${isCollapsed ? 'w-20' : 'w-64'
      } sidebar-transition border-r border-gray-100 dark:border-gray-800`}>
      <div className="flex flex-col h-full">
        {/* Header avec logo et contrôles */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700">
          {!isCollapsed && (
            <span className="font-bold text-2xl text-gray-800 dark:text-white">
              Budget Pro
            </span>
          )}

        </div>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-4 top-14 p-2 rounded-full shadow-md 
          hover:shadow-lg transition-all duration-200 transform hover:scale-105
          border border-gray-200 dark:border-gray-700 chevron-themed-btn"
          title={isCollapsed ? 'Étendre la sidebar' : 'Réduire la sidebar'}
        >
          {isCollapsed ?
            <ChevronRight size={18} className="text-white" /> :
            <ChevronLeft size={18} className="text-white" />
          }
        </button>

        {/* Navigation Menu */}
        <div className="flex flex-col flex-1 overflow-y-auto mt-5">
          <nav className="px-2 space-y-1">
            {menus.map((menu, index) => {
              const isActive = location.pathname === menu.path;
              return (
                <Link
                  key={index}
                  to={menu.path}
                  className={`flex items-center px-3 py-3 p-4 rounded w-full transition-all duration-200 group ${isActive
                    ? `${getAccentClasses('light', 'secondary')} ${getAccentClasses('text')} sidebar-menu-active font-medium border-l-3`
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  style={isActive ? {
                    backgroundColor: `var(--accent-50, ${getAccentClasses('light', 'secondary')})`,
                    borderLeftColor: `var(--current-accent)`,
                    borderLeftWidth: '3px'
                  } : {}}
                >
                  <div className={`transition-colors ${isActive ? getAccentClasses('text') : 'group-hover:scale-110'
                    }`}>
                    {menu.icon}
                  </div>
                  {!isCollapsed && (
                    <span className="ml-3 font-medium">{menu.name}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sélecteur de couleurs thème - Exactement selon vos spécifications */}
        {!isCollapsed && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">
              Couleur du thème
            </p>
            <div className="flex gap-2 flex-wrap">
              {availableColors.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setAccentColor(color.value)}
                  className={`w-8 h-8 rounded-full transition-all duration-200 transform hover:scale-110 ${color.preview
                    } ${accentColor === color.value
                      ? 'ring-1 ring-offset-1 ring-gray-400 dark:ring-gray-300 scale-110'
                      : 'hover:shadow-lg'
                    }`}
                  title={color.name}
                />
              ))}
            </div>
          </div>
        )}

        {/* User Info et Déconnexion */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleLogout}
            className={`flex items-center justify-center mr-2 w-full p-2 rounded-lg transition-all duration-200 
            text-gray-600 dark:text-gray-300 group`}
          >
            <LogOut size={20} className="-mx-20 mr-1 group-hover:scale-110 transition-transform" />
            {!isCollapsed && <span className="ml-1 font-bold">Déconnexion</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;