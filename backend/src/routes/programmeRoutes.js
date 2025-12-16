// routes/programmeRoutes.js
import express from 'express';
import {
  createProgramme,
  getAllProgrammes,
  getProgrammeById,
  updateProgramme,
  deleteProgramme,
  approverProgramme,
  rejeterProgramme,
  getProgrammesEnAttente,
} from '../controllers/programmeController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, createProgramme);
router.get('/', authMiddleware, getAllProgrammes);
router.get('/:id', authMiddleware, getProgrammeById);
router.put('/:id', authMiddleware, updateProgramme);
router.delete('/:id', authMiddleware, roleMiddleware(['ADMIN', 'USER']), deleteProgramme);
router.put('/:id/approve', authMiddleware, roleMiddleware(['ADMIN']), approverProgramme);
router.put('/:id/reject', authMiddleware, roleMiddleware(['ADMIN']), rejeterProgramme);
router.get('/en-attente/list', authMiddleware, roleMiddleware(['ADMIN']), getProgrammesEnAttente);

export default router;