// backend/src/routes/rapportRoutes.js
import express from 'express';
import {
  getRapports,
  getRapportsForAdmin,
  exportRapportToExcel,
  getAvailableYears
} from '../controllers/rapportController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// ==================== ROUTES COMMUNES (ADMIN + USER) ====================

// Obtenir tous les rapports (filtrés selon le rôle)
router.get('/', authMiddleware, getRapports);

// Obtenir les années disponibles
router.get('/years', authMiddleware, getAvailableYears);

// Exporter vers Excel
router.get('/export', authMiddleware, exportRapportToExcel);

// ==================== ROUTES ADMIN SEULEMENT ====================
// Supervision complète des rapports (ADMIN seulement)
router.get('/admin/supervision', authMiddleware, roleMiddleware(['ADMIN']), getRapportsForAdmin);

export default router;