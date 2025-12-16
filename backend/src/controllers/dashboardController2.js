import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Dashboard complet pour ADMIN
export const getAdminDashboard = async (req, res) => {
  try {
    const { communeId, annee } = req.query;
    const currentYear = annee ? parseInt(annee) : new Date().getFullYear();

    // Filtres dynamiques
    const programmeWhere = {
      ...(annee && { annee: currentYear }),
      ...(communeId && { communeId }),
    };

    const depenseWhere = {
      ...(annee && { annee: currentYear }),
      ...(communeId && { communeId }),
    };

    const recetteWhere = {
      ...(annee && { annee: currentYear }),
      ...(communeId && { communeId }),
    };

    // 1. STATISTIQUES GLOBALES
    const [
      totalDistricts,
      totalCommunes,
      totalUsers,
      totalProgrammes,
      totalActions,
      totalActivites,
      totalComptes,
    ] = await Promise.all([
      prisma.district.count(),
      communeId ? 1 : prisma.commune.count(),
      prisma.utilisateur.count({
        where: {
          role: "USER",
          ...(communeId && { communeId }),
        },
      }),
      prisma.programme.count({ where: programmeWhere }),
      prisma.action.count({
        where: {
          programme: programmeWhere,
        },
      }),
      prisma.activite.count({
        where: {
          ...(annee && { annee: currentYear }),
          action: {
            programme: {
              ...(communeId && { communeId }),
            },
          },
        },
      }),
      prisma.compte.count({
        where: communeId ? { communeId } : {},
      }),
    ]);

    // 2. PROGRAMMES PAR TYPE
    const programmesParType = await prisma.programme.groupBy({
      by: ["typeProgramme"],
      where: programmeWhere,
      _count: { id: true },
    });

    // 3. BUDGETS PAR TYPE DE PROGRAMME ET SECTION
    const budgetDepensesParType = await prisma.depense.groupBy({
      by: ["typeSection"],
      where: {
        ...depenseWhere,
        activite: {
          action: {
            programme: {
              typeProgramme: "ADMINISTRATION_COORDINATION",
            },
          },
        },
      },
      _sum: {
        budgetPrevisionnel: true,
        compteAdministratif: true,
      },
    });

    // Répéter pour DEVELOPPEMENT et SANTE
    const budgetDepensesDev = await prisma.depense.groupBy({
      by: ["typeSection"],
      where: {
        ...depenseWhere,
        activite: {
          action: {
            programme: {
              typeProgramme: "DEVELOPPEMENT_ECONOMIE_SOCIAL",
            },
          },
        },
      },
      _sum: {
        budgetPrevisionnel: true,
        compteAdministratif: true,
      },
    });

    const budgetDepensesSante = await prisma.depense.groupBy({
      by: ["typeSection"],
      where: {
        ...depenseWhere,
        activite: {
          action: {
            programme: {
              typeProgramme: "SANTE",
            },
          },
        },
      },
      _sum: {
        budgetPrevisionnel: true,
        compteAdministratif: true,
      },
    });

    // 4. TOTAL DÉPENSES PAR SECTION
    const totalDepensesFonctionnement = await prisma.depense.aggregate({
      where: {
        ...depenseWhere,
        typeSection: "FONCTIONNEMENT",
      },
      _sum: {
        budgetPrevisionnel: true,
        compteAdministratif: true,
      },
    });

    const totalDepensesInvestissement = await prisma.depense.aggregate({
      where: {
        ...depenseWhere,
        typeSection: "INVESTISSEMENT",
      },
      _sum: {
        budgetPrevisionnel: true,
        compteAdministratif: true,
      },
    });

    // 5. TOTAL RECETTES PAR SECTION
    const totalRecettesFonctionnement = await prisma.recette.aggregate({
      where: {
        ...recetteWhere,
        typeSection: "FONCTIONNEMENT",
      },
      _sum: {
        budget: true,
        compteAdministratif: true,
      },
    });

    const totalRecettesInvestissement = await prisma.recette.aggregate({
      where: {
        ...recetteWhere,
        typeSection: "INVESTISSEMENT",
      },
      _sum: {
        budget: true,
        compteAdministratif: true,
      },
    });

    // 6. ACTIONS & ACTIVITÉS PAR TYPE DE PROGRAMME
    {
      /*const actionsParTypeProgramme = await prisma.action.groupBy({
      by: ['programmeId'],
      where: {
        programme: programmeWhere
      },
      _count: { id: true }
    });*/
    }

    {
      /*const activitesParTypeProgramme = await prisma.activite.groupBy({
      by: ['actionId'],
      where: {
        ...(annee && { annee: currentYear }),
        action: {
          programme: {
            ...(communeId && { communeId })
          }
        }
      },
      _count: { id: true }
    });*/
    }

    // ✅ Actions par type de programme (SIMPLIFIÉ)
    const actionsAdmin = await prisma.action.count({
      where: {
        programme: programmeWhere,
      },
    });

    const actionsAdminCoord = await prisma.action.count({
      where: {
        programme: {
          ...programmeWhere,
          typeProgramme: "ADMINISTRATION_COORDINATION",
        },
      },
    });

    const actionsDev = await prisma.action.count({
      where: {
        programme: {
          ...programmeWhere,
          typeProgramme: "DEVELOPPEMENT_ECONOMIE_SOCIAL",
        },
      },
    });

    const actionsSante = await prisma.action.count({
      where: {
        programme: {
          ...programmeWhere,
          typeProgramme: "SANTE",
        },
      },
    });

    // ✅ Activités par type de programme (SIMPLIFIÉ)
    const activitesAdmin = await prisma.activite.count({
      where: {
        ...(annee && { annee: currentYear }),
        action: {
          programme: {
            ...(communeId && { communeId }),
            typeProgramme: "ADMINISTRATION_COORDINATION",
          },
        },
      },
    });

    const activitesDev = await prisma.activite.count({
      where: {
        ...(annee && { annee: currentYear }),
        action: {
          programme: {
            ...(communeId && { communeId }),
            typeProgramme: "DEVELOPPEMENT_ECONOMIE_SOCIAL",
          },
        },
      },
    });

    const activitesSante = await prisma.activite.count({
      where: {
        ...(annee && { annee: currentYear }),
        action: {
          programme: {
            ...(communeId && { communeId }),
            typeProgramme: "SANTE",
          },
        },
      },
    });

    // 7. COMPTES PAR CATÉGORIE
    const comptesParCategorie = await prisma.compte.groupBy({
      by: ["typeCompte"],
      where: communeId ? { communeId } : {},
      _count: { id: true },
    });

    // CALCULS
    const totalDepenses =
      (totalDepensesFonctionnement._sum.compteAdministratif || 0) +
      (totalDepensesInvestissement._sum.compteAdministratif || 0);

    const totalRecettes =
      (totalRecettesFonctionnement._sum.compteAdministratif || 0) +
      (totalRecettesInvestissement._sum.compteAdministratif || 0);

    const difference = totalRecettes - totalDepenses;

    // RÉPONSE
    res.json({
      statistiquesGlobales: {
        totalDistricts,
        totalCommunes,
        totalUsers,
        totalProgrammes,
        totalActions,
        totalActivites,
        totalComptes,
      },
      programmesParType: programmesParType.map((p) => ({
        type: p.typeProgramme,
        count: p._count.id,
      })),

      // ✅ AJOUTEZ CECI
      actionsParType: [
        { type: "ADMINISTRATION_COORDINATION", count: actionsAdminCoord },
        { type: "DEVELOPPEMENT_ECONOMIE_SOCIAL", count: actionsDev },
        { type: "SANTE", count: actionsSante },
      ],
      activitesParType: [
        { type: "ADMINISTRATION_COORDINATION", count: activitesAdmin },
        { type: "DEVELOPPEMENT_ECONOMIE_SOCIAL", count: activitesDev },
        { type: "SANTE", count: activitesSante },
      ],

      budgets: {
        administrationCoordination: {
          fonctionnement:
            budgetDepensesParType.find(
              (b) => b.typeSection === "FONCTIONNEMENT"
            )?._sum.budgetPrevisionnel || 0,
          investissement:
            budgetDepensesParType.find(
              (b) => b.typeSection === "INVESTISSEMENT"
            )?._sum.budgetPrevisionnel || 0,
        },
        developpementEconomie: {
          fonctionnement:
            budgetDepensesDev.find((b) => b.typeSection === "FONCTIONNEMENT")
              ?._sum.budgetPrevisionnel || 0,
          investissement:
            budgetDepensesDev.find((b) => b.typeSection === "INVESTISSEMENT")
              ?._sum.budgetPrevisionnel || 0,
        },
        sante: {
          fonctionnement:
            budgetDepensesSante.find((b) => b.typeSection === "FONCTIONNEMENT")
              ?._sum.budgetPrevisionnel || 0,
          investissement:
            budgetDepensesSante.find((b) => b.typeSection === "INVESTISSEMENT")
              ?._sum.budgetPrevisionnel || 0,
        },
      },
      depenses: {
        fonctionnement:
          totalDepensesFonctionnement._sum.compteAdministratif || 0,
        investissement:
          totalDepensesInvestissement._sum.compteAdministratif || 0,
        total: totalDepenses,
      },
      recettes: {
        fonctionnement:
          totalRecettesFonctionnement._sum.compteAdministratif || 0,
        investissement:
          totalRecettesInvestissement._sum.compteAdministratif || 0,
        total: totalRecettes,
      },
      recettesVsDepenses: {
        recettes: totalRecettes,
        depenses: totalDepenses,
        difference: difference,
        pourcentage:
          totalRecettes > 0
            ? ((difference / totalRecettes) * 100).toFixed(2)
            : 0,
      },
      comptesParCategorie: comptesParCategorie.map((c) => ({
        type: c.typeCompte,
        count: c._count.id,
      })),
    });
  } catch (error) {
    console.error("Erreur dashboard admin:", error);
    res.status(500).json({ message: error.message });
  }
};

// Dashboard pour USER (similaire mais filtré par sa commune)
export const getUserDashboard = async (req, res) => {
  try {
    const { communeId } = req.user;
    const { annee } = req.query;
    const currentYear = annee ? parseInt(annee) : new Date().getFullYear();

    // Appeler la même logique mais avec communeId obligatoire
    req.query.communeId = communeId;
    return getAdminDashboard(req, res);
  } catch (error) {
    console.error("Erreur dashboard user:", error);
    res.status(500).json({ message: error.message });
  }
};