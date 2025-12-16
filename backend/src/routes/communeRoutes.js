import express from "express";
import {
  createCommune,
  getAllCommunes,
  getCommuneById,
  updateCommune,
  deleteCommune,
  getAvailableCommunesByDistrict, // ← AJOUTEZ cet import
} from "../controllers/communeController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// ⚠️ ROUTE PUBLIQUE (sans authMiddleware) - DOIT ÊTRE EN PREMIER
router.get('/available/district/:districtId', getAvailableCommunesByDistrict);

router.post("/", authMiddleware, roleMiddleware(["ADMIN"]), createCommune);
router.get("/", authMiddleware, getAllCommunes);
router.get("/:id", authMiddleware, getCommuneById);
router.put("/:id", authMiddleware, roleMiddleware(["ADMIN"]), updateCommune);
router.delete("/:id", authMiddleware, roleMiddleware(["ADMIN"]), deleteCommune);

export default router;
