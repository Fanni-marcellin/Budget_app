import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// ==================== FONCTIONS HELPER ====================

// Fonction helper pour calculer les totaux par compte parent
const calculerTotauxParCompte = (elements) => {
  const totauxParCompte = {};
  elements.forEach((element) => {
    const compteId = element.compteId;

    if (!totauxParCompte[compteId]) {
      totauxParCompte[compteId] = {
        compte: element.compte,
        totalCompteAdministratif: 0,
        totalBudget: 0,
        nombreEnfants: 0,
      };
    }
    totauxParCompte[compteId].totalCompteAdministratif +=
      element.compteAdministratif || 0;
    totauxParCompte[compteId].totalBudget +=
      element.budget || element.budgetPrevisionnel || 0;
    totauxParCompte[compteId].nombreEnfants += 1;
  });
  return Object.values(totauxParCompte);
};

// ✅ NOUVELLE VERSION - Retourne aussi les totaux séparés
const calculerTotauxSection = (comptesParents) => {
  let totalCompteAdministratif = 0;
  let totalBudget = 0;

  comptesParents.forEach((compte) => {
    totalCompteAdministratif += compte.totalCompteAdministratif;
    totalBudget += compte.totalBudget;
  });

  return {
    totalCompteAdministratif,
    totalBudget,
    totalOperations: totalCompteAdministratif + totalBudget,
  };
};

// Fonction helper pour calculer les totaux par section (gardée pour compatibilité)
const calculerTotauxParSection = (comptesParents) => {
  const totaux = {
    FONCTIONNEMENT: {
      totalCompteAdministratif: 0,
      totalBudget: 0,
      totalOperations: 0,
    },
    INVESTISSEMENT: {
      totalCompteAdministratif: 0,
      totalBudget: 0,
      totalOperations: 0,
    },
  };
  comptesParents.forEach((compte) => {
    const section = compte.compte.typeSection || "FONCTIONNEMENT";

    totaux[section].totalCompteAdministratif += compte.totalCompteAdministratif;
    totaux[section].totalBudget += compte.totalBudget;
    totaux[section].totalOperations =
      totaux[section].totalCompteAdministratif + totaux[section].totalBudget;
  });
  return totaux;
};

