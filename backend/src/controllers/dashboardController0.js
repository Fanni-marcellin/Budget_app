import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Dashboard ADMIN avec filtre commune optionnel
export const getAdminDashboard = async (req, res) => {
  try {
    const { communeId, annee } = req.query;
    const currentYear = annee ? parseInt(annee) : new Date().getFullYear();

    // ==================== STATISTIQUES ADMIN GLOBALES ====================
    const [totalDistricts, totalCommunes, totalUsers] = await Promise.all([
      prisma.district.count(),
      prisma.commune.count(),
      prisma.utilisateur.count({ where: { role: "USER", statut: "ACTIF" } }),
    ]);

    // Après les statistiques globales, ajoutez:
    const totalProgrammesAnnee = await prisma.programme.count({
      where: { annee: currentYear },
    });

    // Programmes par STATUT et TYPE
    const programmesApprouves = await prisma.programme.groupBy({
      by: ["typeProgramme"],
      where: {
        statut: "APPROUVE",
        annee: currentYear,
      },
      _count: { id: true },
    });

    const programmesRejetes = await prisma.programme.groupBy({
      by: ["typeProgramme"],
      where: {
        statut: "REJETE",
        annee: currentYear,
      },
      _count: { id: true },
    });

    const programmesEnAttente = await prisma.programme.groupBy({
      by: ["typeProgramme"],
      where: {
        statut: "EN_ATTENTE",
        annee: currentYear,
      },
      _count: { id: true },
    });

    // ==================== SI COMMUNE SÉLECTIONNÉE ====================
    let communeData = null;

    if (communeId) {
      const commune = await prisma.commune.findUnique({
        where: { id: communeId },
        include: { district: true },
      });

      if (!commune) {
        return res.status(404).json({ message: "Commune non trouvée" });
      }

      // Statistiques de la commune
      const [totalProgrammes, totalActions, totalActivites, totalComptes] =
        await Promise.all([
          prisma.programme.count({
            where: { communeId, annee: currentYear },
          }),
          prisma.action.count({
            where: {
              programme: { communeId, annee: currentYear },
            },
          }),
          prisma.activite.count({
            where: {
              annee: currentYear,
              action: { programme: { communeId } },
            },
          }),
          prisma.compte.count({ where: { communeId } }),
        ]);

      // Actions par type de programme
      const actionsParType = await Promise.all([
        prisma.action.count({
          where: {
            programme: {
              communeId,
              annee: currentYear,
              typeProgramme: "ADMINISTRATION_COORDINATION",
            },
          },
        }),
        prisma.action.count({
          where: {
            programme: {
              communeId,
              annee: currentYear,
              typeProgramme: "DEVELOPPEMENT_ECONOMIE_SOCIAL",
            },
          },
        }),
        prisma.action.count({
          where: {
            programme: {
              communeId,
              annee: currentYear,
              typeProgramme: "SANTE",
            },
          },
        }),
      ]);

      // Activités par type de programme
      const activitesParType = await Promise.all([
        prisma.activite.count({
          where: {
            annee: currentYear,
            action: {
              programme: {
                communeId,
                typeProgramme: "ADMINISTRATION_COORDINATION",
              },
            },
          },
        }),
        prisma.activite.count({
          where: {
            annee: currentYear,
            action: {
              programme: {
                communeId,
                typeProgramme: "DEVELOPPEMENT_ECONOMIE_SOCIAL",
              },
            },
          },
        }),
        prisma.activite.count({
          where: {
            annee: currentYear,
            action: {
              programme: {
                communeId,
                typeProgramme: "SANTE",
              },
            },
          },
        }),
      ]);

      // ✅ RECETTES - CALCUL CORRECT
      const recettesFonctionnement = await prisma.recette.aggregate({
        where: {
          communeId,
          annee: currentYear,
          typeSection: "FONCTIONNEMENT",
        },
        _sum: { budget: true },
      });

      const recettesInvestissement = await prisma.recette.aggregate({
        where: {
          communeId,
          annee: currentYear,
          typeSection: "INVESTISSEMENT",
        },
        _sum: { budget: true },
      });

      const totalRecettes =
        (recettesFonctionnement._sum.budget || 0) +
        (recettesInvestissement._sum.budget || 0);

      // ✅ DÉPENSES - CALCUL CORRECT (tous types de programmes combinés)
      const depensesFonctionnement = await prisma.depense.aggregate({
        where: {
          communeId,
          annee: currentYear,
          typeSection: "FONCTIONNEMENT",
        },
        _sum: { budgetPrevisionnel: true },
      });

      const depensesInvestissement = await prisma.depense.aggregate({
        where: {
          communeId,
          annee: currentYear,
          typeSection: "INVESTISSEMENT",
        },
        _sum: { budgetPrevisionnel: true },
      });

      const totalDepenses =
        (depensesFonctionnement._sum.budgetPrevisionnel || 0) +
        (depensesInvestissement._sum.budgetPrevisionnel || 0);

      // Budgets par type de programme et section
      const budgetAdmin = await prisma.depense.groupBy({
        by: ["typeSection"],
        where: {
          communeId,
          annee: currentYear,
          activite: {
            action: {
              programme: {
                typeProgramme: "ADMINISTRATION_COORDINATION",
              },
            },
          },
        },
        _sum: { budgetPrevisionnel: true },
      });

      const budgetDev = await prisma.depense.groupBy({
        by: ["typeSection"],
        where: {
          communeId,
          annee: currentYear,
          activite: {
            action: {
              programme: {
                typeProgramme: "DEVELOPPEMENT_ECONOMIE_SOCIAL",
              },
            },
          },
        },
        _sum: { budgetPrevisionnel: true },
      });

      const budgetSante = await prisma.depense.groupBy({
        by: ["typeSection"],
        where: {
          communeId,
          annee: currentYear,
          activite: {
            action: {
              programme: {
                typeProgramme: "SANTE",
              },
            },
          },
        },
        _sum: { budgetPrevisionnel: true },
      });

      communeData = {
        commune,
        statistiques: {
          totalProgrammes,
          totalActions,
          totalActivites,
          totalComptes,
        },
        actionsParType: [
          { type: "ADMINISTRATION_COORDINATION", count: actionsParType[0] },
          { type: "DEVELOPPEMENT_ECONOMIE_SOCIAL", count: actionsParType[1] },
          { type: "SANTE", count: actionsParType[2] },
        ],
        activitesParType: [
          { type: "ADMINISTRATION_COORDINATION", count: activitesParType[0] },
          { type: "DEVELOPPEMENT_ECONOMIE_SOCIAL", count: activitesParType[1] },
          { type: "SANTE", count: activitesParType[2] },
        ],
        recettes: {
          fonctionnement: recettesFonctionnement._sum.budget || 0,
          investissement: recettesInvestissement._sum.budget || 0,
          total: totalRecettes,
        },
        depenses: {
          fonctionnement: depensesFonctionnement._sum.budgetPrevisionnel || 0,
          investissement: depensesInvestissement._sum.budgetPrevisionnel || 0,
          total: totalDepenses,
        },
        budgetsParType: {
          administrationCoordination: {
            fonctionnement:
              budgetAdmin.find((b) => b.typeSection === "FONCTIONNEMENT")?._sum
                .budgetPrevisionnel || 0,
            investissement:
              budgetAdmin.find((b) => b.typeSection === "INVESTISSEMENT")?._sum
                .budgetPrevisionnel || 0,
          },
          developpementEconomie: {
            fonctionnement:
              budgetDev.find((b) => b.typeSection === "FONCTIONNEMENT")?._sum
                .budgetPrevisionnel || 0,
            investissement:
              budgetDev.find((b) => b.typeSection === "INVESTISSEMENT")?._sum
                .budgetPrevisionnel || 0,
          },
          sante: {
            fonctionnement:
              budgetSante.find((b) => b.typeSection === "FONCTIONNEMENT")?._sum
                .budgetPrevisionnel || 0,
            investissement:
              budgetSante.find((b) => b.typeSection === "INVESTISSEMENT")?._sum
                .budgetPrevisionnel || 0,
          },
        },
        solde: {
          montant: totalRecettes - totalDepenses,
          pourcentage:
            totalRecettes > 0
              ? (
                  ((totalRecettes - totalDepenses) / totalRecettes) *
                  100
                ).toFixed(2)
              : 0,
          statut: totalRecettes >= totalDepenses ? "EXCEDENT" : "DEFICIT",
        },
      };
    }

    // ==================== RÉPONSE ====================
    res.json({
      admin: {
        statistiquesGlobales: {
          totalDistricts,
          totalCommunes,
          totalUsers,
          totalProgrammesAnnee, // ✅ AJOUT
        },
        programmesApprouves: programmesApprouves.map((p) => ({
          type: p.typeProgramme,
          count: p._count.id,
        })),
        programmesRejetes: programmesRejetes.map((p) => ({
          type: p.typeProgramme,
          count: p._count.id,
        })),
        programmesEnAttente: programmesEnAttente.map((p) => ({
          type: p.typeProgramme,
          count: p._count.id,
        })),
      },
      commune: communeData,
    });
  } catch (error) {
    console.error("Erreur dashboard admin:", error);
    res.status(500).json({ message: error.message });
  }
};

