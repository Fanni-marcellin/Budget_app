//src/routes/compteRoutes.js - Routes complètes pour les Comptes
import express from 'express';
import {
  createCompte,
  getAllComptes,
  getCompteById,
  updateCompte,
  deleteCompte,
  getComptesForAdmin,
  getComptesStats
} from '../controllers/compteController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// =================== ROUTES COMMUNES (ADMIN + USER) ====================
// Obtenir tous les comptes (filtrés selon le rôle)
router.get('/', authMiddleware, getAllComptes);

// Obtenir un compte par ID (avec vérification des permissions)
router.get('/:id', authMiddleware, getCompteById);

// ==================== ROUTES USER SEULEMENT ====================
// Créer un compte (USER seulement)
router.post('/', authMiddleware, roleMiddleware(['USER']), createCompte);

// Mettre à jour un compte (USER seulement)
router.put('/:id', authMiddleware, roleMiddleware(['USER']), updateCompte);

// Supprimer un compte (USER seulement)
router.delete('/:id', authMiddleware, roleMiddleware(['USER']), deleteCompte);

// ==================== ROUTES ADMIN SEULEMENT ====================
// Supervision complète des comptes (ADMIN seulement)
router.get('/admin/supervision', authMiddleware, roleMiddleware(['ADMIN']), getComptesForAdmin);

// Statistiques des comptes (ADMIN seulement)
router.get('/admin/stats', authMiddleware, roleMiddleware(['ADMIN']), getComptesStats);

export default router;