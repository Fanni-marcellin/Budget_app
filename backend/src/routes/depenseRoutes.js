//src/routes/depenseRoutes.js - Routes complètes pour les Dépenses
import express from 'express';
import {
  createDepense,
  getAllDepenses,
  getDepenseById,
  updateDepense,
  deleteDepense,
  getDepensesForAdmin,
  getDepensesStats
} from '../controllers/depenseController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// =================== ROUTES COMMUNES (ADMIN + USER) ====================
// Obtenir toutes les dépenses (filtrées selon le rôle)
router.get('/', authMiddleware, getAllDepenses);

// Obtenir une dépense par ID (avec vérification des permissions)
router.get('/:id', authMiddleware, getDepenseById);

// ==================== ROUTES USER SEULEMENT ====================
// Créer une dépense (USER seulement)
router.post('/', authMiddleware, roleMiddleware(['USER']), createDepense);

// Mettre à jour une dépense (USER seulement)
router.put('/:id', authMiddleware, roleMiddleware(['USER']), updateDepense);

// Supprimer une dépense (USER seulement)
router.delete('/:id', authMiddleware, roleMiddleware(['USER']), deleteDepense);

// ==================== ROUTES ADMIN SEULEMENT ====================
// Supervision complète des dépenses (ADMIN seulement)
router.get('/admin/supervision', authMiddleware, roleMiddleware(['ADMIN']), getDepensesForAdmin);

// Statistiques des dépenses (ADMIN seulement)
router.get('/admin/stats', authMiddleware, roleMiddleware(['ADMIN']), getDepensesStats);

export default router;