//src/routes/actionRoutes.js - Version Complète
import express from 'express';
import {
  createAction,
  getAllActions,
  getActionById,
  updateAction,
  deleteAction,
  getActionsForAdmin,
  getActionsStats
} from '../controllers/actionController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// ==================== ROUTES COMMUNES (ADMIN + USER) ====================

// Obtenir toutes les actions (filtrées selon le rôle)
router.get('/', authMiddleware, getAllActions);

// Obtenir une action par ID (avec vérification des permissions)
router.get('/:id', authMiddleware, getActionById);

// ==================== ROUTES USER SEULEMENT ====================

// Créer une action (USER seulement)
router.post('/', authMiddleware, roleMiddleware(['USER']), createAction);

// Mettre à jour une action (USER seulement)
router.put('/:id', authMiddleware, roleMiddleware(['USER']), updateAction);

// Supprimer une action (USER seulement)
router.delete('/:id', authMiddleware, roleMiddleware(['USER']), deleteAction);

// ==================== ROUTES ADMIN SEULEMENT ====================

// Supervision complète des actions (ADMIN seulement)
router.get('/admin/supervision', authMiddleware, roleMiddleware(['ADMIN']), getActionsForAdmin);

// Statistiques des actions (ADMIN seulement)
router.get('/admin/stats', authMiddleware, roleMiddleware(['ADMIN']), getActionsStats);

export default router;