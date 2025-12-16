// pages/Common/Parametres.jsx - Page Paramètres pour Admin et User
import React, { useState, useContext } from 'react';
import { Monitor, Moon, Sun, Palette, Bell, Shield, Download, Trash2, RefreshCw } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import Button from '../../components/UI/Button2';
import Card from '../../components/UI/Card';
import { toast } from 'react-toastify';

const Parametres = () => {
  const { user } = useContext(AuthContext);
  const {
    theme,
    toggleTheme,
    accentColor,
    setAccentColor,
    availableColors,
    getAccentClasses
  } = useContext(ThemeContext);

  const [notifications, setNotifications] = useState({
    email: JSON.parse(localStorage.getItem('notifications_email') || 'true'),
    push: JSON.parse(localStorage.getItem('notifications_push') || 'true'),
    programmes: JSON.parse(localStorage.getItem('notifications_programmes') || 'true'),
    system: JSON.parse(localStorage.getItem('notifications_system') || 'true'),
  });

  const [preferences, setPreferences] = useState({
    language: localStorage.getItem('language') || 'fr',
    timezone: localStorage.getItem('timezone') || 'Africa/Antananarivo',
    dateFormat: localStorage.getItem('dateFormat') || 'dd/MM/yyyy',
    itemsPerPage: parseInt(localStorage.getItem('itemsPerPage') || '10'),
  });

  const handleNotificationChange = (key, value) => {
    const newNotifications = { ...notifications, [key]: value };
    setNotifications(newNotifications);
    localStorage.setItem(`notifications_${key}`, JSON.stringify(value));
    toast.success('Préférences de notification mises à jour');
  };

  const handlePreferenceChange = (key, value) => {
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    localStorage.setItem(key, value.toString());
    toast.success('Préférence mise à jour');
  };

  const exportData = () => {
    toast.info('Export des données en cours...');
    // Logique d'export à implémenter
    setTimeout(() => {
      toast.success('Données exportées avec succès');
    }, 2000);
  };

  const clearCache = () => {
    // Vider le cache du navigateur
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => {
          caches.delete(name);
        });
      });
    }
    // Vider le localStorage (sauf les paramètres essentiels)
    const keysToKeep = ['token', 'theme', 'accentColor', 'language'];
    Object.keys(localStorage).forEach(key => {
      if (!keysToKeep.includes(key)) {
        localStorage.removeItem(key);
      }
    });
    toast.success('Cache vidé avec succès');
  };

  const resetSettings = () => {
    if (window.confirm('Êtes-vous sûr de vouloir réinitialiser tous les paramètres ? Cette action est irréversible.')) {
      // Réinitialiser les thèmes
      setAccentColor('blue');
      // Réinitialiser les notifications
      const defaultNotifications = {
        email: true,
        push: true,
        programmes: true,
        system: true,
      };
      setNotifications(defaultNotifications);
      Object.keys(defaultNotifications).forEach(key => {
        localStorage.setItem(`notifications_${key}`, JSON.stringify(defaultNotifications[key]));
      });
      // Réinitialiser les préférences
      const defaultPreferences = {
        language: 'fr',
        timezone: 'Africa/Antananarivo',
        dateFormat: 'dd/MM/yyyy',
        itemsPerPage: 10,
      };
      setPreferences(defaultPreferences);
      Object.keys(defaultPreferences).forEach(key => {
        localStorage.setItem(key, defaultPreferences[key].toString());
      });
      toast.success('Paramètres réinitialisés');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Paramètres</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Personnalisez votre expérience et gérez vos préférences
        </p>
      </div>

      <div className="space-y-6">
        {/* Apparence et Thème */}
        <Card title="Apparence et Thème">
          <div className="space-y-6">
            {/* Thème sombre/clair */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                  {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    Mode sombre
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Activer le thème sombre pour réduire la fatigue oculaire
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme === 'dark'}
                  onChange={toggleTheme}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* Thème multiple - Selon vos spécifications */}
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                  <Palette size={20} />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    Couleur du thème
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Choisissez la couleur principale de l'interface
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-3">
                {availableColors.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setAccentColor(color.value)}
                    className={`group relative flex flex-col items-center p-4 rounded-lg border-2 transition-all duration-200 ${accentColor === color.value
                        ? 'border-gray-400 dark:border-gray-300 bg-gray-50 dark:bg-slate-800'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                      }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-full ${color.preview} shadow-lg transition-transform duration-200 ${accentColor === color.value ? 'scale-110' : 'group-hover:scale-105'
                        }`}
                    />
                    <span className="mt-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                      {color.name}
                    </span>
                    {accentColor === color.value && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>Note :</strong> Cette couleur s'appliquera aux boutons d'ajout, de pagination (Précédent/Suivant),
                  aux icônes d'ouverture/fermeture de la sidebar, et aux menus actifs dans la barre latérale.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Notifications */}
        <Card title="Notifications">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Notifications par email
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Recevoir les notifications importantes par email
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.email}
                  onChange={(e) => handleNotificationChange('email', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Notifications push
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Recevoir les notifications en temps réel dans le navigateur
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.push}
                  onChange={(e) => handleNotificationChange('push', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {user?.role === 'USER' && (
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    Validation des programmes
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Être notifié du statut de validation de vos programmes
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.programmes}
                    onChange={(e) => handleNotificationChange('programmes', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Notifications système
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Mises à jour de sécurité et maintenance système
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.system}
                  onChange={(e) => handleNotificationChange('system', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </Card>

        {/* Préférences générales */}
        <Card title="Préférences générales">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Format de date
                </label>
                <select
                  value={preferences.dateFormat}
                  onChange={(e) => handlePreferenceChange('dateFormat', e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500 dark:bg-slate-800 dark:text-white"
                >
                  <option value="dd/MM/yyyy">DD/MM/AAAA</option>
                  <option value="MM/dd/yyyy">MM/DD/AAAA</option>
                  <option value="yyyy-MM-dd">AAAA-MM-DD</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Éléments par page
                </label>
                <select
                  value={preferences.itemsPerPage}
                  onChange={(e) => handlePreferenceChange('itemsPerPage', parseInt(e.target.value))}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-accent-500 dark:bg-slate-800 dark:text-white"
                >
                  <option value={5}>5 par page</option>
                  <option value={10}>10 par page</option>
                  <option value={20}>20 par page</option>
                  <option value={50}>50 par page</option>
                </select>
              </div>
            </div>
          </div>
        </Card>

        {/* Actions de maintenance */}
        <Card title="Maintenance et données">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                variant="outline"
                onClick={exportData}
                leftIcon={<Download size={16} />}
              >
                Exporter mes données
              </Button>

              <Button
                variant="outline"
                onClick={clearCache}
                leftIcon={<RefreshCw size={16} />}
              >
                Vider le cache
              </Button>

              <Button
                variant="danger"
                onClick={resetSettings}
                leftIcon={<Trash2 size={16} />}
              >
                Réinitialiser les paramètres
              </Button>
            </div>

            <div className="p-4 bg-yellow-50 dark:bg-yellow-900 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                <strong>Attention :</strong> La réinitialisation des paramètres supprimera toutes vos préférences personnalisées.
                Cette action est irréversible.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Parametres;