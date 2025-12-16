// routes/districtRoutes.js - VERSION CORRIGÉE
import express from 'express';
import {
  createDistrict,
  getAllDistricts,
  getDistrictsProtected,
  getDistrictById,
  updateDistrict,
  deleteDistrict
} from '../controllers/districtController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// Route PUBLIQUE pour l'inscription (sans auth)
router.get('/public', getAllDistricts);

// Routes PROTÉGÉES pour l'admin
router.post('/', authMiddleware, roleMiddleware(['ADMIN']), createDistrict);
router.get('/', authMiddleware, getDistrictsProtected);
router.get('/:id', authMiddleware, getDistrictById);
router.put('/:id', authMiddleware, roleMiddleware(['ADMIN']), updateDistrict);
router.delete('/:id', authMiddleware, roleMiddleware(['ADMIN']), deleteDistrict);

export default router;