//routes/notificationRoutes.js - Version corrigée avec programmes
import express from 'express';
import { PrismaClient } from '@prisma/client';
import authMiddleware from '../middleware/authMiddleware.js';

const prisma = new PrismaClient();
const router = express.Router();

router.use(authMiddleware);

// Route pour récupérer les notifications de l'utilisateur connecté
router.get('/', async (req, res) => {
  try {
    const { role, id: userId, communeId } = req.user;
    let notifications = [];

    if (role === 'ADMIN') {
      // NOTIFICATIONS POUR L'ADMIN
      
      // 1. Utilisateurs en attente d'approbation
      const utilisateursEnAttente = await prisma.utilisateur.findMany({
        where: { 
          statut: 'EN_ATTENTE',
          role: 'USER' 
        },
        include: {
          commune: {
            include: {
              district: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      const notificationsInscription = utilisateursEnAttente.map(user => ({
        id: `inscription-${user.id}`,
        type: 'inscription',
        titre: 'Demande d\'inscription en attente',
        message: `${user.nomComplet} (${user.commune?.nomCommune}, ${user.commune?.district?.nomDistrict}) attend votre approbation`,
        dateCreation: user.createdAt,
        lu: false,
        priorite: 'haute',
        userId: user.id,
        userEmail: user.email,
        commune: user.commune?.nomCommune,
        district: user.commune?.district?.nomDistrict,
        lienAction: `/admin/utilisateurs`
      }));

      // 2. PROGRAMMES EN ATTENTE - C'EST CE QUI MANQUAIT !
      const programmesEnAttente = await prisma.programme.findMany({
        where: { 
          statut: 'EN_ATTENTE'
        },
        include: {
          commune: {
            include: {
              district: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      const notificationsProgrammes = programmesEnAttente.map(programme => ({
        id: `programme-${programme.id}`,
        type: 'programme',
        titre: 'Programme en attente de validation',
        message: `Nouveau programme ${programme.typeProgramme} soumis par ${programme.commune.nomCommune} pour l'année ${programme.annee}`,
        dateCreation: programme.createdAt,
        lu: false,
        priorite: 'haute',
        programmeId: programme.id,
        commune: programme.commune.nomCommune,
        district: programme.commune.district?.nomDistrict,
        typeProgramme: programme.typeProgramme,
        annee: programme.annee,
        lienAction: `/admin/programmes` // Lien vers la page des programmes admin
      }));

      notifications = [...notificationsInscription, ...notificationsProgrammes];

    } else {
      // NOTIFICATIONS POUR LES USERS (COMMUNES)
      
      // 1. Programmes de la commune avec commentaires admin
      const programmesCommuneAvecCommentaires = await prisma.programme.findMany({
        where: {
          communeId: communeId,
          OR: [
            { statut: 'APPROUVE' },
            { statut: 'REJETE' }
          ],
          commentaireAdmin: {
            not: null
          }
        },
        orderBy: { updatedAt: 'desc' }
      });

      const notificationsProgrammes = programmesCommuneAvecCommentaires.map(programme => ({
        id: `programme-decision-${programme.id}`,
        type: 'programme',
        titre: programme.statut === 'APPROUVE' ? 'Programme approuvé' : 'Programme rejeté',
        message: `Votre programme ${programme.typeProgramme} (${programme.annee}) a été ${programme.statut === 'APPROUVE' ? 'approuvé' : 'rejeté'}.${programme.commentaireAdmin ? ` Commentaire: ${programme.commentaireAdmin}` : ''}`,
        dateCreation: programme.updatedAt,
        lu: false,
        priorite: programme.statut === 'APPROUVE' ? 'haute' : 'moyenne',
        programmeId: programme.id,
        statut: programme.statut,
        commentaire: programme.commentaireAdmin,
        lienAction: `/user/programmes` // Lien vers les programmes de l'utilisateur
      }));

      notifications = notificationsProgrammes;
    }

    // Trier par date (plus récent en premier)
    notifications.sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation));

    const response = {
      notifications: notifications,
      nonLues: notifications.filter(n => !n.lu).length,
      total: notifications.length,
      success: true
    };

    res.json(response);
  } catch (error) {
    console.error('Erreur récupération notifications:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des notifications' });
  }
});

// Route pour marquer une notification comme lue
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Pour l'instant, on simule car on n'a pas de table notifications
    // Dans une vraie app, on ferait la mise à jour en BDD
    
    res.json({ message: 'Notification marquée comme lue', id });
  } catch (error) {
    console.error('Erreur mise à jour notification:', error);
    res.status(500).json({ message: 'Erreur lors de la mise à jour' });
  }
});

// Route pour marquer toutes les notifications comme lues
router.put('/read-all', async (req, res) => {
  try {
    res.json({ message: 'Toutes les notifications ont été marquées comme lues' });
  } catch (error) {
    console.error('Erreur mise à jour notifications:', error);
    res.status(500).json({ message: 'Erreur lors de la mise à jour' });
  }
});

export default router;