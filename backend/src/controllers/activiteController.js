//src/controllers/activiteController.js - Contrôleur complet pour les Activités
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// ==================== ACTIVITÉS POUR USER (COMMUNES) ====================

// Créer une activité (USER seulement)
export const createActivite = async (req, res) => {
  const {
    nomActivite,
    sourceVerification,
    indicateurResultats,
    resultatsAttendus,
    actionId,
    annee,
  } = req.body;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent créer des activités
    if (role !== "USER") {
      return res.status(403).json({
        message: "Seules les communes peuvent créer des activités.",
      });
    }

    // Vérifier que l'action appartient bien à la commune de l'utilisateur
    const action = await prisma.action.findUnique({
      where: { id: actionId },
      include: {
        programme: {
          include: {
            commune: true,
          },
        },
      },
    });

    if (!action) {
      return res.status(404).json({ message: "Action non trouvée." });
    }

    if (action.programme.communeId !== communeId) {
      return res.status(403).json({
        message:
          "Vous ne pouvez créer des activités que pour vos propres actions.",
      });
    }

    // Vérifier que le programme est approuvé
    {/*if (action.programme.statut !== "APPROUVE") {
      return res.status(400).json({
        message:
          "Vous ne pouvez créer des activités que pour des actions de programmes approuvés.",
      });
    }*/}

    const activite = await prisma.activite.create({
      data: {
        nomActivite,
        sourceVerification,
        indicateurResultats,
        resultatsAttendus,
        actionId,
        annee: parseInt(annee),
      },
      include: {
        action: {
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
        },
      },
    });

    res.status(201).json(activite);
  } catch (error) {
    console.error("Erreur création activité:", error);
    res.status(400).json({ message: error.message });
  }
};

