import express from 'express';
import {
  createCompte,
  getAllComptes,
  getCompteById,
  updateCompte,
  deleteCompte,
  getAllComptesAvecTotaux,
  createDepense,
  createRecette
} from '../controllers/compteController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, createCompte);
router.get('/', authMiddleware, getAllComptes);
router.get('/:id', authMiddleware, getCompteById);
router.put('/:id', authMiddleware, updateCompte);
router.delete('/:id', authMiddleware, deleteCompte);
router.get('/avec-totaux', authMiddleware, getAllComptesAvecTotaux); 
// Routes pour recettes ET dépenses
router.post('/recette', authMiddleware, createRecette);
router.post('/depense', authMiddleware, createDepense);  // MANQUAIT

export default router;