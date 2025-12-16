// backend/src/controllers/rapportController.js
import { PrismaClient } from "@prisma/client";
import ExcelJS from "exceljs";

const prisma = new PrismaClient();

// ==================== FONCTIONS UTILITAIRES ====================

/*
 * Fonction pour construire les données du rapport à partir des programmes
 */
const buildRapportData = (programmes) => {
  const rapportData = [];

  programmes.forEach((programme) => {
    if (programme.actions.length === 0) {
      // Si le programme n'a pas d'actions, on l'affiche quand même
      rapportData.push({
        typeProgramme: programme.typeProgramme,
        objectifGlobal: programme.objectifGlobal || "",
        indicateurImpact: programme.indicateur || "",
        nomAction: "",
        objectifSpecifique: "",
        indicateurEffet: "",
        nomActivite: "",
        resultatsAttendus: "",
        indicateurResultats: "",
        annee: programme.annee,
        communeId: programme.communeId,
        commune: programme.commune,
        programmeId: programme.id,
        actionId: null,
        activiteId: null,
      });
    } else {
      programme.actions.forEach((action) => {
        if (action.activites.length === 0) {
          // Si l'action n'a pas d'activités
          rapportData.push({
            typeProgramme: programme.typeProgramme,
            objectifGlobal: programme.objectifGlobal || "",
            indicateurImpact: programme.indicateur || "",
            nomAction: action.nomAction,
            objectifSpecifique: action.objectifSpecifique || "",
            indicateurEffet: action.indicateur || "",
            nomActivite: "",
            resultatsAttendus: "",
            indicateurResultats: "",
            annee: programme.annee,
            communeId: programme.communeId,
            commune: programme.commune,
            programmeId: programme.id,
            actionId: action.id,
            activiteId: null,
          });
        } else {
          action.activites.forEach((activite) => {
            rapportData.push({
              typeProgramme: programme.typeProgramme,
              objectifGlobal: programme.objectifGlobal || "",
              indicateurImpact: programme.indicateur || "",
              nomAction: action.nomAction,
              objectifSpecifique: action.objectifSpecifique || "",
              indicateurEffet: action.indicateur || "",
              nomActivite: activite.nomActivite,
              resultatsAttendus: activite.resultatsAttendus || "",
              indicateurResultats: activite.indicateurResultats || "",
              annee: programme.annee,
              communeId: programme.communeId,
              commune: programme.commune,
              programmeId: programme.id,
              actionId: action.id,
              activiteId: activite.id,
            });
          });
        }
      });
    }
  });

  return rapportData;
};

