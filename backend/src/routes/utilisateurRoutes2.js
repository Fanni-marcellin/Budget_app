import express from 'express';
import {
  getAllUtilisateurs,
  getUtilisateursEnAttente,
  getUtilisateurById,
  updateUtilisateur,
  deleteUtilisateur,
  approverUtilisateur,
  rejeterUtilisateur,
  reactiverUtilisateur
} from '../controllers/utilisateurController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// Routes ADMIN uniquement
router.get('/', authMiddleware, roleMiddleware(['ADMIN']), getAllUtilisateurs);
router.get('/en-attente', authMiddleware, roleMiddleware(['ADMIN']), getUtilisateursEnAttente);
router.delete('/:id', authMiddleware, roleMiddleware(['ADMIN']), deleteUtilisateur);
router.put('/:id/approve', authMiddleware, roleMiddleware(['ADMIN']), approverUtilisateur);
router.put('/:id/reject', authMiddleware, roleMiddleware(['ADMIN']), rejeterUtilisateur);
router.put('/:id/reactivate', authMiddleware, roleMiddleware(['ADMIN']), reactiverUtilisateur);

// Routes pour tous les utilisateurs authentifiés
router.get('/:id', authMiddleware, getUtilisateurById);
router.put('/:id', authMiddleware, updateUtilisateur);

export default router;