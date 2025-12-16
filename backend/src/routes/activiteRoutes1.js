import express from 'express';
import {
  createActivite,
  getAllActivites,
  getActiviteById,
  updateActivite,
  deleteActivite
} from '../controllers/activiteController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, createActivite);
router.get('/', authMiddleware, getAllActivites);
router.get('/:id', authMiddleware, getActiviteById);
router.put('/:id', authMiddleware, updateActivite);
router.delete('/:id', authMiddleware, deleteActivite);

export default router;