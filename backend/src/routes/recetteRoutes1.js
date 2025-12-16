import express from 'express';
import {
  createRecette,
  getAllRecettes,
  getRecetteById,
  updateRecette,
  deleteRecette
} from '../controllers/recetteController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, createRecette);
router.get('/', authMiddleware, getAllRecettes);
router.get('/:id', authMiddleware, getRecetteById);
router.put('/:id', authMiddleware, updateRecette);
router.delete('/:id', authMiddleware, deleteRecette);

export default router;