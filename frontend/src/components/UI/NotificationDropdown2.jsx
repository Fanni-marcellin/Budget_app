//components/UI/NotificationDropdown.jsx - Version corrigée sans erreurs Socket
import React, { useState, useEffect, useContext } from 'react';
import { Bell, Check, X, AlertCircle, ExternalLink, FileText, UserCheck } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';

const NotificationDropdown = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);
  const queryClient = useQueryClient();

  // Récupérer les notifications depuis l'API
  const { data: notificationsData, refetch } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async () => {
      const response = await axios.get('/api/notifications', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      return response.data;
    },
    enabled: !!user,
    refetchInterval: 30000,
  });

  // Initialiser Socket.IO avec une gestion d'erreurs robuste
  useEffect(() => {
    if (!user) return;

    // Vérifier si le serveur est disponible avant d'initialiser le socket
    const serverUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3227';

    let socketInstance = null;

    const initializeSocket = async () => {
      try {
        // Test de connectivité avant d'initialiser Socket.IO
        await axios.get('/api/notifications', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          timeout: 5000 // 5 secondes de timeout
        });

        // Si l'API est accessible, initialiser Socket.IO
        socketInstance = io(serverUrl, {
          transports: ['websocket', 'polling'],
          autoConnect: true,
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionAttempts: 3, // Réduire les tentatives
          timeout: 10000, // Réduire le timeout
          forceNew: true, // Forcer une nouvelle connexion
        });

        socketInstance.on('connect', () => {
          console.log('✅ Socket connecté pour notifications');
          socketInstance.emit('join_room', {
            userId: user.id,
            role: user.role,
            communeId: user.communeId,
          });
        });

        socketInstance.on('connect_error', (error) => {
          console.warn('⚠️ Erreur connexion Socket.IO:', error.message);
          // Ne pas afficher d'erreur à l'utilisateur pour ne pas le déranger
        });

        socketInstance.on('disconnect', (reason) => {
          console.log('🔌 Socket déconnecté:', reason);
        });

        setSocket(socketInstance);

      } catch (error) {
        console.warn('⚠️ Serveur non accessible, pas de notifications temps réel');
        // L'application continue à fonctionner sans Socket.IO
      }
    };

    initializeSocket();

    return () => {
      if (socketInstance) {
        socketInstance.disconnect();
        socketInstance = null;
      }
      setSocket(null);
    };
  }, [user]);

  // Écouter les événements Socket.IO seulement si socket existe
  useEffect(() => {
    if (!socket || !user) return;

    const handleNouveauProgramme = (data) => {
      console.log('📬 Nouveau programme reçu:', data);
      if (user.role === 'ADMIN') {
        const newNotification = {
          id: `programme-${data.programmeId}-${Date.now()}`,
          type: 'programme',
          titre: 'Nouveau programme soumis',
          message: `Un nouveau programme ${data.type} a été soumis par ${data.commune} pour l'année ${data.annee}.`,
          dateCreation: new Date(),
          lu: false,
          priorite: 'haute',
          programmeId: data.programmeId,
          typeProgramme: data.typeProgramme || data.type, // ✅ AJOUT ICI
          commune: data.commune,
          annee: data.annee, // ✅ AJOUT ICI
          lienAction: `/admin/programmes?highlight=${data.programmeId}`
        };
        setNotifications(prev => [newNotification, ...prev]);
        toast.info(`Nouveau programme soumis par ${data.commune}`, {
          autoClose: 5000,
          hideProgressBar: false
        });
        refetch();
      }
    };

    const handleProgrammeApprouve = (data) => {
      console.log('✅ Programme approuvé reçu:', data);
      if (user.role === 'USER') {
        const newNotification = {
          id: `approuve-${data.programmeId}-${Date.now()}`,
          type: 'programme',
          titre: 'Programme approuvé',
          message: `Votre programme ${data.type} pour ${data.annee} a été approuvé. ${data.commentaire ? 'Commentaire: ' + data.commentaire : ''}`,
          dateCreation: new Date(),
          lu: false,
          priorite: 'haute',
          programmeId: data.programmeId,
          typeProgramme: data.typeProgramme || data.type, // ✅ AJOUT ICI
          annee: data.annee, // ✅ AJOUT ICI
          statut: 'APPROUVE',
          lienAction: `/user/programmes?highlight=${data.programmeId}`
        };
        setNotifications(prev => [newNotification, ...prev]);
        toast.success(`Programme approuvé: ${data.type}`, {
          autoClose: 7000,
          hideProgressBar: false
        });
        refetch();
      }
    };

    const handleProgrammeRejete = (data) => {
      console.log('❌ Programme rejeté reçu:', data);
      if (user.role === 'USER') {
        const newNotification = {
          id: `rejete-${data.programmeId}-${Date.now()}`,
          type: 'programme',
          titre: 'Programme rejeté',
          message: `Votre programme ${data.type} pour ${data.annee} a été rejeté. Motif: ${data.commentaire}`,
          dateCreation: new Date(),
          lu: false,
          priorite: 'haute',
          programmeId: data.programmeId,
          typeProgramme: data.typeProgramme || data.type, // ✅ AJOUT ICI
          annee: data.annee, // ✅ AJOUT ICI
          statut: 'REJETE',
          lienAction: `/user/programmes?highlight=${data.programmeId}`
        };
        setNotifications(prev => [newNotification, ...prev]);
        toast.error(`Programme rejeté: ${data.type}`, {
          autoClose: 7000,
          hideProgressBar: false
        });
        refetch();
      }
    };

    // Écouter les événements
    socket.on('nouveau_programme', handleNouveauProgramme);
    socket.on('programme_approuve', handleProgrammeApprouve);
    socket.on('programme_rejete', handleProgrammeRejete);

    // Nettoyage des événements
    return () => {
      if (socket && socket.connected) {
        socket.off('nouveau_programme', handleNouveauProgramme);
        socket.off('programme_approuve', handleProgrammeApprouve);
        socket.off('programme_rejete', handleProgrammeRejete);
      }
    };
  }, [socket, user, refetch]);

  // Mettre à jour les notifications quand les données arrivent
  useEffect(() => {
    if (notificationsData?.notifications) {
      // Ajouter les paramètres tab + highlight aux notifications existantes
      const notificationsWithHighlight = notificationsData.notifications.map(notification => {
        let lienAction = notification.lienAction;

        // Pour les notifications de type programme
        if (notification.type === 'programme' && notification.programmeId) {
          // Déterminer le typeProgramme depuis le message
          let typeProgramme = notification.typeProgramme || 'ADMINISTRATION_COORDINATION';

          if (!notification.typeProgramme) {
            // Extraction depuis le message si pas stocké
            if (notification.message.includes('DEVELOPPEMENT') ||
              notification.message.includes('Développement') ||
              notification.message.includes('développement')) {
              typeProgramme = 'DEVELOPPEMENT_ECONOMIE_SOCIAL';
            } else if (notification.message.includes('SANTE') ||
              notification.message.includes('Santé') ||
              notification.message.includes('santé')) {
              typeProgramme = 'SANTE';
            }
          }

          const basePath = user.role === 'ADMIN' ? '/admin/programmes' : '/user/programmes';
          lienAction = `${basePath}?tab=${typeProgramme}&highlight=${notification.programmeId}`;

        } else if (notification.type === 'inscription' && notification.userId) {
          lienAction = `/admin/utilisateurs?highlight=${notification.userId}`;
        }

        return { ...notification, lienAction };
      });

      setNotifications(notificationsWithHighlight);
    }
  }, [notificationsData, user]);

  // Marquer une notification comme lue
  const markAsRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, lu: true } : n))
      );
    } catch (error) {
      console.error('Erreur marquer comme lu:', error);
    }
  };

  // Marquer toutes les notifications comme lues
  const markAllAsRead = async () => {
    try {
      await axios.put('/api/notifications/read-all', {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setNotifications(prev => prev.map(n => ({ ...n, lu: true })));
      toast.success('Toutes les notifications ont été marquées comme lues');
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  // Gérer le clic sur une notification avec navigation intelligente
  const handleNotificationClick = async (notification) => {
    // Marquer comme lue
    await markAsRead(notification.id);

    // Fermer le dropdown
    setIsOpen(false);

    // Navigation selon le type de notification
    if (notification.type === 'programme' && notification.programmeId) {
      // Extraire le typeProgramme depuis le message de la notification
      let typeProgramme = 'ADMINISTRATION_COORDINATION'; // Par défaut

      if (notification.message.includes('DEVELOPPEMENT') ||
        notification.message.includes('Développement') ||
        notification.message.includes('développement')) {
        typeProgramme = 'DEVELOPPEMENT_ECONOMIE_SOCIAL';
      } else if (notification.message.includes('SANTE') ||
        notification.message.includes('Santé') ||
        notification.message.includes('santé')) {
        typeProgramme = 'SANTE';
      }

      // Construire l'URL avec tab + highlight
      const basePath = user.role === 'ADMIN' ? '/admin/programmes' : '/user/programmes';
      const url = `${basePath}?tab=${typeProgramme}&highlight=${notification.programmeId}`;

      console.log('🔗 Navigation vers:', url);
      navigate(url);

    } else if (notification.lienAction) {
      // Pour les autres types de notifications (inscription, etc.)
      navigate(notification.lienAction);
    }
  };

  // Obtenir l'icône appropriée pour chaque type de notification
  const getNotificationIcon = (notification) => {
    if (notification.type === 'programme') {
      if (notification.titre.includes('approuvé')) {
        return <Check size={18} className="text-green-500" />;
      } else if (notification.titre.includes('rejeté')) {
        return <X size={18} className="text-red-500" />;
      } else {
        return <FileText size={18} className="text-blue-500" />;
      }
    } else if (notification.type === 'inscription') {
      return <UserCheck size={18} className="text-purple-500" />;
    }
    return <AlertCircle size={18} className="text-yellow-500" />;
  };

  const unreadCount = notifications?.filter(n => !n.lu).length || 0;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        title="Notifications"
      >
        <Bell size={22} className="text-gray-600 dark:text-gray-300" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 max-h-[500px] overflow-hidden">
          {/* En-tête */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h3 className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <Bell size={18} />
              Notifications
              {unreadCount > 0 && (
                <span className="bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300 px-2 py-1 rounded-full text-xs font-medium">
                  {unreadCount} nouvelle{unreadCount > 1 ? 's' : ''}
                </span>
              )}
            </h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-blue-500 hover:text-blue-600 hover:underline transition-colors"
                title="Marquer toutes comme lues"
              >
                Tout marquer
              </button>
            )}
          </div>

          {/* Indicateur de connexion Socket */}
          <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-xs">
              <div className={`w-2 h-2 rounded-full ${socket && socket.connected ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <span className="text-gray-600 dark:text-gray-400">
                {socket && socket.connected ? 'Notifications temps réel actives' : 'Mode consultation seule'}
              </span>
            </div>
          </div>

          {/* Liste des notifications */}
          <div className="max-h-80 overflow-y-auto">
            {notifications?.length === 0 ? (
              <div className="p-6 text-center">
                <Bell size={48} className="text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400 font-medium">
                  Aucune notification
                </p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                  Les nouvelles notifications apparaîtront ici
                </p>
              </div>
            ) : (
              <ul>
                {notifications?.map((notification) => (
                  <li
                    key={notification.id}
                    className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all cursor-pointer group ${!notification.lu
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500'
                      : ''
                      }`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="flex items-start gap-3">
                      {/* Icône */}
                      <div className="flex-shrink-0 mt-1">
                        {getNotificationIcon(notification)}
                      </div>

                      {/* Contenu */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`font-medium text-sm ${!notification.lu
                            ? 'text-gray-900 dark:text-white'
                            : 'text-gray-700 dark:text-gray-300'
                            }`}>
                            {notification.titre}
                          </p>
                          <div className="flex items-center gap-1">
                            {notification.lienAction && (
                              <ExternalLink
                                size={14}
                                className="text-gray-400 group-hover:text-blue-500 transition-colors"
                              />
                            )}
                            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 rounded-full font-medium">
                              Cliquer pour voir
                            </span>
                          </div>
                        </div>

                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                          {notification.message}
                        </p>

                        {/* Métadonnées */}
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-xs text-gray-400 dark:text-gray-500">
                            {new Date(notification.dateCreation).toLocaleString('fr-FR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>

                          {/* Badge de priorité */}
                          {notification.priorite && (
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${notification.priorite === 'haute'
                              ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                              : notification.priorite === 'moyenne'
                                ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                                : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                              }`}>
                              {notification.priorite}
                            </span>
                          )}
                        </div>

                        {/* Informations supplémentaires */}
                        {notification.commune && (
                          <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
                            <span>📍 {notification.commune}</span>
                            {notification.typeProgramme && (
                              <span>• {notification.typeProgramme}</span>
                            )}
                            {notification.annee && (
                              <span>• {notification.annee}</span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Indicateur non lu */}
                      {!notification.lu && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Footer avec actions */}
          {notifications?.length > 0 && (
            <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750">
              <button
                onClick={() => {
                  setIsOpen(false);
                  if (user.role === 'ADMIN') {
                    navigate('/admin/programmes');
                  } else {
                    navigate('/user/programmes');
                  }
                }}
                className="w-full text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
              >
                Voir tous les programmes
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;