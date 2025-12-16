//routes/notificationRoutes.js - Version corrigée avec programmes
import express from "express";
import { PrismaClient } from "@prisma/client";
import authMiddleware from "../middleware/authMiddleware.js";

const prisma = new PrismaClient();
const router = express.Router();

router.use(authMiddleware);

// Route pour récupérer les notifications de l'utilisateur connecté
router.get("/", async (req, res) => {
  try {
    const { role, id: userId, communeId } = req.user;
    let notifications = [];

    if (role === "ADMIN") {
      // NOTIFICATIONS POUR L'ADMIN

      // 1. Utilisateurs en attente d'approbation
      const utilisateursEnAttente = await prisma.utilisateur.findMany({
        where: {
          statut: "EN_ATTENTE",
          role: "USER",
        },
        include: {
          commune: {
            include: {
              district: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      const notificationsInscription = utilisateursEnAttente.map((user) => ({
        id: `inscription-${user.id}`,
        type: "inscription",
        titre: "Demande d'inscription en attente",
        message: `${user.nomComplet} (${user.commune?.nomCommune}, ${user.commune?.district?.nomDistrict}) attend votre approbation`,
        dateCreation: user.createdAt,
        lu: false,
        priorite: "haute",
        userId: user.id,
        userEmail: user.email,
        commune: user.commune?.nomCommune,
        district: user.commune?.district?.nomDistrict,
        lienAction: `/admin/utilisateurs`,
      }));

      // 2. PROGRAMMES EN ATTENTE - C'EST CE QUI MANQUAIT !
      const programmesEnAttente = await prisma.programme.findMany({
        where: {
          statut: "EN_ATTENTE",
        },
        include: {
          commune: {
            include: {
              district: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      const notificationsProgrammes = programmesEnAttente.map((programme) => ({
        id: `programme-${programme.id}`,
        type: "programme",
        titre: "Programme en attente de validation",
        message: `Nouveau programme ${programme.typeProgramme} soumis par ${programme.commune.nomCommune} pour l'année ${programme.annee}`,
        dateCreation: programme.createdAt,
        lu: false,
        priorite: "haute",
        programmeId: programme.id,
        commune: programme.commune.nomCommune,
        district: programme.commune.district?.nomDistrict,
        typeProgramme: programme.typeProgramme,
        annee: programme.annee,
        lienAction: `/admin/programmes`, // Lien vers la page des programmes admin
      }));

      // 3. NOTIFICATIONS CHANGEMENT PHOTO
      const recentPhotoChanges = await prisma.utilisateur.findMany({
        where: {
          updatedAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Dernières 24h
          },
          photoUrl: {
            not: null,
          },
        },
        include: {
          commune: {
            include: { district: true },
          },
        },
        orderBy: { updatedAt: "desc" },
      });

      {
        /*const notificationsPhoto = recentPhotoChanges.map((user) => ({
        id: `photo-${user.id}-${user.updatedAt.getTime()}`,
        type: "photo",
        titre: "Photo de profil modifiée",
        message: `${user.nomComplet} ${
          user.role === "ADMIN"
            ? "(Administrateur)"
            : `(${user.commune?.nomCommune})`
        } a modifié sa photo de profil`,
        dateCreation: user.updatedAt,
        lu: false,
        priorite: "basse",
        userId: user.id,
        userName: user.nomComplet,
        photoUrl: user.photoUrl,
        lienAction: `/admin/utilisateurs`,
      }));*/
      }

      // 3. NOTIFICATIONS DEPUIS ACTIVITY LOGS
      const recentActivities = await prisma.activityLog.findMany({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 derniers jours
          },
          type: {
            in: [
              "PHOTO_ADDED",
              "PHOTO_CHANGED",
              "PHOTO_DELETED",
              "PASSWORD_CHANGED",
            ],
          },
        },
        include: {
          utilisateur: {
            include: {
              commune: {
                include: { district: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 50, // Limiter à 50 notifications
      });

      const notificationsActivite = recentActivities.map((log) => {
        const icons = {
          PHOTO_ADDED: "📸",
          PHOTO_CHANGED: "🖼️",
          PHOTO_DELETED: "🗑️",
          PASSWORD_CHANGED: "🔐",
        };

        const messages = {
          PHOTO_ADDED: "a ajouté une photo de profil",
          PHOTO_CHANGED: "a modifié sa photo de profil",
          PHOTO_DELETED: "a supprimé sa photo de profil",
          PASSWORD_CHANGED: "a changé son mot de passe",
        };

        return {
          id: `activity-${log.id}`,
          type: log.type.toLowerCase(),
          titre: `${icons[log.type]} ${log.utilisateur.nomComplet}`,
          message: `${log.utilisateur.nomComplet} ${
            log.utilisateur.role === "ADMIN"
              ? "(Admin)"
              : `(${log.utilisateur.commune?.nomCommune})`
          } ${messages[log.type]}`,
          dateCreation: log.createdAt,
          lu: false,
          priorite: log.type === "PASSWORD_CHANGED" ? "moyenne" : "basse",
          userId: log.utilisateur.id,
          userName: log.utilisateur.nomComplet,
          metadata: log.metadata,
          lienAction: `/admin/utilisateurs`,
        };
      });

      notifications = [
        ...notificationsInscription,
        ...notificationsProgrammes,
        ...notificationsActivite, // AJOUTER ICI
      ];

      // 4. NOTIFICATIONS CHANGEMENT MOT DE PASSE
      // NOTE: Il faudrait une table `PasswordChangeLog` pour tracer l'historique
      // Pour l'instant, on utilise seulement Socket.IO en temps réel

      // 2. NOTIFICATIONS CHANGEMENT MOT DE PASSE (si admin)
      if (role === "ADMIN") {
        // Récupérer les changements récents (dernières 24h par exemple)
        const recentPasswordChanges = []; // À implémenter avec une table de logs si besoin
        // Pour l'instant, on ne fait rien car pas de table de logs
      }

      {/*notifications = [
        ...notificationsInscription,
        ...notificationsProgrammes,
        ...notificationsPhoto, // AJOUTER ICI
      ];*/}
    } else {



      
      // NOTIFICATIONS POUR LES USERS (COMMUNES)

      // 1. Programmes de la commune avec commentaires admin
      const programmesCommuneAvecCommentaires = await prisma.programme.findMany(
        {
          where: {
            communeId: communeId,
            OR: [{ statut: "APPROUVE" }, { statut: "REJETE" }],
            commentaireAdmin: {
              not: null,
            },
          },
          orderBy: { updatedAt: "desc" },
        }
      );

      const notificationsProgrammes = programmesCommuneAvecCommentaires.map(
        (programme) => ({
          id: `programme-decision-${programme.id}`,
          type: "programme",
          titre:
            programme.statut === "APPROUVE"
              ? "Programme approuvé"
              : "Programme rejeté",
          message: `Votre programme ${programme.typeProgramme} (${
            programme.annee
          }) a été ${programme.statut === "APPROUVE" ? "approuvé" : "rejeté"}.${
            programme.commentaireAdmin
              ? ` Commentaire: ${programme.commentaireAdmin}`
              : ""
          }`,
          dateCreation: programme.updatedAt,
          lu: false,
          priorite: programme.statut === "APPROUVE" ? "haute" : "moyenne",
          programmeId: programme.id,
          statut: programme.statut,
          commentaire: programme.commentaireAdmin,
          lienAction: `/user/programmes`, // Lien vers les programmes de l'utilisateur
        })
      );

      notifications = notificationsProgrammes;
    }

    // 3. NOTIFICATIONS UPLOAD PHOTO
    // Similaire - à implémenter avec table de logs si besoin

    // Trier par date (plus récent en premier)
    notifications.sort(
      (a, b) => new Date(b.dateCreation) - new Date(a.dateCreation)
    );

    const response = {
      notifications: notifications,
      nonLues: notifications.filter((n) => !n.lu).length,
      total: notifications.length,
      success: true,
    };

    res.json(response);
  } catch (error) {
    console.error("Erreur récupération notifications:", error);
    res
      .status(500)
      .json({ message: "Erreur lors de la récupération des notifications" });
  }
});

// Route pour marquer une notification comme lue
router.put("/:id/read", async (req, res) => {
  try {
    const { id } = req.params;

    // Pour l'instant, on simule car on n'a pas de table notifications
    // Dans une vraie app, on ferait la mise à jour en BDD

    res.json({ message: "Notification marquée comme lue", id });
  } catch (error) {
    console.error("Erreur mise à jour notification:", error);
    res.status(500).json({ message: "Erreur lors de la mise à jour" });
  }
});

// Route pour marquer toutes les notifications comme lues
router.put("/read-all", async (req, res) => {
  try {
    res.json({
      message: "Toutes les notifications ont été marquées comme lues",
    });
  } catch (error) {
    console.error("Erreur mise à jour notifications:", error);
    res.status(500).json({ message: "Erreur lors de la mise à jour" });
  }
});

export default router;