{/*/ Dashboard USER - CORRECTION CRITIQUE
export const getUserDashboard = async (req, res) => {
  try {
    const { communeId } = req.user;
    const { annee } = req.query;
    const currentYear = annee ? parseInt(annee) : new Date().getFullYear();

    // ✅ FORCER communeId dans req.query
    req.query = { ...req.query, communeId, annee: currentYear };

    // Appeler getAdminDashboard avec communeId forcé
    return getAdminDashboard(req, res);
  } catch (error) {
    console.error("Erreur dashboard user:", error);
    res.status(500).json({ message: error.message });
  }
};*/}

{/*export const getUserDashboard = async (req, res) => {
  try {
    // Vérifier que l'utilisateur a une commune
    if (!req.user || !req.user.communeId) {
      return res.status(400).json({
        message: "Utilisateur non associé à une commune",
        commune: null,
      });
    }

    const { communeId } = req.user;
    const { annee } = req.query;
    const currentYear = annee ? parseInt(annee) : new Date().getFullYear();

    console.log(
      "🔍 getUserDashboard - communeId:",
      communeId,
      "année:",
      currentYear
    );
    // Ajouter temporairement dans getUserDashboard
    console.log("req.user:", JSON.stringify(req.user, null, 2));

    // Vérifier que la commune existe
    const commune = await prisma.commune.findUnique({
      where: { id: communeId },
      include: { district: true },
    });

    if (!commune) {
      return res.status(404).json({
        message: "Commune non trouvée",
        commune: null,
      });
    }

    // Forcer communeId dans req.query
    req.query = { ...req.query, communeId, annee: currentYear.toString() };

    // Appeler getAdminDashboard qui retournera les données
    return getAdminDashboard(req, res);
  } catch (error) {
    console.error("❌ Erreur dashboard user:", error);
    res.status(500).json({
      message: error.message,
      error: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
};*/}


