import React, { useState, useEffect, useContext } from 'react';
import { Bell } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';

const NotificationDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const { user } = useContext(AuthContext);

  // Simuler la récupération des notifications
  useEffect(() => {
    if (user) {
      // Dans une application réelle, vous récupéreriez les notifications depuis l'API
      const mockNotifications = [
        { id: 1, message: 'Nouveau programme soumis', read: false },
        { id: 2, message: 'Votre programme a été approuvé', read: true },
      ];
      setNotifications(mockNotifications);
    }
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-dark-700 rounded-md shadow-lg py-1 z-50">
          <div className="px-4 py-2 border-b dark:border-gray-600">
            <h3 className="font-medium">Notifications</h3>
          </div>
          {notifications.length === 0 ? (
            <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
              Aucune notification
            </div>
          ) : (
            <div className="max-h-64 overflow-y-auto">
              {notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`px-4 py-2 border-b dark:border-gray-600 ${!notification.read ? 'bg-blue-50 dark:bg-blue-900' : ''}`}
                >
                  <p className="text-sm">{notification.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
