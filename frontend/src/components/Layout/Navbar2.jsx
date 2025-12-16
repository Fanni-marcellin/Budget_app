import React, { useContext, useState } from 'react';
import { Bell, UserRound, Moon, Sun, LogOut } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { Link } from 'react-router-dom';
import NotificationDropdown from '../UI/Notification';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white dark:bg-dark-800 border-b dark:border-gray-700 z-30">
      <div className="flex items-center justify-between px-6 h-full">
        <div className="flex items-center">
          <h1 className="text-xl font-bold">Gestion Budgétaire</h1>
        </div>
        <div className="flex items-center gap-4">
          <NotificationDropdown />
          <button
            onClick={toggleTheme}
            className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            title={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                <UserRound size={16} />
              </div>
              <span className="text-sm font-medium hidden md:block">{user?.nomComplet}</span>
            </button>
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-700 rounded-md shadow-lg py-1 z-50">
                <Link
                  to="/profil"
                  className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600"
                >
                  Profil
                </Link>
                <Link
                  to="/parametres"
                  className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600"
                >
                  Paramètres
                </Link>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center"
                >
                  <LogOut size={16} className="mr-2" /> Déconnexion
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