// ==================== RAPPORTS POUR USER (COMMUNES) ====================
export const getRapports = async (req, res) => {
  try {
    const { role, communeId } = req.user;
    const { annee } = req.query;

    console.log("🔍 [BACKEND] getRapports - Paramètres reçus:", {
      role,
      communeId,
      annee,
      query: req.query,
    });

    let where = {};

    // Filtrage par commune pour USER
    if (role === "USER" && communeId) {
      where.communeId = communeId;
      console.log("🏙️ [BACKEND] Filtre commune appliqué:", communeId);
    }

    // Filtre par année
    if (annee) {
      where.annee = parseInt(annee);
      console.log("📅 [BACKEND] Filtre année appliqué:", parseInt(annee));
    }

    // Ne récupérer que les programmes approuvés pour les USER
    {/*if (role === "USER") {
      where.statut = "APPROUVE";
      console.log("✅ [BACKEND] Filtre statut appliqué: APPROUVE");
    }*/}

     // ✅ NOUVEAU CODE : Afficher TOUS les statuts
    console.log('✅ [BACKEND] Aucun filtre de statut - Tous les programmes visibles');

    console.log('🔍 [BACKEND] Clause WHERE finale:', JSON.stringify(where, null, 2));

    console.log(
      "🔍 [BACKEND] Clause WHERE finale:",
      JSON.stringify(where, null, 2)
    );

    const programmes = await prisma.programme.findMany({
      where,
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        actions: {
          include: {
            activites: {
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: [
        { typeProgramme: "asc" },
        { annee: "desc" },
        { createdAt: "asc" },
      ],
    });

    console.log("📊 [BACKEND] Programmes trouvés:", {
      nombre: programmes.length,
      types: [...new Set(programmes.map((p) => p.typeProgramme))],
      annees: [...new Set(programmes.map((p) => p.annee))],
    });

    // ✅ Afficher les détails de chaque programme pour debug
    programmes.forEach((prog, index) => {
      console.log(`📌 Programme ${index + 1}:`, {
        id: prog.id,
        type: prog.typeProgramme,
        annee: prog.annee,
        statut: prog.statut,
        nombreActions: prog.actions.length,
        communeId: prog.communeId,
      });
    });

    const rapportData = buildRapportData(programmes);

    console.log('📊 [BACKEND] Données rapport construites:', {
      nombreEntrees: rapportData.length,
      typesUniques: [...new Set(rapportData.map(r => r.typeProgramme))],
      anneesUniques: [...new Set(rapportData.map(r => r.annee))]
    });



    // ✅ AJOUT DES STATISTIQUES POUR L'UTILISATEUR
    const stats = {
      total: rapportData.length,
      parTypeProgramme: {},
      parAnnee: {},
    };

    rapportData.forEach((item) => {
      const type = item.typeProgramme;
      const annee = item.annee.toString();

      stats.parTypeProgramme[type] = (stats.parTypeProgramme[type] || 0) + 1;
      stats.parAnnee[annee] = (stats.parAnnee[annee] || 0) + 1;
    });

    console.log('📈 [BACKEND] Statistiques calculées:', stats);

    res.json({
      rapports: rapportData,
      statistiques: stats, // ✅ AJOUT ICI
    });
  } catch (error) {
    console.error("Erreur récupération rapports:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== RAPPORTS POUR ADMIN ====================
export const getRapportsForAdmin = async (req, res) => {
  try {
    const { communeId, annee, statut } = req.query;

    let where = {};

    // Filtres pour l'admin
    if (communeId) where.communeId = communeId;
    if (annee) where.annee = parseInt(annee);
    if (statut) where.statut = statut;

    const programmes = await prisma.programme.findMany({
      where,
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        actions: {
          include: {
            activites: {
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: [
        { commune: { nomCommune: "asc" } },
        { typeProgramme: "asc" },
        { annee: "desc" },
        { createdAt: "asc" },
      ],
    });

    const rapportData = buildRapportData(programmes);

    // Statistiques
    const stats = {
      total: rapportData.length,
      parCommune: {},
      parTypeProgramme: {},
      parAnnee: {},
    };

    rapportData.forEach((item) => {
      const communeName = item.commune?.nomCommune || "N/A";
      const type = item.typeProgramme;
      const annee = item.annee.toString();

      stats.parCommune[communeName] = (stats.parCommune[communeName] || 0) + 1;
      stats.parTypeProgramme[type] = (stats.parTypeProgramme[type] || 0) + 1;
      stats.parAnnee[annee] = (stats.parAnnee[annee] || 0) + 1;
    });

    res.json({
      rapports: rapportData,
      statistiques: stats,
    });
  } catch (error) {
    console.error("Erreur récupération rapports admin:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== ANNÉES DISPONIBLES ====================
export const getAvailableYears = async (req, res) => {
  try {
    const { role, communeId } = req.user;

    let where = {};
    if (role === "USER" && communeId) {
      where.communeId = communeId;
      where.statut = "APPROUVE";
    }

    const programmes = await prisma.programme.findMany({
      where,
      select: { annee: true },
      distinct: ["annee"],
      orderBy: { annee: "desc" },
    });

    const years = programmes.map((p) => p.annee);

    res.json({ years });
  } catch (error) {
    console.error("Erreur récupération années:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== EXPORT EXCEL ====================
export const exportRapportToExcel = async (req, res) => {
  try {
    const { role, communeId } = req.user;
    const { annee } = req.query;

    if (!annee) {
      return res
        .status(400)
        .json({ message: "L'année est obligatoire pour l'export" });
    }

    let where = {
      annee: parseInt(annee),
    };

    // Filtrage par commune pour USER
    if (role === "USER" && communeId) {
      where.communeId = communeId;
      where.statut = "APPROUVE";
    }

    // Filtrage par commune pour ADMIN (depuis le query)
    if (role === "ADMIN" && req.query.communeId) {
      where.communeId = req.query.communeId;
    }

    const programmes = await prisma.programme.findMany({
      where,
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        actions: {
          include: {
            activites: {
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: [{ typeProgramme: "asc" }, { createdAt: "asc" }],
    });

    if (programmes.length === 0) {
      return res.status(404).json({
        message: "Aucune donnée disponible pour l'export",
      });
    }

    // Créer le workbook Excel
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Cadre Logique");

    // Définir la largeur des colonnes
    worksheet.columns = [
      { key: "typeProgramme", width: 25 },
      { key: "objectifGlobal", width: 30 },
      { key: "indicateurImpact", width: 25 },
      { key: "nomAction", width: 30 },
      { key: "objectifSpecifique", width: 30 },
      { key: "indicateurEffet", width: 25 },
      { key: "nomActivite", width: 35 },
      { key: "resultatsAttendus", width: 30 },
      { key: "indicateurResultats", width: 25 },
    ];

    // ==================== CRÉATION DES EN-TÊTES EXCEL ====================

    // Récupérer les informations de la commune pour l'en-tête
    let communeInfo = null;

    // Pour USER : utiliser sa commune
    if (role === "USER" && communeId) {
      communeInfo = await prisma.commune.findUnique({
        where: { id: communeId },
        include: { district: true },
      });
    }

    // Pour ADMIN : utiliser la commune du filtre (req.query.communeId)
    if (role === "ADMIN" && req.query.communeId) {
      communeInfo = await prisma.commune.findUnique({
        where: { id: req.query.communeId },
        include: { district: true },
      });
    }

    let currentRowIndex = 1;

    // EN-TÊTES DISTRICT ET COMMUNE (seulement si commune trouvée)
    if (communeInfo) {
      // Ligne 1 : DISTRICT
      const districtRow = worksheet.addRow([
        `DISTRICT : ${communeInfo.district.nomDistrict.toUpperCase()}`,
      ]);
      worksheet.mergeCells(currentRowIndex, 1, currentRowIndex, 9);
      districtRow.height = 25;
      districtRow.font = { size: 14, bold: true, color: { argb: "FF000000" } };
      districtRow.alignment = { vertical: "middle", horizontal: "left" };
      districtRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFE6B8FF" }, // Violet clair comme dans l'image
      };
      districtRow.eachCell((cell) => {
        cell.border = {
          top: { style: "thick", color: { argb: "FF000000" } },
          left: { style: "thick", color: { argb: "FF000000" } },
          bottom: { style: "thick", color: { argb: "FF000000" } },
          right: { style: "thick", color: { argb: "FF000000" } },
        };
      });
      currentRowIndex++;

      // Ligne 2 : COMMUNES
      const communeRow = worksheet.addRow([
        `COMMUNES : ${communeInfo.nomCommune.toUpperCase()}`,
      ]);
      worksheet.mergeCells(currentRowIndex, 1, currentRowIndex, 9);
      communeRow.height = 25;
      communeRow.font = { size: 14, bold: true, color: { argb: "FF000000" } };
      communeRow.alignment = { vertical: "middle", horizontal: "left" };
      communeRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFE6B8FF" }, // Violet clair comme dans l'image
      };
      communeRow.eachCell((cell) => {
        cell.border = {
          top: { style: "thick", color: { argb: "FF000000" } },
          left: { style: "thick", color: { argb: "FF000000" } },
          bottom: { style: "thick", color: { argb: "FF000000" } },
          right: { style: "thick", color: { argb: "FF000000" } },
        };
      });
      currentRowIndex++;
    }

    // Ligne suivante : TITRE PRINCIPAL AVEC ANNÉE
    const titleRow = worksheet.addRow([`CADRE LOGIQUE - ANNÉE ${annee}`]);
    worksheet.mergeCells(currentRowIndex, 1, currentRowIndex, 9);
    titleRow.height = 30;
    titleRow.font = { size: 16, bold: true, color: { argb: "FFFFFFFF" } };
    titleRow.alignment = { vertical: "middle", horizontal: "center" };
    titleRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF4472C4" },
    };
    titleRow.eachCell((cell) => {
      cell.border = {
        top: { style: "thick", color: { argb: "FF000000" } },
        left: { style: "thick", color: { argb: "FF000000" } },
        bottom: { style: "thick", color: { argb: "FF000000" } },
        right: { style: "thick", color: { argb: "FF000000" } },
      };
    });
    currentRowIndex++;

    // Ligne suivante : EN-TÊTES DES COLONNES
    const headerRow = worksheet.addRow([
      "PROGRAMME",
      "OBJECTIF GLOBAL",
      "INDICATEUR D'IMPACT",
      "ACTIONS",
      "OBJECTIFS SPÉCIFIQUES",
      "INDICATEUR D'EFFET",
      "ACTIVITES",
      "RESULTATS ATTENDUS",
      "INDICATEUR DE RESULTATS",
    ]);

    headerRow.height = 40;
    headerRow.font = { bold: true, size: 11, color: { argb: "FFFFFFFF" } };
    headerRow.alignment = {
      vertical: "middle",
      horizontal: "center",
      wrapText: true,
    };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF5B9BD5" },
    };

    // Appliquer les bordures aux en-têtes
    headerRow.eachCell((cell) => {
      cell.border = {
        top: { style: "thick", color: { argb: "FF000000" } },
        left: { style: "thick", color: { argb: "FF000000" } },
        bottom: { style: "thick", color: { argb: "FF000000" } },
        right: { style: "thick", color: { argb: "FF000000" } },
      };
    });

    currentRowIndex++;

    // ==================== FIN DES EN-TÊTES ====================

    // Construire les données du rapport
    const rapportData = buildRapportData(programmes);

    // Grouper les données pour les fusions
    let currentRow = currentRowIndex; // Commence après les en-têtes
    let programmeStartRow = currentRow;
    let actionStartRow = currentRow;
    let currentProgrammeId = null;
    let currentActionId = null;

    rapportData.forEach((item, index) => {
      const isNewProgramme = item.programmeId !== currentProgrammeId;
      const isNewAction = item.actionId !== currentActionId;

      // Ajouter la ligne
      const row = worksheet.addRow([
        item.typeProgramme.replace(/_/g, " "),
        item.objectifGlobal,
        item.indicateurImpact,
        item.nomAction,
        item.objectifSpecifique,
        item.indicateurEffet,
        item.nomActivite,
        item.resultatsAttendus,
        item.indicateurResultats,
      ]);

      // Style de la ligne
      row.height = 25;
      row.alignment = {
        vertical: "middle",
        horizontal: "left",
        wrapText: true,
      };
      row.font = { size: 10 };

      // Bordures
      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin", color: { argb: "FF000000" } },
          left: { style: "thin", color: { argb: "FF000000" } },
          bottom: { style: "thin", color: { argb: "FF000000" } },
          right: { style: "thin", color: { argb: "FF000000" } },
        };
      });

      // Gestion des fusions pour le nouveau programme
      if (isNewProgramme && currentProgrammeId !== null) {
        // Fusionner les cellules du programme précédent
        if (currentRow > programmeStartRow) {
          worksheet.mergeCells(programmeStartRow, 1, currentRow - 1, 1); // Type Programme
          worksheet.mergeCells(programmeStartRow, 2, currentRow - 1, 2); // Objectif Global
          worksheet.mergeCells(programmeStartRow, 3, currentRow - 1, 3); // Indicateur Impact
        }
        programmeStartRow = currentRow;
      }

      // Gestion des fusions pour la nouvelle action
      if (isNewAction && currentActionId !== null) {
        // Fusionner les cellules de l'action précédente
        if (currentRow > actionStartRow) {
          worksheet.mergeCells(actionStartRow, 4, currentRow - 1, 4); // Nom Action
          worksheet.mergeCells(actionStartRow, 5, currentRow - 1, 5); // Objectif Spécifique
          worksheet.mergeCells(actionStartRow, 6, currentRow - 1, 6); // Indicateur Effet
        }
        actionStartRow = currentRow;
      }

      currentProgrammeId = item.programmeId;
      currentActionId = item.actionId;
      currentRow++;

      // Dernière ligne : fusionner les cellules restantes
      if (index === rapportData.length - 1) {
        if (currentRow > programmeStartRow) {
          worksheet.mergeCells(programmeStartRow, 1, currentRow - 1, 1);
          worksheet.mergeCells(programmeStartRow, 2, currentRow - 1, 2);
          worksheet.mergeCells(programmeStartRow, 3, currentRow - 1, 3);
        }
        if (currentRow > actionStartRow) {
          worksheet.mergeCells(actionStartRow, 4, currentRow - 1, 4);
          worksheet.mergeCells(actionStartRow, 5, currentRow - 1, 5);
          worksheet.mergeCells(actionStartRow, 6, currentRow - 1, 6);
        }
      }
    });

    // Aligner verticalement et horizontalement les cellules fusionnées
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > currentRowIndex - 1) {
        // Sauter les en-têtes
        row.eachCell((cell) => {
          cell.alignment = {
            vertical: "middle",
            horizontal: "left",
            wrapText: true,
          };
        });
      }
    });

    // Générer le fichier
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    // Nom du fichier
    let filename = `Cadre_Logique_${annee}`;
    if (communeInfo) {
      filename += `_${communeInfo.nomCommune.replace(/\s+/g, "_")}`;
    }
    filename += ".xlsx";

    res.setHeader("Content-Disposition", `attachment; filename=${filename}`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Erreur export Excel:", error);
    res.status(500).json({ message: error.message });
  }
};
