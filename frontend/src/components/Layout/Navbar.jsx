// components/Layout/Navbar.jsx - Version Responsive avec Sidebar
import React, { useContext, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, UserRound, Moon, Sun, LogOut, Settings, User, ChevronDown } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import NotificationDropdown from '../UI/NotificationDropdown';

const Navbar = (isCollapsed ) => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme, getAccentClasses } = useContext(ThemeContext);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const location = useLocation();

  // Générer les breadcrumbs basés sur l'URL
  useEffect(() => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const crumbs = [];
    
    // Mapping des routes vers des noms lisibles
    const routeNames = {
      admin: 'Administration',
      user: 'Utilisateur',
      dashboard: 'Tableau de bord',
      programmes: 'Programmes',
      actions: 'Actions',
      activites: 'Activités',
      comptes: 'Comptes',
      depenses: 'Dépenses',
      recettes: 'Recettes',
      districts: 'Districts',
      communes: 'Communes',
      utilisateurs: 'Utilisateurs',
      profil: 'Profil',
      parametres: 'Paramètres'
    };

    pathSegments.forEach((segment, index) => {
      const name = routeNames[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
      const path = '/' + pathSegments.slice(0, index + 1).join('/');
      crumbs.push({ name, path, isLast: index === pathSegments.length - 1 });
    });

    setBreadcrumbs(crumbs);
  }, [location]);

  const handleProfileClick = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
  };

  // Fermer le dropdown quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.profile-dropdown')) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="top-0 right-0 h-[66px] bg-slate-50 dark:bg-slate-950/75 backdrop-blur-md shadow-sm
         z-10 transition-all duration-300"
         style={{ 
           left: isCollapsed ? '80px' : '256px' // 80px = w-20, 256px = w-64
         }}>
      <div className="flex items-center justify-between px-6 h-full">
        {/* Breadcrumbs */}
        <div className="flex items-center">
          {breadcrumbs.length > 0 && (
            <nav className="breadcrumb">
              {breadcrumbs.map((crumb, index) => (
                <span key={crumb.path} className="flex items-center">
                  {index > 0 && (
                    <span className="mx-0 mr-2 text-gray-600 font-bold">/</span>
                  )}
                  {crumb.isLast ? (
                    <span className={`breadcrumb-active font-semibold ${getAccentClasses('text')}`}>
                      {crumb.name}
                    </span>
                  ) : (
                    <Link 
                      to={crumb.path}
                      className="text-gray-800 font-bold hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
                    >
                      {crumb.name}
                    </Link>
                  )}
                </span>
              ))}
            </nav>
          )}
        </div>

        {/* Actions droite */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <NotificationDropdown />

          {/* Toggle thème */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
            title={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
          >
            {theme === 'dark' ? 
              <Sun size={22} className="text-yellow-300" /> : 
              <Moon size={22} className="text-gray-600" />
            }
          </button>

          {/* Profil utilisateur */}
          <div className="relative profile-dropdown">
            <button
              onClick={handleProfileClick}
              className="flex items-center gap-3 p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                {user?.photoUrl ? (
                  <img 
                    src={user.photoUrl} 
                    alt="Photo de profil" 
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : (
                  <UserRound size={16} className="text-white" />
                )}
              </div>
              
              <div className="hidden md:block text-left">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300 truncate max-w-32">
                  {user?.nomComplet}
                </p>
                <p className="text-xs font-sm text-gray-500 dark:text-gray-400 truncate max-w-32">
                  {user?.role === 'ADMIN' ? 'Administrateur' : user?.commune?.nomCommune}
                </p>
              </div>
              
              <ChevronDown 
                size={16} 
                className={`text-gray-500 dark:text-gray-400 transition-transform ${
                  isProfileOpen ? 'rotate-180' : ''
                }`} 
              />
            </button>

            {/* Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                {/* En-tête profil */}
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                      {user?.photoUrl ? (
                        <img 
                          src={user.photoUrl} 
                          alt="Photo de profil" 
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <UserRound size={20} className="text-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">
                        {user?.nomComplet}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {user?.email}
                      </p>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        user?.role === 'ADMIN' 
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' 
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                      }`}>
                        {user?.role === 'ADMIN' ? 'Administrateur' : 'Commune'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-1">
                  <Link
                    to={user?.role === 'ADMIN' ? '/admin/profil' : '/user/profil'}
                    className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <User size={16} className="mr-3" />
                    Mon Profil
                  </Link>
                  
                  <Link
                    to={user?.role === 'ADMIN' ? '/admin/parametres' : '/user/parametres'}
                    className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <Settings size={16} className="mr-3" />
                    Paramètres
                  </Link>
                </div>

                {/* Séparateur */}
                <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

                {/* Déconnexion */}
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900 transition-colors"
                >
                  <LogOut size={16} className="mr-3" />
                  Déconnexion
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;