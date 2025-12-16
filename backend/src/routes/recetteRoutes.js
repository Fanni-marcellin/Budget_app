//src/routes/recetteRoutes.js - Routes complètes pour les Recettes
import express from 'express';
import {
  createRecette,
  getAllRecettes,
  getRecetteById,
  updateRecette,
  deleteRecette,
  getRecettesForAdmin,
  getRecettesStats
} from '../controllers/recetteController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();


// =================== ROUTES COMMUNES (ADMIN + USER) ====================
// Obtenir toutes les dépenses (filtrées selon le rôle)
router.get('/', authMiddleware, getAllRecettes);

// Obtenir une dépense par ID (avec vérification des permissions)
router.get('/:id', authMiddleware, getRecetteById);

// ==================== ROUTES USER SEULEMENT ====================
// Créer une dépense (USER seulement)
router.post('/', authMiddleware, roleMiddleware(['USER']), createRecette);

// Mettre à jour une dépense (USER seulement)
router.put('/:id', authMiddleware, roleMiddleware(['USER']), updateRecette);

// Supprimer une dépense (USER seulement)
router.delete('/:id', authMiddleware, roleMiddleware(['USER']), deleteRecette);

// ==================== ROUTES ADMIN SEULEMENT ====================
// Supervision complète des dépenses (ADMIN seulement)
router.get('/admin/supervision', authMiddleware, roleMiddleware(['ADMIN']), getRecettesForAdmin);

// Statistiques des dépenses (ADMIN seulement)
router.get('/admin/stats', authMiddleware, roleMiddleware(['ADMIN']), getRecettesStats);

export default router;