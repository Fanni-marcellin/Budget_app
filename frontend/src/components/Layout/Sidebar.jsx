// components/Layout/Sidebar.jsx 
import React, { useState, useContext, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Sheet, Users, FileText, LogOut, ChevronLeft, ChevronRight, Scale, Home, List, Activity, DollarSign, FileBarChart, UserRound, 
  UserCheck, CheckSquare, Book, UserCog, Frame, ClipboardList, Globe, Building, MapPin, Landmark, Zap, Settings, Eye, Wallet, Palette, ChevronDown, ChevronUp, TrendingUp, TrendingDown, CreditCard,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { Typewriter } from 'react-simple-typewriter'

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const { user, logout } = useContext(AuthContext);
  const { theme, accentColor, setAccentColor, availableColors, getAccentClasses } = useContext(ThemeContext);
  const location = useLocation();
  const navigate = useNavigate();

  // États pour contrôler les dropdowns
  const [isColorDropdownOpen, setIsColorDropdownOpen] = useState(false);
  const [isFinanceDropdownOpen, setIsFinanceDropdownOpen] = useState(false);
  const [isSuiviDropdownOpen, setIsSuiviDropdownOpen] = useState(false); // ✅ AJOUTER CETTE LIGNE

  const colorDropdownRef = useRef(null);
  const financeDropdownRef = useRef(null);
  const suiviDropdownRef = useRef(null); // ✅ AJOUTER CETTE LIGNE

  // ADMIN : Supervise, valide, voit tout (ne crée PAS les programmes) - AVEC DROPDOWN FINANCES
  const adminMenus = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin/dashboard' },
    { name: 'Districts', icon: <Globe size={20} />, path: '/admin/districts' },
    { name: 'Communes', icon: <MapPin size={20} />, path: '/admin/communes' },
    { name: 'Valide Programmes', icon: <CheckSquare size={20} />, path: '/admin/programmes' },
    // DROPDOWN FINANCES remplace les deux lignes séparées
    {
      name: 'Suivi Opérations',
      icon: <ClipboardList size={20} />,
      isDropdown: true,
      subMenus: [
        { name: 'Suivi Actions', icon: <Eye size={20} />, path: '/admin/actions' },
        { name: 'Suivi Activités', icon: <Activity size={20} />, path: '/admin/activites' },

      ]
    },
    { name: 'Vue Cadre Logique', icon: <Frame size={20} />, path: '/admin/rapports' },



    // DROPDOWN FINANCES remplace les deux lignes séparées
    {
      name: 'Finances',
      icon: <Wallet size={20} />,
      isDropdown: true,
      subMenus: [
        { name: 'Vue Comptes', icon: <FileBarChart size={20} />, path: '/admin/comptes' },
        { name: 'Vue Dépenses', icon: <TrendingDown size={20} />, path: '/admin/depenses' },
        { name: 'Vue Recettes', icon: <TrendingUp size={20} />, path: '/admin/recettes' },
        { name: 'Tableaux Équilibre', icon: <Scale size={20} />, path: '/admin/tableaux-equilibre' },

      ]
    },
    
    { name: 'Fiche Performance', icon: <Sheet size={20} />, path: '/admin/fiches-performance' },
    { name: 'Gère Utilisateurs', icon: <UserCheck size={20} />, path: '/admin/utilisateurs' },
    { name: 'Mon Profil', icon: <UserCog size={20} />, path: '/admin/profil' },
    { name: 'Paramètres', icon: <Settings size={20} />, path: '/admin/parametres' },
  ];

  // USER : Crée et gère ses propres données - AVEC DROPDOWN FINANCES
  const userMenus = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/user/dashboard' },
    { name: 'Programmes', icon: <FileText size={20} />, path: '/user/programmes' },
    { name: 'Actions', icon: <Zap size={20} />, path: '/user/actions' },
    { name: 'Activités', icon: <Activity size={20} />, path: '/user/activites' },
    { name: 'Cadre Logique', icon: <Frame size={20} />, path: '/user/rapports' },
    { name: 'Comptes', icon: <Book size={20} />, path: '/user/comptes' },
    { name: 'Dépenses', icon: <TrendingDown size={20} />, path: '/user/depenses' },
    { name: 'Recettes', icon: <TrendingUp size={20} />, path: '/user/recettes' },
    { name: 'Tableaux Équilibre', icon: <Scale size={20} />, path: '/user/tableaux-equilibre' },
    { name: 'Fiche Performance', icon: <Sheet size={20} />, path: '/user/fiches-performance' },
    { name: 'Mon Profil', icon: <UserRound size={20} />, path: '/user/profil' },
    { name: 'Paramètres', icon: <Settings size={20} />, path: '/user/parametres' },
  ];

  const menus = user?.role === 'ADMIN' ? adminMenus : userMenus;

  // Fermer les dropdowns quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (colorDropdownRef.current && !colorDropdownRef.current.contains(event.target)) {
        setIsColorDropdownOpen(false);
      }
      if (financeDropdownRef.current && !financeDropdownRef.current.contains(event.target)) {
        setIsFinanceDropdownOpen(false);
      }
      // ✅ AJOUTER CETTE CONDITION
      if (suiviDropdownRef.current && !suiviDropdownRef.current.contains(event.target)) {
        setIsSuiviDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Fonctions pour basculer les dropdowns
  const toggleColorDropdown = () => {
    setIsColorDropdownOpen(!isColorDropdownOpen);
  };

  const toggleFinanceDropdown = () => {
    setIsFinanceDropdownOpen(!isFinanceDropdownOpen);
  };

  // ✅ AJOUTER CETTE FONCTION
  const toggleSuiviDropdown = () => {
    setIsSuiviDropdownOpen(!isSuiviDropdownOpen);
  };

  // Fonction pour sélectionner une couleur et fermer le dropdown
  const selectColor = (colorValue) => {
    setAccentColor(colorValue);
    setIsColorDropdownOpen(false);
  };

  // Obtenir les informations de la couleur actuelle
  const getCurrentColor = () => {
    return availableColors.find(color => color.value === accentColor) || availableColors[0];
  };

  // Vérifier si un sous-menu est actif
  const isSubMenuActive = (subMenus) => {
    return subMenus?.some(subMenu => location.pathname === subMenu.path);
  };

  return (
    <div className={`bg-slate-100 dark:bg-slate-950 h-screen fixed left-0 top-0 bottom-0 z-40 ${isCollapsed ? 'w-20' : 'w-[264px]'
      } sidebar-transition shadow-lg `}>
      <div className="flex flex-col h-full">
        {/* Header avec logo et contrôles */}
        <div className="flex items-center justify-center p-5">
          <div className="flex items-center justify-center w-24 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
            <Wallet size={isCollapsed ? 32 : 38} className="text-white" />
          </div>

          {!isCollapsed && (
            <div className="ml-4">
              <h1 className="text-xl font-bold text-gray-800 dark:text-white">
                <Typewriter
                  words={['Programme de la Collectivité']}
                  loop={0} // 0 = boucle infinie
                  typeSpeed={120} // vitesse écriture
                  deleteSpeed={80} // vitesse suppression
                  delaySpeed={1500} // pause avant réécriture
                />
              </h1>

              {/*<p className="text-xs text-gray-500 dark:text-gray-400">Gestion financière</p>*/}
            </div>
          )}
        </div>

        {/* Bouton chevron */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-4 top-20 p-2 rounded-full shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 border border-gray-200 dark:border-gray-700 chevron-themed-btn"
          title={isCollapsed ? 'Étendre la sidebar' : 'Réduire la sidebar'}
        >
          {isCollapsed ? <ChevronRight size={18} className="text-white" /> : <ChevronLeft size={18} className="text-white" />}
        </button>

        {/* Navigation Menu */}
        <div className="flex flex-col flex-1 overflow-y-auto mt-3">
          <nav className={`px-2 space-y-1 ${isCollapsed ? 'px-2' : 'px-3'}`}>
            {menus.map((menu, index) => {
              // Pour les dropdowns
              if (menu.isDropdown) {
                // ✅ DÉTERMINER QUEL DROPDOWN ET QUELLE FONCTION UTILISER
                const isExpanded = menu.name.includes('Finance')
                  ? isFinanceDropdownOpen
                  : menu.name.includes('Suivi')
                    ? isSuiviDropdownOpen
                    : false;

                const toggleFunction = menu.name.includes('Finance')
                  ? toggleFinanceDropdown
                  : menu.name.includes('Suivi')
                    ? toggleSuiviDropdown
                    : () => { };

                const dropdownRef = menu.name.includes('Finance')
                  ? financeDropdownRef
                  : suiviDropdownRef;

                const isAnySubMenuActive = isSubMenuActive(menu.subMenus);

                return (
                  <div key={index} className="relative" ref={dropdownRef}> {/* ✅ Utiliser la bonne ref */}
                    <button
                      onClick={toggleFunction}
                      className={`flex items-center justify-between w-full px-3 py-2.5 rounded transition-all duration-200 group ${isAnySubMenuActive || isExpanded
                        ? 'bg-white dark:bg-gray-800 shadow-sm border-l-4'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                        } ${isCollapsed ? 'justify-center' : ''}`}
                      style={isAnySubMenuActive ? { borderLeftColor: `var(--accent-600)` } : {}}
                      title={isCollapsed ? menu.name : ''}
                    >
                      <div className="flex items-center">
                        <div
                          className="flex-shrink-0 transition-all duration-200 group-hover:scale-110"
                          style={{
                            color: isAnySubMenuActive ? `var(--accent-600)` : `var(--accent-500)`
                          }}
                        >
                          {menu.icon}
                        </div>
                        {!isCollapsed && (
                          <span className={`ml-3 font-bold transition-colors duration-200 ${isAnySubMenuActive ? 'text-black dark:text-white' : 'text-gray-600 dark:text-gray-400'
                            }`}>
                            {menu.name}
                          </span>
                        )}
                      </div>

                      {!isCollapsed && (
                        <ChevronDown
                          size={16}
                          className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                          style={{ color: `var(--accent-500)` }}
                        />
                      )}
                    </button>

                    {/* Sous-menus */}
                    {!isCollapsed && isExpanded && (
                      <div className="mt-1 ml-4 space-y-1">
                        {menu.subMenus.map((subMenu, subIndex) => {
                          const isSubActive = location.pathname === subMenu.path;
                          return (
                            <Link
                              key={subIndex}
                              to={subMenu.path}
                              className={`flex items-center px-3 py-2 rounded transition-all duration-200 group ${isSubActive
                                ? 'bg-white dark:bg-gray-800 shadow-sm border-l-2'
                                : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                                }`}
                              style={isSubActive ? { borderLeftColor: `var(--accent-600)` } : {}}
                            >
                              <div
                                className="flex-shrink-0 transition-all duration-200 group-hover:scale-110"
                                style={{
                                  color: isSubActive ? `var(--accent-600)` : `var(--accent-400)`
                                }}
                              >
                                {subMenu.icon}
                              </div>
                              <span className={`ml-3 text-sm font-medium transition-colors duration-200 ${isSubActive ? 'text-black dark:text-white' : 'text-gray-600 dark:text-gray-400'
                                }`}>
                                {subMenu.name}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              // Pour les menus normaux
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
                    style={isActive ? { borderLeftColor: `var(--accent-600)` } : {}}
                    title={isCollapsed ? menu.name : ''}
                  >
                    <div
                      className="flex-shrink-0 transition-all duration-200 group-hover:scale-110"
                      style={{
                        color: isActive ? `var(--accent-600)` : `var(--accent-500)`
                      }}
                    >
                      {menu.icon}
                    </div>

                    {!isCollapsed && (
                      <span className={`ml-3 font-bold transition-colors duration-200 ${isActive ? 'text-black dark:text-white' : 'text-gray-600 dark:text-gray-400'
                        }`}>
                        {menu.name}
                      </span>
                    )}

                    {isCollapsed && isActive && (
                      <div
                        className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 rounded-l-full"
                        style={{ backgroundColor: `var(--accent-600)` }}
                      />
                    )}
                  </Link>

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

        {/* DROPDOWN COULEURS DE THÈME CORRIGÉ */}
        {!isCollapsed && (
          <div className="p-2" ref={colorDropdownRef}>
            <div className="relative">
              <button
                onClick={toggleColorDropdown}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-all duration-200 border-2 ${isColorDropdownOpen
                  ? 'border-blue-300 dark:border-blue-600 bg-blue-50 dark:bg-blue-900/30 shadow-md'
                  : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-slate-900 hover:border-gray-300 dark:hover:border-gray-500'
                  } transform hover:scale-105 hover:shadow-lg`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="p-2 rounded-lg transition-colors duration-200"
                    style={{
                      backgroundColor: isColorDropdownOpen ? 'var(--accent-100)' : 'transparent',
                      color: 'var(--accent-600)'
                    }}
                  >
                    <Palette size={23} />
                  </div>

                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-9 h-9 rounded-full shadow-sm border-2 border-white dark:border-gray-700 ${getCurrentColor().preview}`}
                    />
                    <div className="text-left">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                        Couleur du thème
                      </p>
                    </div>
                  </div>
                </div>

                <ChevronDown
                  size={20}
                  className={`text-gray-500 dark:text-gray-400 transition-transform duration-200 ${isColorDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {/* Dropdown couleurs HORIZONTAL */}
              {isColorDropdownOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-600 z-50 p-3">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3 text-center">
                    Choisissez votre couleur
                  </p>

                  {/* Couleurs en ligne horizontale */}
                  <div className="flex justify-center space-x-3">
                    {availableColors.map((color) => {
                      const isSelected = accentColor === color.value;

                      return (
                        <button
                          key={color.value}
                          onClick={() => selectColor(color.value)}
                          className={`relative w-8 h-8 rounded-full transition-all duration-200 transform hover:scale-110 ${isSelected ? 'ring-1 ring-offset-2 ring-blue-400 dark:ring-blue-500 scale-110' : ''
                            }`}
                          title={color.name}
                        >
                          <div className={`w-8 h-8 rounded-full ${color.preview} shadow-md`} />
                          {isSelected && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <svg className="w-5 h-5 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Déconnexion */}
        <div className="p-3 border-t border-gray-200 -mt-1 dark:border-gray-700">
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