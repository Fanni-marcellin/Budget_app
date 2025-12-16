import express from 'express';
import { 
  register, 
  registerAdmin, 
  registerUser, 
  login, 
  verifyToken, 
  requestPasswordReset, 
  resetPassword 
} from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { validateRegister, handleValidationErrors } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Routes d'inscription
router.post('/register', validateRegister, handleValidationErrors, register);
router.post('/register/admin', validateRegister, handleValidationErrors, registerAdmin);
router.post('/register/user', validateRegister, handleValidationErrors, registerUser);

// Routes de connexion
router.post('/login', login);

// Route de vérification du token
router.get('/verify', authMiddleware, verifyToken);

// Routes de réinitialisation du mot de passe
router.post('/reset-password/request', requestPasswordReset);
router.post('/reset-password/confirm', resetPassword);

export default router;