export const getUserDashboard = async (req, res) => {
  try {
    // Vérifier que l'utilisateur a une commune
    if (!req.user || !req.user.communeId) {
      return res.status(400).json({ 
        message: "Utilisateur non associé à une commune",
        commune: null 
      });
    }

    const { communeId } = req.user;
    const { annee } = req.query;
    const currentYear = annee ? parseInt(annee) : new Date().getFullYear();

    console.log('🔍 getUserDashboard - communeId:', communeId, 'année:', currentYear);

    // ==================== STATISTIQUES POUR LA COMMUNE DE L'UTILISATEUR ====================
    const commune = await prisma.commune.findUnique({
      where: { id: communeId },
      include: { district: true }
    });

    if (!commune) {
      return res.status(404).json({ message: "Commune non trouvée" });
    }

    // Statistiques de la commune
    const [totalProgrammes, totalActions, totalActivites, totalComptes] =
      await Promise.all([
        prisma.programme.count({
          where: { communeId, annee: currentYear },
        }),
        prisma.action.count({
          where: {
            programme: { communeId, annee: currentYear },
          },
        }),
        prisma.activite.count({
          where: {
            annee: currentYear,
            action: { programme: { communeId } },
          },
        }),
        prisma.compte.count({ where: { communeId } }),
      ]);

    // Actions par type de programme
    const actionsParType = await Promise.all([
      prisma.action.count({
        where: {
          programme: {
            communeId,
            annee: currentYear,
            typeProgramme: "ADMINISTRATION_COORDINATION",
          },
        },
      }),
      prisma.action.count({
        where: {
          programme: {
            communeId,
            annee: currentYear,
            typeProgramme: "DEVELOPPEMENT_ECONOMIE_SOCIAL",
          },
        },
      }),
      prisma.action.count({
        where: {
          programme: {
            communeId,
            annee: currentYear,
            typeProgramme: "SANTE",
          },
        },
      }),
    ]);

    // Activités par type de programme
    const activitesParType = await Promise.all([
      prisma.activite.count({
        where: {
          annee: currentYear,
          action: {
            programme: {
              communeId,
              typeProgramme: "ADMINISTRATION_COORDINATION",
            },
          },
        },
      }),
      prisma.activite.count({
        where: {
          annee: currentYear,
          action: {
            programme: {
              communeId,
              typeProgramme: "DEVELOPPEMENT_ECONOMIE_SOCIAL",
            },
          },
        },
      }),
      prisma.activite.count({
        where: {
          annee: currentYear,
          action: {
            programme: {
              communeId,
              typeProgramme: "SANTE",
            },
          },
        },
      }),
    ]);

    // RECETTES
    const recettesFonctionnement = await prisma.recette.aggregate({
      where: {
        communeId,
        annee: currentYear,
        typeSection: "FONCTIONNEMENT",
      },
      _sum: { budget: true },
    });

    const recettesInvestissement = await prisma.recette.aggregate({
      where: {
        communeId,
        annee: currentYear,
        typeSection: "INVESTISSEMENT",
      },
      _sum: { budget: true },
    });

    const totalRecettes =
      (recettesFonctionnement._sum.budget || 0) +
      (recettesInvestissement._sum.budget || 0);

    // DÉPENSES
    const depensesFonctionnement = await prisma.depense.aggregate({
      where: {
        communeId,
        annee: currentYear,
        typeSection: "FONCTIONNEMENT",
      },
      _sum: { budgetPrevisionnel: true },
    });

    const depensesInvestissement = await prisma.depense.aggregate({
      where: {
        communeId,
        annee: currentYear,
        typeSection: "INVESTISSEMENT",
      },
      _sum: { budgetPrevisionnel: true },
    });

    const totalDepenses =
      (depensesFonctionnement._sum.budgetPrevisionnel || 0) +
      (depensesInvestissement._sum.budgetPrevisionnel || 0);

    // Budgets par type de programme et section
    const budgetAdmin = await prisma.depense.groupBy({
      by: ["typeSection"],
      where: {
        communeId,
        annee: currentYear,
        activite: {
          action: {
            programme: {
              typeProgramme: "ADMINISTRATION_COORDINATION",
            },
          },
        },
      },
      _sum: { budgetPrevisionnel: true },
    });

    const budgetDev = await prisma.depense.groupBy({
      by: ["typeSection"],
      where: {
        communeId,
        annee: currentYear,
        activite: {
          action: {
            programme: {
              typeProgramme: "DEVELOPPEMENT_ECONOMIE_SOCIAL",
            },
          },
        },
      },
      _sum: { budgetPrevisionnel: true },
    });

    const budgetSante = await prisma.depense.groupBy({
      by: ["typeSection"],
      where: {
        communeId,
        annee: currentYear,
        activite: {
          action: {
            programme: {
              typeProgramme: "SANTE",
            },
          },
        },
      },
      _sum: { budgetPrevisionnel: true },
    });

    const communeData = {
      commune,
      statistiques: {
        totalProgrammes,
        totalActions,
        totalActivites,
        totalComptes,
      },
      actionsParType: [
        { type: "ADMINISTRATION_COORDINATION", count: actionsParType[0] },
        { type: "DEVELOPPEMENT_ECONOMIE_SOCIAL", count: actionsParType[1] },
        { type: "SANTE", count: actionsParType[2] },
      ],
      activitesParType: [
        { type: "ADMINISTRATION_COORDINATION", count: activitesParType[0] },
        { type: "DEVELOPPEMENT_ECONOMIE_SOCIAL", count: activitesParType[1] },
        { type: "SANTE", count: activitesParType[2] },
      ],
      recettes: {
        fonctionnement: recettesFonctionnement._sum.budget || 0,
        investissement: recettesInvestissement._sum.budget || 0,
        total: totalRecettes,
      },
      depenses: {
        fonctionnement: depensesFonctionnement._sum.budgetPrevisionnel || 0,
        investissement: depensesInvestissement._sum.budgetPrevisionnel || 0,
        total: totalDepenses,
      },
      budgetsParType: {
        administrationCoordination: {
          fonctionnement:
            budgetAdmin.find((b) => b.typeSection === "FONCTIONNEMENT")?._sum
              .budgetPrevisionnel || 0,
          investissement:
            budgetAdmin.find((b) => b.typeSection === "INVESTISSEMENT")?._sum
              .budgetPrevisionnel || 0,
        },
        developpementEconomie: {
          fonctionnement:
            budgetDev.find((b) => b.typeSection === "FONCTIONNEMENT")?._sum
              .budgetPrevisionnel || 0,
          investissement:
            budgetDev.find((b) => b.typeSection === "INVESTISSEMENT")?._sum
              .budgetPrevisionnel || 0,
        },
        sante: {
          fonctionnement:
            budgetSante.find((b) => b.typeSection === "FONCTIONNEMENT")?._sum
              .budgetPrevisionnel || 0,
          investissement:
            budgetSante.find((b) => b.typeSection === "INVESTISSEMENT")?._sum
              .budgetPrevisionnel || 0,
        },
      },
      solde: {
        montant: totalRecettes - totalDepenses,
        pourcentage:
          totalRecettes > 0
            ? (
                ((totalRecettes - totalDepenses) / totalRecettes) *
                100
              ).toFixed(2)
            : 0,
        statut: totalRecettes >= totalDepenses ? "EXCEDENT" : "DEFICIT",
      },
    };

    // Réponse finale
    res.json({
      commune: communeData,
    });
    
  } catch (error) {
    console.error("❌ Erreur dashboard user:", error);
    res.status(500).json({ 
      message: error.message,
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};