import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Lister toutes les fiches de performance
export const getAllFichesPerformance = async (req, res) => {
  try {
    const { role, communeId } = req.user;
    const { typeProgramme, annee, communeId: filterCommuneId } = req.query;

    let where = {};

    // Filtrage par commune pour les utilisateurs USER
    if (role === "USER" && communeId) {
      where.programme = {
        communeId: communeId,
      };
    }

    // Filtres optionnels pour ADMIN
    if (role === "ADMIN" && filterCommuneId) {
      where.programme = {
        ...where.programme,
        communeId: filterCommuneId,
      };
    }

    if (typeProgramme) {
      where.programme = {
        ...where.programme,
        typeProgramme: typeProgramme,
      };
    }

    if (annee) {
      where.programme = {
        ...where.programme,
        annee: parseInt(annee),
      };
    }

    // ✅ AJOUT : Récupérer les fiches de TOUS les programmes (peu importe le statut)
    const fiches = await prisma.fichePerformance.findMany({
      where,
      include: {
        programme: {
          include: {
            commune: {
              include: {
                district: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(fiches);
  } catch (error) {
    console.error("Erreur récupération fiches performance:", error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une fiche par ID
export const getFichePerformanceById = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    const fiche = await prisma.fichePerformance.findUnique({
      where: { id },
      include: {
        programme: {
          include: {
            commune: {
              include: {
                district: true,
              },
            },
          },
        },
      },
    });

    if (!fiche) {
      return res
        .status(404)
        .json({ message: "Fiche de performance non trouvée." });
    }

    // Vérification des permissions pour USER
    if (role === "USER" && fiche.programme.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette fiche.",
      });
    }

    res.json(fiche);
  } catch (error) {
    console.error("Erreur récupération fiche:", error);
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour une fiche de performance
export const updateFichePerformance = async (req, res) => {
  const { id } = req.params;
  const { unite, cible, realisation } = req.body;
  const { role, communeId } = req.user;

  try {
    const existingFiche = await prisma.fichePerformance.findUnique({
      where: { id },
      include: { programme: true },
    });

    if (!existingFiche) {
      return res.status(404).json({ message: "Fiche non trouvée." });
    }

    // Vérification des permissions pour USER
    if (role === "USER" && existingFiche.programme.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette fiche.",
      });
    }

    // ✅ VÉRIFIER que l'unité est fournie
    if (!unite || (unite !== "NOMBRE" && unite !== "POURCENTAGE")) {
      return res.status(400).json({
        message: "Veuillez sélectionner une unité (NOMBRE ou POURCENTAGE)",
      });
    }

    // Calculer le nouvel écart
    const ecart = parseFloat(cible) - parseFloat(realisation);

    const fiche = await prisma.fichePerformance.update({
      where: { id },
      data: {
        unite,
        cible: parseFloat(cible),
        realisation: parseFloat(realisation),
        ecart,
      },
      include: {
        programme: {
          include: {
            commune: {
              include: {
                district: true,
              },
            },
          },
        },
      },
    });

    res.json(fiche);
  } catch (error) {
    console.error("Erreur mise à jour fiche:", error);
    res.status(400).json({ message: error.message });
  }
};

// Supprimer une fiche de performance
export const deleteFichePerformance = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    const fiche = await prisma.fichePerformance.findUnique({
      where: { id },
      include: { programme: true },
    });

    if (!fiche) {
      return res.status(404).json({ message: "Fiche non trouvée." });
    }

    // Vérification des permissions
    if (role === "USER" && fiche.programme.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette fiche.",
      });
    }

    await prisma.fichePerformance.delete({ where: { id } });
    res.json({ message: "Fiche de performance supprimée avec succès." });
  } catch (error) {
    console.error("Erreur suppression fiche:", error);
    res.status(500).json({ message: error.message });
  }
};
