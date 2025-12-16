// routes/adminRoutes.js - Nouvelles routes pour l'admin
import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = express.Router();

// Middleware pour toutes les routes admin
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN']));

// Route pour les statistiques du dashboard admin
router.get('/stats', async (req, res) => {
  try {
    const { annee } = req.query;
    const currentYear = annee ? parseInt(annee) : new Date().getFullYear();

    // Simuler des statistiques pour le moment
    const stats = {
      totalCommunes: 45,
      totalUtilisateurs: 23,
      programmesEnAttente: 8,
      programmesApprouves: 15,
      programmesRejetes: 2,
      totalProgrammes: 25,
      totalActions: 78,
      totalActivites: 156,
      totalRecettes: 2500000000, // 2.5 milliards Ar
      totalDepenses: 1800000000, // 1.8 milliards Ar
      programmesParType: [
        { type: 'ADMINISTRATION_COORDINATION', count: 8, pourcentage: 32 },
        { type: 'DEVELOPPEMENT_ECONOMIE_SOCIAL', count: 12, pourcentage: 48 },
        { type: 'SANTE', count: 5, pourcentage: 20 }
      ],
      evolutionMensuelle: [
        { mois: 'Jan', programmes: 2, recettes: 180000000, depenses: 120000000 },
        { mois: 'Fév', programmes: 1, recettes: 220000000, depenses: 160000000 },
        { mois: 'Mar', programmes: 3, recettes: 195000000, depenses: 140000000 },
        { mois: 'Avr', programmes: 4, recettes: 230000000, depenses: 180000000 },
        { mois: 'Mai', programmes: 2, recettes: 210000000, depenses: 150000000 },
        { mois: 'Jun', programmes: 5, recettes: 250000000, depenses: 200000000 },
        { mois: 'Jul', programmes: 3, recettes: 240000000, depenses: 190000000 },
        { mois: 'Aoû', programmes: 2, recettes: 200000000, depenses: 160000000 },
        { mois: 'Sep', programmes: 3, recettes: 280000000, depenses: 220000000 }
      ],
      topCommunes: [
        { nom: 'Antananarivo', programmes: 8, budget: 450000000 },
        { nom: 'Antsirabe', programmes: 6, budget: 320000000 },
        { nom: 'Fianarantsoa', programmes: 4, budget: 280000000 },
        { nom: 'Toamasina', programmes: 3, budget: 250000000 },
        { nom: 'Mahajanga', programmes: 4, budget: 200000000 }
      ],
      utilisateursRecents: [
        { nom: 'Marie Rasoanirina', commune: 'Ambatondrazaka', statut: 'EN_ATTENTE', date: '2024-12-19' },
        { nom: 'Jean Rakoto', commune: 'Manakara', statut: 'ACTIF', date: '2024-12-18' },
        { nom: 'Hery Randria', commune: 'Toliary', statut: 'EN_ATTENTE', date: '2024-12-17' }
      ]
    };

    res.json(stats);
  } catch (error) {
    console.error('Erreur récupération statistiques admin:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des statistiques' });
  }
});

export default router;