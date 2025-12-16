// hooks/useSocket.js - Version corrigée
import { useEffect, useContext } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { AuthContext } from "../context/AuthContext";
import { toast } from "react-toastify";

let socket = null;

const useSocket = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Ne pas initialiser le socket si pas d'utilisateur connecté
    if (!user) {
      if (socket) {
        socket.disconnect();
        socket = null;
      }
      return;
    }

    // Utiliser la variable d'environnement Vite (VITE_API_BASE_URL) ou fallback
    const serverUrl =
      import.meta.env.VITE_API_BASE_URL || "http://localhost:3227";

    try {
      // Initialiser Socket.IO
      socket = io(serverUrl, {
        transports: ["websocket", "polling"],
        autoConnect: true,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
        timeout: 20000,
      });

      // Gérer la connexion
      socket.on("connect", () => {
        console.log("Socket connecté:", socket.id);

        // Rejoindre la room appropriée
        socket.emit("join_room", {
          userId: user.id,
          role: user.role,
          communeId: user.communeId,
        });
      });

      // Gérer les erreurs de connexion
      socket.on("connect_error", (error) => {
        console.warn("Erreur connexion Socket.IO:", error.message);
        // Ne pas afficher d'erreur toast pour éviter le spam
      });

      // Gérer la déconnexion
      socket.on("disconnect", (reason) => {
        console.log("Socket déconnecté:", reason);
      });

      // Écouter les notifications en temps réel
      socket.on("nouvelle_notification", (notification) => {
        toast.info(notification.message, {
          position: "top-right",
          autoClose: 5000,
        });
      });

      // Écouter les mises à jour de programmes
      socket.on("programme_approuve", (data) => {
        toast.success(
          `Programme "${data.typeProgramme}" approuvé pour ${data.commune}`,
          {
            position: "top-right",
            autoClose: 7000,
          }
        );
      });

      socket.on("programme_rejete", (data) => {
        toast.error(
          `Programme "${data.typeProgramme}" rejeté pour ${data.commune}`,
          {
            position: "top-right",
            autoClose: 7000,
          }
        );
      });

      // Écouter les nouvelles inscriptions (pour les admins)
      if (user.role === "ADMIN") {
        socket.on("nouvelle_inscription", (data) => {
          {/*toast.info(
            `Nouvelle inscription: ${data.nomComplet} (${data.commune})`,
            {
              position: "top-right",
              autoClose: 10000,
            }
          );*/}
        });

        socket.on("utilisateur_approuve", (data) => {
          toast.success(`Utilisateur ${data.userName} approuvé`, {
            position: "top-right",
            autoClose: 5000,
          });
        });
      }

      // Après les autres listeners existants, AJOUTER :

      // Notification changement photo
      socket.on("photo_updated", (data) => {
        if (user?.role === "ADMIN") {
          toast.info(`📸 ${data.userName} a modifié sa photo de profil`, {
            autoClose: 5000,
            onClick: () => navigate("/admin/utilisateurs"),
          });

          // Rafraîchir les notifications
          queryClient.invalidateQueries(["notifications"]);
        }
      });

      // Notification suppression photo
      socket.on("photo_deleted", (data) => {
        if (user?.role === "ADMIN") {
          queryClient.invalidateQueries(["notifications"]);
          queryClient.invalidateQueries(["admin-utilisateurs"]);
        }
      });

      // Notification changement mot de passe
      socket.on("password_changed", (data) => {
        if (user?.role === "ADMIN") {
          toast.warning(`🔐 ${data.userName} a changé son mot de passe`, {
            autoClose: 5000,
            onClick: () => navigate("/admin/utilisateurs"),
          });

          queryClient.invalidateQueries(["notifications"]);
        }
      });
    } catch (error) {
      //console.error("Erreur initialisation Socket.IO:", error);
    }

    // Cleanup function
    return () => {
      if (socket) {
        socket.off("connect");
        socket.off("connect_error");
        socket.off("disconnect");
        socket.off("nouvelle_notification");
        socket.off("programme_approuve");
        socket.off("programme_rejete");
        socket.off("nouvelle_inscription");
        socket.off("utilisateur_approuve");
        socket.disconnect();
        socket = null;
      }
    };
  }, [user]);

  return socket;
};

export default useSocket;
