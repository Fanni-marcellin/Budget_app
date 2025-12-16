//src/routes/activiteRoutes.js - Routes complètes pour les Activités
import express from 'express';
import {
  createActivite,
  getAllActivites,
  getActiviteById,
  updateActivite,
  deleteActivite,
  getActivitesForAdmin,
  getActivitesStats
} from '../controllers/activiteController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// =================== ROUTES COMMUNES (ADMIN + USER) ====================

// Obtenir toutes les activités (filtrées selon le rôle)
router.get('/', authMiddleware, getAllActivites);

// Obtenir une activité par ID (avec vérification des permissions)
router.get('/:id', authMiddleware, getActiviteById);

// ==================== ROUTES USER SEULEMENT ====================

// Créer une activité (USER seulement)
router.post('/', authMiddleware, roleMiddleware(['USER']), createActivite);

// Mettre à jour une activité (USER seulement)
router.put('/:id', authMiddleware, roleMiddleware(['USER']), updateActivite);

// Supprimer une activité (USER seulement)
router.delete('/:id', authMiddleware, roleMiddleware(['USER']), deleteActivite);

// ==================== ROUTES ADMIN SEULEMENT ====================

// Supervision complète des activités (ADMIN seulement)
router.get('/admin/supervision', authMiddleware, roleMiddleware(['ADMIN']), getActivitesForAdmin);

// Statistiques des activités (ADMIN seulement)
router.get('/admin/stats', authMiddleware, roleMiddleware(['ADMIN']), getActivitesStats);

export default router;