// ==================== TABLEAUX D'ÉQUILIBRE POUR USER ====================
export const getTableauxEquilibreForUser = async (req, res) => {
  const { communeId } = req.user;
  const { annee, typeSection } = req.query;

  try {
    // ✅ MODIFICATION 1: Séparer les requêtes pour avoir TOUJOURS les deux sections
    let whereRecettesFonc = { communeId, typeSection: "FONCTIONNEMENT" };
    let whereRecettesInv = { communeId, typeSection: "INVESTISSEMENT" };
    let whereDepensesFonc = { communeId, typeSection: "FONCTIONNEMENT" };
    let whereDepensesInv = { communeId, typeSection: "INVESTISSEMENT" };

    if (annee) {
      whereRecettesFonc.annee = parseInt(annee);
      whereRecettesInv.annee = parseInt(annee);
      whereDepensesFonc.annee = parseInt(annee);
      whereDepensesInv.annee = parseInt(annee);
    }

    // ✅ MODIFICATION 2: Récupérer les deux sections séparément
    const [
      recettesFonctionnement,
      recettesInvestissement,
      depensesFonctionnement,
      depensesInvestissement,
    ] = await Promise.all([
      prisma.recette.findMany({
        where: whereRecettesFonc,
        include: {
          compte: true,
          commune: { include: { district: true } },
        },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
      prisma.recette.findMany({
        where: whereRecettesInv,
        include: {
          compte: true,
          commune: { include: { district: true } },
        },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
      prisma.depense.findMany({
        where: whereDepensesFonc,
        include: {
          compte: true,
          commune: { include: { district: true } },
        },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
      prisma.depense.findMany({
        where: whereDepensesInv,
        include: {
          compte: true,
          commune: { include: { district: true } },
        },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
    ]);

    // ✅ MODIFICATION 3: Combiner selon le filtre typeSection
    let recettesAffichees, depensesAffichees;

    if (typeSection === "FONCTIONNEMENT") {
      recettesAffichees = recettesFonctionnement;
      depensesAffichees = depensesFonctionnement;
    } else if (typeSection === "INVESTISSEMENT") {
      recettesAffichees = recettesInvestissement;
      depensesAffichees = depensesInvestissement;
    } else {
      // Cas "TOUTES" - combiner les deux sections
      recettesAffichees = [
        ...recettesFonctionnement,
        ...recettesInvestissement,
      ];
      depensesAffichees = [
        ...depensesFonctionnement,
        ...depensesInvestissement,
      ];
    }

    // Calculer les totaux par compte parent pour l'AFFICHAGE
    const comptesParentsRecettes = calculerTotauxParCompte(recettesAffichees);
    const comptesParentsDepenses = calculerTotauxParCompte(depensesAffichees);

    // ✅ MODIFICATION 4: Calculer les totaux par section pour TOUTES les données
    const comptesParentsRecettesComplet = {
      FONCTIONNEMENT: calculerTotauxParCompte(recettesFonctionnement),
      INVESTISSEMENT: calculerTotauxParCompte(recettesInvestissement),
    };
    const comptesParentsDepensesComplet = {
      FONCTIONNEMENT: calculerTotauxParCompte(depensesFonctionnement),
      INVESTISSEMENT: calculerTotauxParCompte(depensesInvestissement),
    };

    const totauxRecettes = {
      FONCTIONNEMENT: calculerTotauxSection(
        comptesParentsRecettesComplet.FONCTIONNEMENT
      ),
      INVESTISSEMENT: calculerTotauxSection(
        comptesParentsRecettesComplet.INVESTISSEMENT
      ),
    };
    const totauxDepenses = {
      FONCTIONNEMENT: calculerTotauxSection(
        comptesParentsDepensesComplet.FONCTIONNEMENT
      ),
      INVESTISSEMENT: calculerTotauxSection(
        comptesParentsDepensesComplet.INVESTISSEMENT
      ),
    };

    // ✅ CORRECTION: Le total général se calcule UNIQUEMENT sur les BUDGETS
    let totalGeneralRecettes, totalGeneralDepenses;

    if (typeSection === "FONCTIONNEMENT") {
      // Seulement le budget de FONCTIONNEMENT
      totalGeneralRecettes = totauxRecettes.FONCTIONNEMENT.totalBudget;
      totalGeneralDepenses = totauxDepenses.FONCTIONNEMENT.totalBudget;
    } else if (typeSection === "INVESTISSEMENT") {
      // Seulement le budget d'INVESTISSEMENT
      totalGeneralRecettes = totauxRecettes.INVESTISSEMENT.totalBudget;
      totalGeneralDepenses = totauxDepenses.INVESTISSEMENT.totalBudget;
    } else {
      // Cas "TOUTES" - UNIQUEMENT les budgets des deux sections
      totalGeneralRecettes =
        totauxRecettes.FONCTIONNEMENT.totalBudget +
        totauxRecettes.INVESTISSEMENT.totalBudget;
      totalGeneralDepenses =
        totauxDepenses.FONCTIONNEMENT.totalBudget +
        totauxDepenses.INVESTISSEMENT.totalBudget;
    }

    const solde = totalGeneralRecettes - totalGeneralDepenses;

    res.json({
      recettes: {
        comptesParents: comptesParentsRecettes,
        totauxParSection: totauxRecettes,
        totalGeneral: totalGeneralRecettes,
      },
      depenses: {
        comptesParents: comptesParentsDepenses,
        totauxParSection: totauxDepenses,
        totalGeneral: totalGeneralDepenses,
      },
      equilibre: {
        totalRecettes: totalGeneralRecettes,
        totalDepenses: totalGeneralDepenses,
        solde: solde,
        estEquilibre: Math.abs(solde) < 0.01,
      },
    });
  } catch (error) {
    console.error("Erreur récupération tableaux équilibre USER:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== TABLEAUX D'ÉQUILIBRE POUR ADMIN ====================
export const getTableauxEquilibreForAdmin = async (req, res) => {
  const { communeId, districtId, annee, typeSection } = req.query;

  try {
    // ==================== CAS 1: GROUPEMENT PAR COMMUNE ====================
    if (!communeId) {
      // Construire les filtres de base
      let whereBase = {};

      if (districtId) {
        whereBase.commune = { districtId };
      }
      if (annee) {
        whereBase.annee = parseInt(annee);
      }

      // ✅ Récupérer les deux sections séparément
      const [recettesFonc, recettesInv, depensesFonc, depensesInv] =
        await Promise.all([
          prisma.recette.findMany({
            where: { ...whereBase, typeSection: "FONCTIONNEMENT" },
            include: {
              compte: true,
              commune: { include: { district: true } },
            },
            orderBy: [
              { commune: { nomCommune: "asc" } },
              { compte: { numero: "asc" } },
              { numero: "asc" },
            ],
          }),
          prisma.recette.findMany({
            where: { ...whereBase, typeSection: "INVESTISSEMENT" },
            include: {
              compte: true,
              commune: { include: { district: true } },
            },
            orderBy: [
              { commune: { nomCommune: "asc" } },
              { compte: { numero: "asc" } },
              { numero: "asc" },
            ],
          }),
          prisma.depense.findMany({
            where: { ...whereBase, typeSection: "FONCTIONNEMENT" },
            include: {
              compte: true,
              commune: { include: { district: true } },
            },
            orderBy: [
              { commune: { nomCommune: "asc" } },
              { compte: { numero: "asc" } },
              { numero: "asc" },
            ],
          }),
          prisma.depense.findMany({
            where: { ...whereBase, typeSection: "INVESTISSEMENT" },
            include: {
              compte: true,
              commune: { include: { district: true } },
            },
            orderBy: [
              { commune: { nomCommune: "asc" } },
              { compte: { numero: "asc" } },
              { numero: "asc" },
            ],
          }),
        ]);

      // Grouper par commune
      const parCommune = {};

      // Grouper recettes et dépenses par commune
      [...recettesFonc, ...recettesInv].forEach((r) => {
        const cId = r.communeId;
        if (!parCommune[cId]) {
          parCommune[cId] = {
            commune: r.commune,
            recettesFonctionnement: [],
            recettesInvestissement: [],
            depensesFonctionnement: [],
            depensesInvestissement: [],
          };
        }
        if (r.typeSection === "FONCTIONNEMENT") {
          parCommune[cId].recettesFonctionnement.push(r);
        } else {
          parCommune[cId].recettesInvestissement.push(r);
        }
      });

      [...depensesFonc, ...depensesInv].forEach((d) => {
        const cId = d.communeId;
        if (!parCommune[cId]) {
          parCommune[cId] = {
            commune: d.commune,
            recettesFonctionnement: [],
            recettesInvestissement: [],
            depensesFonctionnement: [],
            depensesInvestissement: [],
          };
        }
        if (d.typeSection === "FONCTIONNEMENT") {
          parCommune[cId].depensesFonctionnement.push(d);
        } else {
          parCommune[cId].depensesInvestissement.push(d);
        }
      });

      // Calculer les totaux pour chaque commune
      const resultatsParCommune = Object.values(parCommune).map((data) => {
        // Déterminer quoi afficher selon le filtre
        let recettesAffichees, depensesAffichees;

        if (typeSection === "FONCTIONNEMENT") {
          recettesAffichees = data.recettesFonctionnement;
          depensesAffichees = data.depensesFonctionnement;
        } else if (typeSection === "INVESTISSEMENT") {
          recettesAffichees = data.recettesInvestissement;
          depensesAffichees = data.depensesInvestissement;
        } else {
          recettesAffichees = [
            ...data.recettesFonctionnement,
            ...data.recettesInvestissement,
          ];
          depensesAffichees = [
            ...data.depensesFonctionnement,
            ...data.depensesInvestissement,
          ];
        }

        const comptesParentsRecettes =
          calculerTotauxParCompte(recettesAffichees);
        const comptesParentsDepenses =
          calculerTotauxParCompte(depensesAffichees);

        // Calculer les totaux par section pour TOUTES les données
        const totauxRecettes = {
          FONCTIONNEMENT: calculerTotauxSection(
            calculerTotauxParCompte(data.recettesFonctionnement)
          ),
          INVESTISSEMENT: calculerTotauxSection(
            calculerTotauxParCompte(data.recettesInvestissement)
          ),
        };
        const totauxDepenses = {
          FONCTIONNEMENT: calculerTotauxSection(
            calculerTotauxParCompte(data.depensesFonctionnement)
          ),
          INVESTISSEMENT: calculerTotauxSection(
            calculerTotauxParCompte(data.depensesInvestissement)
          ),
        };

        // ✅ CORRECTION: Le total général = UNIQUEMENT les BUDGETS
        let totalGeneralRecettes, totalGeneralDepenses;

        if (typeSection === "FONCTIONNEMENT") {
          totalGeneralRecettes = totauxRecettes.FONCTIONNEMENT.totalBudget;
          totalGeneralDepenses = totauxDepenses.FONCTIONNEMENT.totalBudget;
        } else if (typeSection === "INVESTISSEMENT") {
          totalGeneralRecettes = totauxRecettes.INVESTISSEMENT.totalBudget;
          totalGeneralDepenses = totauxDepenses.INVESTISSEMENT.totalBudget;
        } else {
          totalGeneralRecettes =
            totauxRecettes.FONCTIONNEMENT.totalBudget +
            totauxRecettes.INVESTISSEMENT.totalBudget;
          totalGeneralDepenses =
            totauxDepenses.FONCTIONNEMENT.totalBudget +
            totauxDepenses.INVESTISSEMENT.totalBudget;
        }

        return {
          commune: data.commune,
          recettes: {
            comptesParents: comptesParentsRecettes,
            totauxParSection: totauxRecettes,
            totalGeneral: totalGeneralRecettes,
          },
          depenses: {
            comptesParents: comptesParentsDepenses,
            totauxParSection: totauxDepenses,
            totalGeneral: totalGeneralDepenses,
          },
          equilibre: {
            totalRecettes: totalGeneralRecettes,
            totalDepenses: totalGeneralDepenses,
            solde: totalGeneralRecettes - totalGeneralDepenses,
            estEquilibre:
              Math.abs(totalGeneralRecettes - totalGeneralDepenses) < 0.01,
          },
        };
      });

      return res.json({
        parCommune: resultatsParCommune,
      });
    }

    // ==================== CAS 2: UNE COMMUNE SPÉCIFIQUE ====================

    // ✅ MODIFICATION: Séparer les requêtes pour avoir TOUJOURS les deux sections
    let whereRecettesFonc = { communeId, typeSection: "FONCTIONNEMENT" };
    let whereRecettesInv = { communeId, typeSection: "INVESTISSEMENT" };
    let whereDepensesFonc = { communeId, typeSection: "FONCTIONNEMENT" };
    let whereDepensesInv = { communeId, typeSection: "INVESTISSEMENT" };

    if (annee) {
      whereRecettesFonc.annee = parseInt(annee);
      whereRecettesInv.annee = parseInt(annee);
      whereDepensesFonc.annee = parseInt(annee);
      whereDepensesInv.annee = parseInt(annee);
    }

    // Récupérer les deux sections séparément
    const [
      recettesFonctionnement,
      recettesInvestissement,
      depensesFonctionnement,
      depensesInvestissement,
    ] = await Promise.all([
      prisma.recette.findMany({
        where: whereRecettesFonc,
        include: {
          compte: true,
          commune: { include: { district: true } },
        },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
      prisma.recette.findMany({
        where: whereRecettesInv,
        include: {
          compte: true,
          commune: { include: { district: true } },
        },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
      prisma.depense.findMany({
        where: whereDepensesFonc,
        include: {
          compte: true,
          commune: { include: { district: true } },
        },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
      prisma.depense.findMany({
        where: whereDepensesInv,
        include: {
          compte: true,
          commune: { include: { district: true } },
        },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
    ]);

    // Combiner selon le filtre typeSection
    let recettesAffichees, depensesAffichees;

    if (typeSection === "FONCTIONNEMENT") {
      recettesAffichees = recettesFonctionnement;
      depensesAffichees = depensesFonctionnement;
    } else if (typeSection === "INVESTISSEMENT") {
      recettesAffichees = recettesInvestissement;
      depensesAffichees = depensesInvestissement;
    } else {
      recettesAffichees = [
        ...recettesFonctionnement,
        ...recettesInvestissement,
      ];
      depensesAffichees = [
        ...depensesFonctionnement,
        ...depensesInvestissement,
      ];
    }

    // Calculer les totaux par compte parent pour l'AFFICHAGE
    const comptesParentsRecettes = calculerTotauxParCompte(recettesAffichees);
    const comptesParentsDepenses = calculerTotauxParCompte(depensesAffichees);

    // Calculer les totaux par section pour TOUTES les données
    const comptesParentsRecettesComplet = {
      FONCTIONNEMENT: calculerTotauxParCompte(recettesFonctionnement),
      INVESTISSEMENT: calculerTotauxParCompte(recettesInvestissement),
    };
    const comptesParentsDepensesComplet = {
      FONCTIONNEMENT: calculerTotauxParCompte(depensesFonctionnement),
      INVESTISSEMENT: calculerTotauxParCompte(depensesInvestissement),
    };

    const totauxRecettes = {
      FONCTIONNEMENT: calculerTotauxSection(
        comptesParentsRecettesComplet.FONCTIONNEMENT
      ),
      INVESTISSEMENT: calculerTotauxSection(
        comptesParentsRecettesComplet.INVESTISSEMENT
      ),
    };
    const totauxDepenses = {
      FONCTIONNEMENT: calculerTotauxSection(
        comptesParentsDepensesComplet.FONCTIONNEMENT
      ),
      INVESTISSEMENT: calculerTotauxSection(
        comptesParentsDepensesComplet.INVESTISSEMENT
      ),
    };

    // ✅ CORRECTION: Le total général = UNIQUEMENT les BUDGETS
    let totalGeneralRecettes, totalGeneralDepenses;

    if (typeSection === "FONCTIONNEMENT") {
      totalGeneralRecettes = totauxRecettes.FONCTIONNEMENT.totalBudget;
      totalGeneralDepenses = totauxDepenses.FONCTIONNEMENT.totalBudget;
    } else if (typeSection === "INVESTISSEMENT") {
      totalGeneralRecettes = totauxRecettes.INVESTISSEMENT.totalBudget;
      totalGeneralDepenses = totauxDepenses.INVESTISSEMENT.totalBudget;
    } else {
      totalGeneralRecettes =
        totauxRecettes.FONCTIONNEMENT.totalBudget +
        totauxRecettes.INVESTISSEMENT.totalBudget;
      totalGeneralDepenses =
        totauxDepenses.FONCTIONNEMENT.totalBudget +
        totauxDepenses.INVESTISSEMENT.totalBudget;
    }

    const solde = totalGeneralRecettes - totalGeneralDepenses;

    res.json({
      recettes: {
        comptesParents: comptesParentsRecettes,
        totauxParSection: totauxRecettes,
        totalGeneral: totalGeneralRecettes,
      },
      depenses: {
        comptesParents: comptesParentsDepenses,
        totauxParSection: totauxDepenses,
        totalGeneral: totalGeneralDepenses,
      },
      equilibre: {
        totalRecettes: totalGeneralRecettes,
        totalDepenses: totalGeneralDepenses,
        solde: solde,
        estEquilibre: Math.abs(solde) < 0.01,
      },
    });
  } catch (error) {
    console.error("Erreur récupération tableaux équilibre ADMIN:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== EXPORT EXCEL - VERSION CORRIGÉE FINALE ====================
export const exportTableauxEquilibreToExcel = async (req, res) => {
  try {
    const { role, communeId: userCommuneId } = req.user;
    const { annee, typeSection } = req.query;

    if (!annee) {
      return res
        .status(400)
        .json({ message: "L'année est obligatoire pour l'export" });
    }

    let communeId = userCommuneId;

    if (role === "ADMIN" && req.query.communeId) {
      communeId = req.query.communeId;
    }

    if (!communeId) {
      return res.status(400).json({
        message: "La commune est obligatoire pour l'export",
      });
    }

    // Récupérer les informations de la commune
    const communeInfo = await prisma.commune.findUnique({
      where: { id: communeId },
      include: { district: true },
    });

    if (!communeInfo) {
      return res.status(404).json({ message: "Commune non trouvée" });
    }

    // Récupérer les données
    let whereRecettesFonc = {
      communeId,
      typeSection: "FONCTIONNEMENT",
      annee: parseInt(annee),
    };
    let whereRecettesInv = {
      communeId,
      typeSection: "INVESTISSEMENT",
      annee: parseInt(annee),
    };
    let whereDepensesFonc = {
      communeId,
      typeSection: "FONCTIONNEMENT",
      annee: parseInt(annee),
    };
    let whereDepensesInv = {
      communeId,
      typeSection: "INVESTISSEMENT",
      annee: parseInt(annee),
    };

    const [
      recettesFonctionnement,
      recettesInvestissement,
      depensesFonctionnement,
      depensesInvestissement,
    ] = await Promise.all([
      prisma.recette.findMany({
        where: whereRecettesFonc,
        include: { compte: true },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
      prisma.recette.findMany({
        where: whereRecettesInv,
        include: { compte: true },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
      prisma.depense.findMany({
        where: whereDepensesFonc,
        include: { compte: true },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
      prisma.depense.findMany({
        where: whereDepensesInv,
        include: { compte: true },
        orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
      }),
    ]);

    // Combiner selon le filtre
    let recettesAffichees, depensesAffichees;

    if (typeSection === "FONCTIONNEMENT") {
      recettesAffichees = recettesFonctionnement;
      depensesAffichees = depensesFonctionnement;
    } else if (typeSection === "INVESTISSEMENT") {
      recettesAffichees = recettesInvestissement;
      depensesAffichees = depensesInvestissement;
    } else {
      recettesAffichees = [
        ...recettesFonctionnement,
        ...recettesInvestissement,
      ];
      depensesAffichees = [
        ...depensesFonctionnement,
        ...depensesInvestissement,
      ];
    }

    // Calculer les totaux
    const comptesParentsRecettes = calculerTotauxParCompte(recettesAffichees);
    const comptesParentsDepenses = calculerTotauxParCompte(depensesAffichees);

    // Calculer totaux par section
    const comptesParentsRecettesComplet = {
      FONCTIONNEMENT: calculerTotauxParCompte(recettesFonctionnement),
      INVESTISSEMENT: calculerTotauxParCompte(recettesInvestissement),
    };
    const comptesParentsDepensesComplet = {
      FONCTIONNEMENT: calculerTotauxParCompte(depensesFonctionnement),
      INVESTISSEMENT: calculerTotauxParCompte(depensesInvestissement),
    };

    const totauxRecettes = {
      FONCTIONNEMENT: calculerTotauxSection(
        comptesParentsRecettesComplet.FONCTIONNEMENT
      ),
      INVESTISSEMENT: calculerTotauxSection(
        comptesParentsRecettesComplet.INVESTISSEMENT
      ),
    };
    const totauxDepenses = {
      FONCTIONNEMENT: calculerTotauxSection(
        comptesParentsDepensesComplet.FONCTIONNEMENT
      ),
      INVESTISSEMENT: calculerTotauxSection(
        comptesParentsDepensesComplet.INVESTISSEMENT
      ),
    };

    // ✅ CORRECTION : Total général = SOMME DES BUDGETS (pas des totaux)
    let totalGeneralRecettes = 0;
    let totalGeneralDepenses = 0;

    // Pour RECETTES : somme colonne BUDGET uniquement
    comptesParentsRecettes.forEach((compte) => {
      totalGeneralRecettes += compte.totalBudget; // ✅ UNIQUEMENT BUDGET
    });

    // Pour DÉPENSES : somme colonne BUDGET PRÉVISIONNEL uniquement
    comptesParentsDepenses.forEach((compte) => {
      totalGeneralDepenses += compte.totalBudget; // ✅ UNIQUEMENT BUDGET
    });

    // ✅ CORRECTION : SOLDE = RECETTES - DÉPENSES
    const solde = totalGeneralRecettes - totalGeneralDepenses;

    // Import ExcelJS
    const ExcelJS = (await import("exceljs")).default;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Tableaux Équilibre");

    // ✅ CORRECTION : Augmenter les largeurs pour éviter chevauchement
    worksheet.columns = [
      { width: 10 }, // N° Recettes
      { width: 28 }, // Libellé Recettes
      { width: 16 }, // C.Admin Recettes
      { width: 16 }, // Budget Recettes
      { width: 16 }, // Total Recettes
      { width: 10 }, // N° Dépenses
      { width: 28 }, // Libellé Dépenses
      { width: 16 }, // C.Admin Dépenses
      { width: 16 }, // Budget Dépenses
      { width: 16 }, // Total Dépenses
    ];

    let currentRow = 1;

    // ==================== EN-TÊTES ====================

    // Ligne 1 : DISTRICT
    worksheet.mergeCells(currentRow, 1, currentRow, 10);
    const districtCell = worksheet.getCell(currentRow, 1);
    districtCell.value = `DISTRICT : ${communeInfo.district.nomDistrict.toUpperCase()}`;
    districtCell.font = { size: 11, bold: true };
    districtCell.alignment = { vertical: "middle", horizontal: "left" };
    worksheet.getRow(currentRow).height = 20;
    for (let col = 1; col <= 10; col++) {
      worksheet.getCell(currentRow, col).border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    }
    currentRow++;

    // Ligne 2 : COMMUNES
    worksheet.mergeCells(currentRow, 1, currentRow, 10);
    const communeCell = worksheet.getCell(currentRow, 1);
    communeCell.value = `COMMUNES : ${communeInfo.nomCommune.toUpperCase()}`;
    communeCell.font = { size: 11, bold: true };
    communeCell.alignment = { vertical: "middle", horizontal: "left" };
    worksheet.getRow(currentRow).height = 20;
    for (let col = 1; col <= 10; col++) {
      worksheet.getCell(currentRow, col).border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    }
    currentRow++;

    // Ligne 3 : TITRE
    const sectionText =
      typeSection === "FONCTIONNEMENT"
        ? " - FONCTIONNEMENT"
        : typeSection === "INVESTISSEMENT"
        ? " - INVESTISSEMENT"
        : "";
    worksheet.mergeCells(currentRow, 1, currentRow, 10);
    const titleCell = worksheet.getCell(currentRow, 1);
    titleCell.value = `TABLEAUX D'ÉQUILIBRE - ANNÉE ${annee}${sectionText}`;
    titleCell.font = { size: 13, bold: true };
    titleCell.alignment = { vertical: "middle", horizontal: "center" };
    worksheet.getRow(currentRow).height = 24;
    for (let col = 1; col <= 10; col++) {
      worksheet.getCell(currentRow, col).border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    }
    currentRow++;

    // Ligne 4 : RECETTES / DÉPENSES
    worksheet.getCell(currentRow, 1).value = "RECETTES";
    worksheet.getCell(currentRow, 6).value = "DÉPENSES";

    for (let col = 1; col <= 5; col++) {
      const cell = worksheet.getCell(currentRow, col);
      cell.font = { size: 12, bold: true };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "medium" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    }

    for (let col = 6; col <= 10; col++) {
      const cell = worksheet.getCell(currentRow, col);
      cell.font = { size: 12, bold: true };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "medium" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    }
    worksheet.getRow(currentRow).height = 22;
    currentRow++;

    // Ligne 5 : Total : XXX Ar
    worksheet.getCell(currentRow, 1).value = `Total: ${new Intl.NumberFormat(
      "fr-FR"
    ).format(totalGeneralRecettes)} Ar`;
    worksheet.getCell(currentRow, 6).value = `Total: ${new Intl.NumberFormat(
      "fr-FR"
    ).format(totalGeneralDepenses)} Ar`;

    for (let col = 1; col <= 5; col++) {
      const cell = worksheet.getCell(currentRow, col);
      cell.font = { size: 10 };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    }

    for (let col = 6; col <= 10; col++) {
      const cell = worksheet.getCell(currentRow, col);
      cell.font = { size: 10 };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    }
    worksheet.getRow(currentRow).height = 18;
    currentRow++;

    // Ligne 6 : En-têtes colonnes
    const headers = [
      "N°",
      "Libellé",
      "C.Admin",
      "Budget",
      "Total",
      "N°",
      "Libellé",
      "C.Admin",
      "Budget",
      "Total",
    ];
    headers.forEach((header, index) => {
      const cell = worksheet.getCell(currentRow, index + 1);
      cell.value = header;
      cell.font = { bold: true, size: 10 };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "medium" },
        left: { style: "thin" },
        bottom: { style: "medium" },
        right: { style: "thin" },
      };
    });
    worksheet.getRow(currentRow).height = 20;
    currentRow++;

    // ==================== DONNÉES CÔTE À CÔTE ====================

    const maxRows = Math.max(
      comptesParentsRecettes.length,
      comptesParentsDepenses.length
    );

    for (let i = 0; i < maxRows; i++) {
      const recette = comptesParentsRecettes[i];
      const depense = comptesParentsDepenses[i];

      // RECETTES (colonnes 1-5)
      if (recette) {
        worksheet.getCell(currentRow, 1).value = recette.compte.numero;
        worksheet.getCell(currentRow, 2).value = recette.compte.nomCategorie;
        worksheet.getCell(currentRow, 3).value =
          recette.totalCompteAdministratif;
        worksheet.getCell(currentRow, 3).numFmt = "#,##0";
        worksheet.getCell(currentRow, 4).value = recette.totalBudget;
        worksheet.getCell(currentRow, 4).numFmt = "#,##0";
        worksheet.getCell(currentRow, 5).value =
          recette.totalCompteAdministratif + recette.totalBudget;
        worksheet.getCell(currentRow, 5).numFmt = "#,##0";
      }

      // DÉPENSES (colonnes 6-10)
      if (depense) {
        worksheet.getCell(currentRow, 6).value = depense.compte.numero;
        worksheet.getCell(currentRow, 7).value = depense.compte.nomCategorie;
        worksheet.getCell(currentRow, 8).value =
          depense.totalCompteAdministratif;
        worksheet.getCell(currentRow, 8).numFmt = "#,##0";
        worksheet.getCell(currentRow, 9).value = depense.totalBudget;
        worksheet.getCell(currentRow, 9).numFmt = "#,##0";
        worksheet.getCell(currentRow, 10).value =
          depense.totalCompteAdministratif + depense.totalBudget;
        worksheet.getCell(currentRow, 10).numFmt = "#,##0";
      }

      // Bordures
      for (let col = 1; col <= 10; col++) {
        const cell = worksheet.getCell(currentRow, col);
        cell.alignment = { vertical: "middle" };
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      }

      worksheet.getRow(currentRow).height = 18;
      currentRow++;
    }

    // ==================== SOUS-TOTAUX (si TOUTES) ====================

    if (!typeSection) {
      // TOTAL FONCTIONNEMENT
      if (
        totauxRecettes.FONCTIONNEMENT.totalBudget > 0 ||
        totauxDepenses.FONCTIONNEMENT.totalBudget > 0
      ) {
        // RECETTES
        worksheet.getCell(currentRow, 2).value = "TOTAL FONCTIONNEMENT";
        worksheet.getCell(currentRow, 3).value =
          totauxRecettes.FONCTIONNEMENT.totalCompteAdministratif;
        worksheet.getCell(currentRow, 3).numFmt = "#,##0";
        worksheet.getCell(currentRow, 4).value =
          totauxRecettes.FONCTIONNEMENT.totalBudget;
        worksheet.getCell(currentRow, 4).numFmt = "#,##0";
        worksheet.getCell(currentRow, 5).value =
          totauxRecettes.FONCTIONNEMENT.totalOperations;
        worksheet.getCell(currentRow, 5).numFmt = "#,##0";

        // DÉPENSES
        worksheet.getCell(currentRow, 7).value = "TOTAL FONCTIONNEMENT";
        worksheet.getCell(currentRow, 8).value =
          totauxDepenses.FONCTIONNEMENT.totalCompteAdministratif;
        worksheet.getCell(currentRow, 8).numFmt = "#,##0";
        worksheet.getCell(currentRow, 9).value =
          totauxDepenses.FONCTIONNEMENT.totalBudget;
        worksheet.getCell(currentRow, 9).numFmt = "#,##0";
        worksheet.getCell(currentRow, 10).value =
          totauxDepenses.FONCTIONNEMENT.totalOperations;
        worksheet.getCell(currentRow, 10).numFmt = "#,##0";

        for (let col = 1; col <= 10; col++) {
          const cell = worksheet.getCell(currentRow, col);
          cell.font = { bold: true };
          cell.alignment = { vertical: "middle", horizontal: "right" };
          cell.border = {
            top: { style: "medium" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" },
          };
        }
        worksheet.getRow(currentRow).height = 20;
        currentRow++;
      }

      // TOTAL INVESTISSEMENT
      if (
        totauxRecettes.INVESTISSEMENT.totalBudget > 0 ||
        totauxDepenses.INVESTISSEMENT.totalBudget > 0
      ) {
        // RECETTES
        worksheet.getCell(currentRow, 2).value = "TOTAL INVESTISSEMENT";
        worksheet.getCell(currentRow, 3).value =
          totauxRecettes.INVESTISSEMENT.totalCompteAdministratif;
        worksheet.getCell(currentRow, 3).numFmt = "#,##0";
        worksheet.getCell(currentRow, 4).value =
          totauxRecettes.INVESTISSEMENT.totalBudget;
        worksheet.getCell(currentRow, 4).numFmt = "#,##0";
        worksheet.getCell(currentRow, 5).value =
          totauxRecettes.INVESTISSEMENT.totalOperations;
        worksheet.getCell(currentRow, 5).numFmt = "#,##0";

        // DÉPENSES
        worksheet.getCell(currentRow, 7).value = "TOTAL INVESTISSEMENT";
        worksheet.getCell(currentRow, 8).value =
          totauxDepenses.INVESTISSEMENT.totalCompteAdministratif;
        worksheet.getCell(currentRow, 8).numFmt = "#,##0";
        worksheet.getCell(currentRow, 9).value =
          totauxDepenses.INVESTISSEMENT.totalBudget;
        worksheet.getCell(currentRow, 9).numFmt = "#,##0";
        worksheet.getCell(currentRow, 10).value =
          totauxDepenses.INVESTISSEMENT.totalOperations;
        worksheet.getCell(currentRow, 10).numFmt = "#,##0";

        for (let col = 1; col <= 10; col++) {
          const cell = worksheet.getCell(currentRow, col);
          cell.font = { bold: true };
          cell.alignment = { vertical: "middle", horizontal: "right" };
          cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "medium" },
            right: { style: "thin" },
          };
        }
        worksheet.getRow(currentRow).height = 20;
        currentRow++;
      }
    }

    // ==================== TOTAUX GÉNÉRAUX ====================

    // ✅ AFFICHER UNIQUEMENT LA COLONNE BUDGET
    // RECETTES
    worksheet.getCell(currentRow, 2).value = "TOTAL GÉNÉRAL RECETTES";
    worksheet.getCell(currentRow, 4).value = totalGeneralRecettes; // ✅ Colonne BUDGET
    worksheet.getCell(currentRow, 4).numFmt = "#,##0";

    // DÉPENSES
    worksheet.getCell(currentRow, 7).value = "TOTAL GÉNÉRAL DÉPENSES";
    worksheet.getCell(currentRow, 9).value = totalGeneralDepenses; // ✅ Colonne BUDGET
    worksheet.getCell(currentRow, 9).numFmt = "#,##0";

    for (let col = 1; col <= 10; col++) {
      const cell = worksheet.getCell(currentRow, col);
      cell.font = { bold: true, size: 11 };
      cell.alignment = { vertical: "middle", horizontal: "right" };
      cell.border = {
        top: { style: "medium" },
        left: { style: "medium" },
        bottom: { style: "medium" },
        right: { style: "medium" },
      };
    }
    worksheet.getRow(currentRow).height = 24;
    currentRow++;

    // Ligne vide
    currentRow++;

    // ==================== SOLDE ====================

    worksheet.getCell(currentRow, 1).value = "SOLDE";
    worksheet.getCell(currentRow, 4).value = solde; // ✅ RECETTES - DÉPENSES
    worksheet.getCell(currentRow, 4).numFmt = "#,##0";

    for (let col = 1; col <= 10; col++) {
      const cell = worksheet.getCell(currentRow, col);
      cell.font = { bold: true, size: 12 };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "medium" },
        left: { style: "medium" },
        bottom: { style: "medium" },
        right: { style: "medium" },
      };
    }
    worksheet.getRow(currentRow).height = 26;

    // Générer le fichier
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    const filename = `Tableaux_Equilibre_${annee}_${communeInfo.nomCommune.replace(
      /\s+/g,
      "_"
    )}${sectionText.replace(/\s+/g, "_")}.xlsx`;
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Erreur export Excel tableaux équilibre:", error);
    res.status(500).json({ message: error.message });
  }
};
