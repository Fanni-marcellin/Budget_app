import express from 'express';
import {
  createAction,
  getAllActions,
  getActionById,
  updateAction,
  deleteAction
} from '../controllers/actionController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, createAction);
router.get('/', authMiddleware, getAllActions);
router.get('/:id', authMiddleware, getActionById);
router.put('/:id', authMiddleware, updateAction);
router.delete('/:id', authMiddleware, deleteAction);

export default router;