// Lister toutes les activités avec filtrage selon le rôle
export const getAllActivites = async (req, res) => {
  try {
    const { role, communeId } = req.user;
    const { actionId, nomActivite, annee } = req.query;

    let where = {};

    // Filtrage par commune pour USER
    if (role === "USER" && communeId) {
      where = {
        action: {
          programme: {
            communeId: communeId,
          },
        },
      };
    }

    // Filtres optionnels
    if (actionId) where.actionId = actionId;
    if (nomActivite) where.nomActivite = { contains: nomActivite };
    if (annee) where.annee = parseInt(annee);

    const activites = await prisma.activite.findMany({
      where,
      include: {
        action: {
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
        },
        depenses: {
          include: {
            compte: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(activites);
  } catch (error) {
    console.error("Erreur récupération activités:", error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une activité par ID avec vérification des permissions
export const getActiviteById = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    const activite = await prisma.activite.findUnique({
      where: { id },
      include: {
        action: {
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
        },
        depenses: {
          include: {
            compte: true,
          },
        },
      },
    });

    if (!activite) {
      return res.status(404).json({ message: "Activité non trouvée." });
    }

    // Vérification des permissions pour USER
    if (role === "USER" && activite.action.programme.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette activité.",
      });
    }

    res.json(activite);
  } catch (error) {
    console.error("Erreur récupération activité:", error);
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour une activité (USER seulement)
export const updateActivite = async (req, res) => {
  const { id } = req.params;
  const {
    nomActivite,
    sourceVerification,
    indicateurResultats,
    resultatsAttendus,
    actionId,
    annee,
  } = req.body;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent modifier des activités
    if (role !== "USER") {
      return res.status(403).json({
        message: "Seules les communes peuvent modifier des activités.",
      });
    }

    // Récupérer l'activité existante
    const existingActivite = await prisma.activite.findUnique({
      where: { id },
      include: {
        action: {
          include: {
            programme: true,
          },
        },
      },
    });

    if (!existingActivite) {
      return res.status(404).json({ message: "Activité non trouvée." });
    }

    // Vérification des permissions
    if (existingActivite.action.programme.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette activité.",
      });
    }

    // Si actionId est fourni, vérifier qu'elle appartient à la commune
    if (actionId && actionId !== existingActivite.actionId) {
      const action = await prisma.action.findUnique({
        where: { id: actionId },
        include: { programme: true },
      });

      if (!action || action.programme.communeId !== communeId) {
        return res.status(403).json({
          message: "Action non autorisée pour votre commune.",
        });
      }

      {/*if (action.programme.statut !== "APPROUVE") {
        return res.status(400).json({
          message: "L'action doit appartenir à un programme approuvé.",
        });
      }*/}
    }

    const activite = await prisma.activite.update({
      where: { id },
      data: {
        nomActivite,
        sourceVerification,
        indicateurResultats,
        resultatsAttendus,
        annee: annee ? parseInt(annee) : undefined,
        ...(actionId && { actionId }),
      },
      include: {
        action: {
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
        },
      },
    });

    res.json(activite);
  } catch (error) {
    console.error("Erreur mise à jour activité:", error);
    res.status(400).json({ message: error.message });
  }
};

// Supprimer une activité (USER seulement)
export const deleteActivite = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent supprimer des activités
    if (role !== "USER") {
      return res.status(403).json({
        message: "Seules les communes peuvent supprimer des activités.",
      });
    }

    const activite = await prisma.activite.findUnique({
      where: { id },
      include: {
        action: {
          include: {
            programme: true,
          },
        },
        depenses: true,
      },
    });

    if (!activite) {
      return res.status(404).json({ message: "Activité non trouvée." });
    }

    // Vérification des permissions
    if (activite.action.programme.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette activité.",
      });
    }

    // Vérifier qu'il n'y a pas de dépense liée
    if (activite.depenses && activite.depenses.length > 0) {
      // ✅ CORRECT
      return res.status(400).json({
        message:
          "Impossible de supprimer une activité qui a une dépense associée.",
      });
    }

    await prisma.activite.delete({ where: { id } });

    res.json({ message: "Activité supprimée avec succès." });
  } catch (error) {
    console.error("Erreur suppression activité:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== ACTIVITÉS POUR ADMIN (LECTURE SEULE) ====================

// Obtenir toutes les activités pour supervision ADMIN
export const getActivitesForAdmin = async (req, res) => {
  try {
    const { communeId, districtId, actionId, annee } = req.query;

    let where = {};

    // Filtres optionnels pour l'admin
    if (communeId) {
      where.action = {
        programme: { communeId },
      };
    }

    if (districtId) {
      where.action = {
        ...where.action,
        programme: {
          ...where.action?.programme,
          commune: { districtId },
        },
      };
    }

    if (actionId) {
      where.actionId = actionId;
    }

    if (annee) {
      where.annee = parseInt(annee);
    }

    const activites = await prisma.activite.findMany({
      where,
      include: {
        action: {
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
        },
        depenses: {
          include: {
            compte: true,
          },
        },
      },
      orderBy: [
        { action: { programme: { commune: { nomCommune: "asc" } } } },
        { action: { nomAction: "asc" } },
        { createdAt: "desc" },
      ],
    });

    // Ajouter des statistiques
    const stats = {
      total: activites.length,
      parCommune: {},
      parAction: {},
      parAnnee: {},
    };

    activites.forEach((activite) => {
      const communeName = activite.action.programme.commune.nomCommune;
      const actionName = activite.action.nomAction;
      const annee = activite.annee.toString();

      stats.parCommune[communeName] = (stats.parCommune[communeName] || 0) + 1;
      stats.parAction[actionName] = (stats.parAction[actionName] || 0) + 1;
      stats.parAnnee[annee] = (stats.parAnnee[annee] || 0) + 1;
    });

    res.json({
      activites,
      statistiques: stats,
    });
  } catch (error) {
    console.error("Erreur récupération activités admin:", error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les statistiques des activités (ADMIN)
export const getActivitesStats = async (req, res) => {
  try {
    const stats = await prisma.activite.aggregate({
      _count: true,
    });

    const activitesByCommune = await prisma.activite.groupBy({
      by: ["actionId"],
      _count: {
        id: true,
      },
    });

    const activitesByYear = await prisma.activite.groupBy({
      by: ["annee"],
      _count: {
        id: true,
      },
      orderBy: {
        annee: "desc",
      },
    });

    res.json({
      totalActivites: stats._count,
      activitesParCommune: activitesByCommune,
      activitesParAnnee: activitesByYear,
    });
  } catch (error) {
    console.error("Erreur statistiques activités:", error);
    res.status(500).json({ message: error.message });
  }
};