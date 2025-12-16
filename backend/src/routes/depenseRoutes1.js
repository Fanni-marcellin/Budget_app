import express from 'express';
import {
  createDepense,
  getAllDepenses,
  getDepenseById,
  updateDepense,
  deleteDepense
} from '../controllers/depenseController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, createDepense);
router.get('/', authMiddleware, getAllDepenses);
router.get('/:id', authMiddleware, getDepenseById);
router.put('/:id', authMiddleware, updateDepense);
router.delete('/:id', authMiddleware, deleteDepense);

export default router;