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
  Wallet,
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
    <div className={`bg-slate-100 dark:bg-slate-950 h-screen fixed left-0 top-0 bottom-0 z-40 ${isCollapsed ? 'w-20' : 'w-[264px]'
      } sidebar-transition shadow-lg `}>
      <div className="flex flex-col h-full">
        {/* Header avec logo et contrôles */}
        <div className="flex items-center justify-center p-5">
          {/* Icône Wallet toujours visible */}
          <div className="flex items-center justify-center w-28 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
            <Wallet size={isCollapsed ? 24 : 34} className="text-white" />
          </div>
          
          {!isCollapsed && (
            <div className="ml-4">
              <h1 className="text-xl font-bold text-gray-800 dark:text-white">Programme Collectivitée </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Gestion financière</p>
            </div>
          )}
        </div>
        
        {/* Bouton chevron avec arrière-plan thématisé */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-4 top-20 p-2 rounded-full shadow-md 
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
        <div className="flex flex-col flex-1 overflow-y-auto mt-3">
          <nav className={`px-2 space-y-1 ${isCollapsed ? 'px-2' : 'px-3'}`}>
            {menus.map((menu, index) => {
              const isActive = location.pathname === menu.path;
              return (
                <div key={index} className="relative">
                  <Link
                    to={menu.path}
                    className={`flex items-center px-3 py-2.5 rounded w-full transition-all duration-200 group relative
                      ${isActive 
                        ? 'bg-white dark:bg-gray-800 shadow-sm border-l-4' 
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                      }
                      ${isCollapsed ? 'justify-center' : ''}
                    `}
                    style={isActive ? {
                      borderLeftColor: `var(--accent-600)`
                    } : {}}
                    title={isCollapsed ? menu.name : ''}
                  >
                    {/* Icône avec couleur thématisée */}
                    <div 
                      className="flex-shrink-0 transition-all duration-200 group-hover:scale-110"
                      style={{ 
                        color: isActive ? `var(--accent-600)` : `var(--accent-500)` 
                      }}
                    >
                      {menu.icon}
                    </div>
                    
                    {!isCollapsed && (
                      <span className={`ml-3 font-bold transition-colors duration-200 ${
                        isActive 
                          ? 'text-black dark:text-white' 
                          : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        {menu.name}
                      </span>
                    )}
                    
                    {/* Indicateur pour sidebar réduite */}
                    {isCollapsed && isActive && (
                      <div 
                        className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 rounded-l-full"
                        style={{ backgroundColor: `var(--accent-600)` }}
                      />
                    )}
                  </Link>
                  
                  {/* Tooltip pour sidebar réduite */}
                  {isCollapsed && (
                    <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
                      {menu.name}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Sélecteur de couleurs thème */}
        {!isCollapsed && (
          <div className="p-4">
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
                      ? 'ring-2 ring-offset-2 ring-gray-400 dark:ring-gray-300 scale-110'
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
            className={`flex items-center w-full p-2 rounded-lg transition-all duration-200 
            text-gray-600 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 
            hover:text-red-600 dark:hover:text-red-400 group
            ${isCollapsed ? 'justify-center' : ''}
            `}
            title={isCollapsed ? 'Déconnexion' : ''}
          >
            <LogOut size={20} className="group-hover:scale-110 transition-transform" />
            {!isCollapsed && <span className="ml-3 font-bold">Déconnexion</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;