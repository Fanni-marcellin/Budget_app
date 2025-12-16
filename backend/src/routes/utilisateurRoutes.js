// routes/utilisateurRoutes.js - Routes complètes pour la gestion des utilisateurs
import express from 'express';
import {
  getAllUtilisateurs,
  getUtilisateursEnAttente,
  getUtilisateurById,
  updateUtilisateur,
  deleteUtilisateur,
  approverUtilisateur,
  rejeterUtilisateur,
  reactiverUtilisateur,
  verifyActivationCode,
  resendActivationCode,
  bloquerUtilisateur,
  debloquerUtilisateur
} from '../controllers/utilisateurController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// Nouvelles routes pour activation
router.post('/verify-activation', verifyActivationCode);
router.post('/resend-activation', resendActivationCode);

// Middleware d'authentification pour toutes les routes
router.use(authMiddleware);

// Routes ADMIN seulement
router.get('/', roleMiddleware(['ADMIN']), getAllUtilisateurs);
router.get('/en-attente', roleMiddleware(['ADMIN']), getUtilisateursEnAttente);
router.post('/:id/approve', roleMiddleware(['ADMIN']), approverUtilisateur);
router.post('/:id/reject', roleMiddleware(['ADMIN']), rejeterUtilisateur);
router.post('/:id/reactivate', roleMiddleware(['ADMIN']), reactiverUtilisateur);
router.delete('/:id', roleMiddleware(['ADMIN']), deleteUtilisateur);

// Routes pour tous les utilisateurs authentifiés (avec contrôle d'accès dans le contrôleur)
router.get('/:id', getUtilisateurById);
router.put('/:id', updateUtilisateur);



// Nouvelles routes admin
router.post('/:id/block', roleMiddleware(['ADMIN']), bloquerUtilisateur);
router.post('/:id/unblock', roleMiddleware(['ADMIN']), debloquerUtilisateur);

export default router;