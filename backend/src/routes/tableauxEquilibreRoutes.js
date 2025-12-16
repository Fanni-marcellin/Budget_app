//src/routes/tableauxEquilibreRoutes.js
import express from 'express';
import {
  getTableauxEquilibreForUser,
  getTableauxEquilibreForAdmin,
  exportTableauxEquilibreToExcel,  // ✅ AJOUTER CETTE LIGNE
  //mprimerTableauxEquilibre  // ✅ AJOUTER
} from '../controllers/tableauxEquilibreController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// Route USER
router.get('/', authMiddleware, roleMiddleware(['USER']), getTableauxEquilibreForUser);

// Route ADMIN
router.get('/admin/supervision', authMiddleware, roleMiddleware(['ADMIN']), getTableauxEquilibreForAdmin);

// Exporter vers Excel (USER et ADMIN)
router.get('/export', authMiddleware, exportTableauxEquilibreToExcel);
// Imprimer en PDF (USER et ADMIN)
//router.get('/imprimer', authMiddleware, imprimerTableauxEquilibre);

export default router;