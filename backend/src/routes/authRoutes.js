import express from 'express';
import { 
  register, 
  registerAdmin, 
  registerUser, 
  login, 
  verifyToken, 
  requestPasswordReset, 
  resetPassword,
  getDistricts,
  changePassword, // NOUVEAU
  requestPasswordResetCode,
  verifyResetCode,
  resetPasswordWithCode
} from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { validateRegister, handleValidationErrors } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Routes d'inscription - MODIFICATION POUR CORRESPONDRE AU FRONTEND
router.post('/register', validateRegister, handleValidationErrors, register);
router.post('/register-admin', validateRegister, handleValidationErrors, registerAdmin); // CHANGÉ
router.post('/register/admin', validateRegister, handleValidationErrors, registerAdmin); // GARDÉ POUR COMPATIBILITÉ
router.post('/register-user', validateRegister, handleValidationErrors, registerUser); // AJOUTÉ
router.post('/register/user', validateRegister, handleValidationErrors, registerUser); // GARDÉ POUR COMPATIBILITÉ

// Route pour récupérer les districts (pour le frontend)
router.get('/districts', getDistricts);

// Routes de connexion
router.post('/login', login);

// Route de vérification du token
router.get('/verify', authMiddleware, verifyToken);

router.post('/reset-password/request-code', requestPasswordResetCode);
router.post('/reset-password/verify-code', verifyResetCode);
router.post('/reset-password/reset-with-code', resetPasswordWithCode);

// NOUVELLE ROUTE : Changement de mot de passe
router.put('/change-password', authMiddleware, changePassword);

export default router;