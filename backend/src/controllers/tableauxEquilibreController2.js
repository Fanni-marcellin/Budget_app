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

// ==================== IMPRESSION PDF ====================
export const imprimerTableauxEquilibre = async (req, res) => {
  try {
    const { role, communeId: userCommuneId } = req.user;
    const {
      annee,
      typeSection,
      orientation = "portrait",
      format = "A4",
    } = req.query;

    if (!annee) {
      return res
        .status(400)
        .json({ message: "L'année est obligatoire pour l'impression" });
    }

    let communeId = userCommuneId;

    if (role === "ADMIN" && req.query.communeId) {
      communeId = req.query.communeId;
    }

    if (!communeId) {
      return res.status(400).json({
        message: "La commune est obligatoire pour l'impression",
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

    let totalGeneralRecettes = 0;
    let totalGeneralDepenses = 0;

    comptesParentsRecettes.forEach((compte) => {
      totalGeneralRecettes += compte.totalBudget;
    });

    comptesParentsDepenses.forEach((compte) => {
      totalGeneralDepenses += compte.totalBudget;
    });

    const solde = totalGeneralRecettes - totalGeneralDepenses;

    const sectionText =
      typeSection === "FONCTIONNEMENT"
        ? " - FONCTIONNEMENT"
        : typeSection === "INVESTISSEMENT"
        ? " - INVESTISSEMENT"
        : "";

    // Générer le HTML pour le PDF
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page {
      size: ${format} ${orientation};
      margin: 15mm;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Arial', sans-serif;
      font-size: ${orientation === "landscape" ? "9pt" : "10pt"};
      line-height: 1.4;
    }
    
    .header {
      text-align: center;
      margin-bottom: 15px;
      border-bottom: 3px solid #2563eb;
      padding-bottom: 10px;
    }
    
    .header h1 {
      font-size: 18pt;
      color: #1e40af;
      margin-bottom: 5px;
    }
    
    .header .info {
      font-size: 11pt;
      color: #4b5563;
      margin: 3px 0;
    }
    
    .solde-banner {
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      color: white;
      padding: 12px;
      border-radius: 8px;
      text-align: center;
      margin: 15px 0;
      font-weight: bold;
      font-size: 14pt;
    }
    
    .tables-container {
      display: flex;
      gap: 15px;
      margin-top: 15px;
    }
    
    .table-section {
      flex: 1;
    }
    
    .section-title {
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      color: white;
      padding: 10px;
      font-weight: bold;
      font-size: 12pt;
      text-align: center;
      border-radius: 5px 5px 0 0;
    }
    
    .section-subtitle {
      background: #f3f4f6;
      padding: 6px 10px;
      font-size: 9pt;
      text-align: center;
      border-bottom: 2px solid #e5e7eb;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 15px;
      font-size: ${orientation === "landscape" ? "8pt" : "9pt"};
    }
    
    th {
      background-color: #e5e7eb;
      padding: 6px 4px;
      text-align: left;
      font-weight: bold;
      font-size: 8pt;
      border: 1px solid #d1d5db;
    }
    
    th.text-right, td.text-right {
      text-align: right;
    }
    
    td {
      padding: 5px 4px;
      border: 1px solid #e5e7eb;
    }
    
    tr:hover {
      background-color: #f9fafb;
    }
    
    .compte-numero {
      color: #2563eb;
      font-weight: bold;
    }
    
    .compte-libelle {
      font-weight: 500;
    }
    
    .compte-elements {
      color: #6b7280;
      font-size: 7pt;
    }
    
    .montant-admin {
      color: #059669;
      font-weight: 500;
    }
    
    .montant-budget {
      color: #7c3aed;
      font-weight: 500;
    }
    
    .montant-total {
      font-weight: bold;
    }
    
    .total-section {
      background-color: #f0fdf4 !important;
      font-weight: bold;
    }
    
    .total-general {
      background-color: #dcfce7 !important;
      font-weight: bold;
      font-size: 10pt;
    }
    
    .resume {
      margin-top: 20px;
      padding: 15px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      background: #f9fafb;
    }
    
    .resume h3 {
      font-size: 12pt;
      margin-bottom: 10px;
      color: #1f2937;
    }
    
    .resume-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    
    .resume-card {
      padding: 10px;
      border-radius: 5px;
      text-align: center;
    }
    
    .resume-card.recettes {
      background: #dcfce7;
      border: 1px solid #86efac;
    }
    
    .resume-card.depenses {
      background: #fee2e2;
      border: 1px solid #fca5a5;
    }
    
    .resume-card.solde {
      background: #dbeafe;
      border: 1px solid #93c5fd;
    }
    
    .resume-label {
      font-size: 9pt;
      color: #4b5563;
      margin-bottom: 5px;
    }
    
    .resume-value {
      font-size: 14pt;
      font-weight: bold;
    }
    
    .footer {
      margin-top: 20px;
      text-align: center;
      font-size: 8pt;
      color: #6b7280;
      border-top: 1px solid #e5e7eb;
      padding-top: 10px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>TABLEAUX D'ÉQUILIBRE</h1>
    <div class="info"><strong>District :</strong> ${communeInfo.district.nomDistrict.toUpperCase()}</div>
    <div class="info"><strong>Commune :</strong> ${communeInfo.nomCommune.toUpperCase()}</div>
    <div class="info"><strong>Année :</strong> ${annee}${sectionText}</div>
  </div>
  
  <div class="solde-banner">
    SOLDE : ${new Intl.NumberFormat("fr-FR").format(Math.abs(solde))} Ar
    ${solde > 0 ? "(Excédent)" : solde < 0 ? "(Déficit)" : "(Équilibré)"}
  </div>
  
  <div class="tables-container">
    <!-- RECETTES -->
    <div class="table-section">
      <div class="section-title">📈 RECETTES</div>
      <div class="section-subtitle">Total: ${new Intl.NumberFormat(
        "fr-FR"
      ).format(totalGeneralRecettes)} Ar</div>
      
      <table>
        <thead>
          <tr>
            <th style="width: 8%">N°</th>
            <th style="width: 35%">Libellé</th>
            <th class="text-right" style="width: 19%">C.Admin</th>
            <th class="text-right" style="width: 19%">Budget</th>
            <th class="text-right" style="width: 19%">Total</th>
          </tr>
        </thead>
        <tbody>
          ${comptesParentsRecettes
            .map(
              (compte) => `
            <tr>
              <td class="compte-numero">${compte.compte.numero}</td>
              <td>
                <div class="compte-libelle">${compte.compte.nomCategorie}</div>
                <div class="compte-elements">${
                  compte.nombreEnfants
                } élément(s)</div>
              </td>
              <td class="text-right montant-admin">${new Intl.NumberFormat(
                "fr-FR"
              ).format(compte.totalCompteAdministratif)}</td>
              <td class="text-right montant-budget">${new Intl.NumberFormat(
                "fr-FR"
              ).format(compte.totalBudget)}</td>
              <td class="text-right montant-total">${new Intl.NumberFormat(
                "fr-FR"
              ).format(
                compte.totalCompteAdministratif + compte.totalBudget
              )}</td>
            </tr>
          `
            )
            .join("")}
          
          ${
            !typeSection && totauxRecettes.FONCTIONNEMENT.totalBudget > 0
              ? `
            <tr class="total-section">
              <td colspan="2">TOTAL FONCTIONNEMENT</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxRecettes.FONCTIONNEMENT.totalCompteAdministratif
              )}</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxRecettes.FONCTIONNEMENT.totalBudget
              )}</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxRecettes.FONCTIONNEMENT.totalOperations
              )}</td>
            </tr>
          `
              : ""
          }
          
          ${
            !typeSection && totauxRecettes.INVESTISSEMENT.totalBudget > 0
              ? `
            <tr class="total-section">
              <td colspan="2">TOTAL INVESTISSEMENT</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxRecettes.INVESTISSEMENT.totalCompteAdministratif
              )}</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxRecettes.INVESTISSEMENT.totalBudget
              )}</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxRecettes.INVESTISSEMENT.totalOperations
              )}</td>
            </tr>
          `
              : ""
          }
          
          <tr class="total-general">
            <td colspan="4">TOTAL GÉNÉRAL RECETTES</td>
            <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
              totalGeneralRecettes
            )} Ar</td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- DÉPENSES -->
    <div class="table-section">
      <div class="section-title">📉 DÉPENSES</div>
      <div class="section-subtitle">Total: ${new Intl.NumberFormat(
        "fr-FR"
      ).format(totalGeneralDepenses)} Ar</div>
      
      <table>
        <thead>
          <tr>
            <th style="width: 8%">N°</th>
            <th style="width: 35%">Libellé</th>
            <th class="text-right" style="width: 19%">C.Admin</th>
            <th class="text-right" style="width: 19%">Budget</th>
            <th class="text-right" style="width: 19%">Total</th>
          </tr>
        </thead>
        <tbody>
          ${comptesParentsDepenses
            .map(
              (compte) => `
            <tr>
              <td class="compte-numero">${compte.compte.numero}</td>
              <td>
                <div class="compte-libelle">${compte.compte.nomCategorie}</div>
                <div class="compte-elements">${
                  compte.nombreEnfants
                } élément(s)</div>
              </td>
              <td class="text-right montant-admin">${new Intl.NumberFormat(
                "fr-FR"
              ).format(compte.totalCompteAdministratif)}</td>
              <td class="text-right montant-budget">${new Intl.NumberFormat(
                "fr-FR"
              ).format(compte.totalBudget)}</td>
              <td class="text-right montant-total">${new Intl.NumberFormat(
                "fr-FR"
              ).format(
                compte.totalCompteAdministratif + compte.totalBudget
              )}</td>
            </tr>
          `
            )
            .join("")}
          
          ${
            !typeSection && totauxDepenses.FONCTIONNEMENT.totalBudget > 0
              ? `
            <tr class="total-section">
              <td colspan="2">TOTAL FONCTIONNEMENT</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxDepenses.FONCTIONNEMENT.totalCompteAdministratif
              )}</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxDepenses.FONCTIONNEMENT.totalBudget
              )}</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxDepenses.FONCTIONNEMENT.totalOperations
              )}</td>
            </tr>
          `
              : ""
          }
          
          ${
            !typeSection && totauxDepenses.INVESTISSEMENT.totalBudget > 0
              ? `
            <tr class="total-section">
              <td colspan="2">TOTAL INVESTISSEMENT</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxDepenses.INVESTISSEMENT.totalCompteAdministratif
              )}</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxDepenses.INVESTISSEMENT.totalBudget
              )}</td>
              <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
                totauxDepenses.INVESTISSEMENT.totalOperations
              )}</td>
            </tr>
          `
              : ""
          }
          
          <tr class="total-general">
            <td colspan="4">TOTAL GÉNÉRAL DÉPENSES</td>
            <td class="text-right">${new Intl.NumberFormat("fr-FR").format(
              totalGeneralDepenses
            )} Ar</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  
  <div class="resume">
    <h3>📊 Résumé de l'Équilibre Budgétaire</h3>
    <div class="resume-grid">
      <div class="resume-card recettes">
        <div class="resume-label">Total Recettes</div>
        <div class="resume-value" style="color: #059669">${new Intl.NumberFormat(
          "fr-FR"
        ).format(totalGeneralRecettes)} Ar</div>
      </div>
      <div class="resume-card depenses">
        <div class="resume-label">Total Dépenses</div>
        <div class="resume-value" style="color: #dc2626">${new Intl.NumberFormat(
          "fr-FR"
        ).format(totalGeneralDepenses)} Ar</div>
      </div>
      <div class="resume-card solde">
        <div class="resume-label">${
          solde > 0 ? "Excédent" : solde < 0 ? "Déficit" : "Équilibré"
        }</div>
        <div class="resume-value" style="color: #2563eb">${new Intl.NumberFormat(
          "fr-FR"
        ).format(Math.abs(solde))} Ar</div>
      </div>
    </div>
  </div>
  
  <div class="footer">
    Document généré le ${new Date().toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })} - Système de Gestion Budgétaire © 2025
  </div>
</body>
</html>
    `;

    // Générer le PDF
    const pdf = (await import("html-pdf-node")).default;

    const options = {
      format: format,
      orientation: orientation,
      printBackground: true,
      margin: { top: "15mm", right: "10mm", bottom: "15mm", left: "10mm" },
    };

    const file = { content: html };

    const pdfBuffer = await pdf.generatePdf(file, options);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Tableaux_Equilibre_${annee}_${communeInfo.nomCommune.replace(
        /\s+/g,
        "_"
      )}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Erreur impression tableaux équilibre:", error);
    res.status(500).json({ message: error.message });
  }
};
