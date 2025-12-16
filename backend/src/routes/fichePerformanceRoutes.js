import express from 'express';
import {
  //createFichePerformance,
  getAllFichesPerformance,
  getFichePerformanceById,
  updateFichePerformance,
  deleteFichePerformance
} from '../controllers/fichePerformanceController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

//router.post('/', authMiddleware, createFichePerformance);
router.get('/', authMiddleware, getAllFichesPerformance);
router.get('/:id', authMiddleware, getFichePerformanceById);
router.put('/:id', authMiddleware, updateFichePerformance);
router.delete('/:id', authMiddleware, roleMiddleware(['ADMIN', 'USER']), deleteFichePerformance);

export default router;