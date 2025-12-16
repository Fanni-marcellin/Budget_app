//src/controllers/depenseController.js - Contrôleur complet pour les Dépenses
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// ==================== DÉPENSES POUR USER (COMMUNES) ====================

// Fonction de validation du numéro enfant
const validateNumeroEnfant = (numeroEnfant, numeroParent) => {
  const numeroEnfantStr = numeroEnfant.toString();
  const numeroParentStr = numeroParent.toString();

  // Le numéro enfant doit commencer par le numéro parent
  return numeroEnfantStr.startsWith(numeroParentStr);
};

// Créer une dépense (USER seulement)
export const createDepense = async (req, res) => {
  const {
    numero,
    libelle,
    compteAdministratif,
    budgetPrevisionnel,
    typeSection,
    annee,
    compteId,
    activiteId,
  } = req.body;
  const { role, communeId } = req.user;

  try {
    // NOUVELLE VALIDATION : Vérifier le compte parent
    const compte = await prisma.compte.findUnique({
      where: { id: compteId },
    });

    if (!compte) {
      return res.status(404).json({ message: "Compte non trouvé." });
    }

    // VALIDATION CRITIQUE : Le numéro enfant doit commencer par le numéro parent
    if (!validateNumeroEnfant(numero, compte.numero)) {
      return res.status(400).json({
        message: `Le numéro de dépense (${numero}) doit commencer par le numéro du compte parent (${compte.numero}). Par exemple: ${compte.numero}01, ${compte.numero}25, etc.`,
      });
    }

    {
      /* Vérifier que le compte existe et appartient à la commune
    const compte = await prisma.compte.findUnique({
      where: { id: compteId }
    });

    if (!compte) {
      return res.status(404).json({ message: 'Compte non trouvé.' });
    }*/
    }

    // Seuls les USER peuvent créer des dépenses
    if (role !== "USER") {
      return res.status(403).json({
        message: "Seules les communes peuvent créer des dépenses.",
      });
    }

    // Validation du numéro (doit être 3 ou 4 chiffres)
    const numeroInt = parseInt(numero);
    if (isNaN(numeroInt) || numeroInt < 100 || numeroInt > 9999) {
      return res.status(400).json({
        message: "Le numéro de dépense doit être 3 ou 4 chiffres (100-9999).",
      });
    }

    if (compte.communeId !== communeId) {
      return res.status(403).json({
        message: "Ce compte n'appartient pas à votre commune.",
      });
    }

    if (compte.typeCompte !== "DEPENSE") {
      return res.status(400).json({
        message: "Le compte sélectionné n'est pas un compte de dépense.",
      });
    }

    // Vérifier la cohérence du numéro (doit commencer par le numéro du compte)
    const numeroCompteStr = compte.numero.toString();
    const numeroDepenseStr = numeroInt.toString();
    if (!numeroDepenseStr.startsWith(numeroCompteStr)) {
      return res.status(400).json({
        message: `Le numéro de dépense doit commencer par ${numeroCompteStr} (numéro du compte parent).`,
      });
    }

    // Vérifier si le numéro de dépense existe déjà pour cette commune
    const existingDepense = await prisma.depense.findUnique({
      where: {
        numero_annee_communeId: {  // ✅ Nouveau nom de contrainte
          numero: numeroInt,
          annee: parseInt(annee),  // ✅ AJOUT DE L'ANNÉE
          communeId: communeId,
        }, 
      },
    });

    if (existingDepense) {
      return res.status(400).json({
        message: `Le numéro de dépense ${numeroInt} existe déjà pour votre commune.`,
      });
    }

    // Si activiteId est fourni, vérifier qu'elle appartient à la commune
    if (activiteId) {
      const activite = await prisma.activite.findUnique({
        where: { id: activiteId },
        include: {
          action: {
            include: {
              programme: true,
            },
          },
        },
      });

      if (!activite || activite.action.programme.communeId !== communeId) {
        return res.status(403).json({
          message: "Cette activité n'appartient pas à votre commune.",
        });
      }
    }

    // Validation des montants
    const compteAdminFloat = parseFloat(compteAdministratif);
    const budgetPrevFloat = parseFloat(budgetPrevisionnel);

    if (isNaN(compteAdminFloat) || compteAdminFloat < 0) {
      return res.status(400).json({
        message: "Le compte administratif doit être un nombre positif.",
      });
    }

    if (isNaN(budgetPrevFloat) || budgetPrevFloat < 0) {
      return res.status(400).json({
        message: "Le budget prévisionnel doit être un nombre positif.",
      });
    }

    const depense = await prisma.depense.create({
      data: {
        numero: numeroInt,
        libelle,
        compteAdministratif: compteAdminFloat,
        budgetPrevisionnel: budgetPrevFloat,
        typeSection,
        annee: parseInt(annee),
        communeId,
        compteId,
        ...(activiteId && { activiteId }),
      },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        compte: true,
        activite: {
          include: {
            action: {
              include: {
                programme: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json(depense);
  } catch (error) {
    console.error("Erreur création dépense:", error);
    res.status(400).json({ message: error.message });
  }
};

// Lister toutes les dépenses avec filtrage selon le rôle
export const getAllDepenses = async (req, res) => {
  try {
    const { role, communeId } = req.user;
    const { compteId, typeSection, annee, activiteId } = req.query;

    let where = {};

    // Filtrage par commune pour USER
    if (role === "USER" && communeId) {
      where.communeId = communeId;
    }

    // Filtres optionnels
    if (compteId) where.compteId = compteId;
    if (typeSection) where.typeSection = typeSection;
    if (annee) where.annee = parseInt(annee);
    if (activiteId) where.activiteId = activiteId;

    const depenses = await prisma.depense.findMany({
      where,
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        compte: true,
        activite: {
          include: {
            action: {
              include: {
                programme: true,
              },
            },
          },
        },
      },
      orderBy: [{ compte: { numero: "asc" } }, { numero: "asc" }],
    });

    res.json(depenses);
  } catch (error) {
    console.error("Erreur récupération dépenses:", error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une dépense par ID avec vérification des permissions
export const getDepenseById = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    const depense = await prisma.depense.findUnique({
      where: { id },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        compte: true,
        activite: {
          include: {
            action: {
              include: {
                programme: true,
              },
            },
          },
        },
      },
    });

    if (!depense) {
      return res.status(404).json({ message: "Dépense non trouvée." });
    }

    // Vérification des permissions pour USER
    if (role === "USER" && depense.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette dépense.",
      });
    }

    res.json(depense);
  } catch (error) {
    console.error("Erreur récupération dépense:", error);
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour une dépense (USER seulement)
export const updateDepense = async (req, res) => {
  const { id } = req.params;
  const {
    numero,
    libelle,
    compteAdministratif,
    budgetPrevisionnel,
    typeSection,
    annee,
    compteId,
    activiteId,
  } = req.body;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent modifier des dépenses
    if (role !== "USER") {
      return res.status(403).json({
        message: "Seules les communes peuvent modifier des dépenses.",
      });
    }

    // Récupérer la dépense existante
    const existingDepense = await prisma.depense.findUnique({
      where: { id },
      include: { compte: true },
    });

    if (!existingDepense) {
      return res.status(404).json({ message: "Dépense non trouvée." });
    }

    // Vérification des permissions
    if (role === "USER" && existingDepense.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette dépense.",
      });
    }

    // NOUVELLE VALIDATION : Si le compteId ou le numero change
    const newCompteId = compteId || existingDepense.compteId;
    const newNumero = numero !== undefined ? numero : existingDepense.numero;

    const compte = await prisma.compte.findUnique({
      where: { id: newCompteId },
    });

    if (!compte) {
      return res.status(404).json({ message: "Compte non trouvé." });
    }

    // VALIDATION CRITIQUE : Le numéro enfant doit commencer par le numéro parent
    if (!validateNumeroEnfant(newNumero, compte.numero)) {
      return res.status(400).json({
        message: `Impossible de modifier : le numéro de dépense (${newNumero}) doit commencer par le numéro du compte parent sélectionné (${compte.numero}). Veuillez d'abord modifier le numéro pour qu'il corresponde au compte parent.`,
      });
    }

    // Vérification des permissions
    if (existingDepense.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette dépense.",
      });
    }

    let updateData = {};

    // Validation et mise à jour du numéro si fourni
    if (numero && parseInt(numero) !== existingDepense.numero) {
      const numeroInt = parseInt(numero);
      if (isNaN(numeroInt) || numeroInt < 100 || numeroInt > 9999) {
        return res.status(400).json({
          message: "Le numéro de dépense doit être 3 ou 4 chiffres (100-9999).",
        });
      }

      // Vérifier la cohérence avec le compte
      const compte = compteId
        ? await prisma.compte.findUnique({ where: { id: compteId } })
        : existingDepense.compte;

      const numeroCompteStr = compte.numero.toString();
      const numeroDepenseStr = numeroInt.toString();
      if (!numeroDepenseStr.startsWith(numeroCompteStr)) {
        return res.status(400).json({
          message: `Le numéro de dépense doit commencer par ${numeroCompteStr} (numéro du compte parent).`,
        });
      }

      // Vérifier unicité
      const duplicateDepense = await prisma.depense.findFirst({
        where: {
          numero: numeroInt,
          annee: annee ? parseInt(annee) : existingDepense.annee,  // ✅ AJOUT DE L'ANNÉE
          communeId: communeId,
          id: { not: id },
        },
      });

      if (duplicateDepense) {
        return res.status(400).json({
          message: `Le numéro de dépense ${numeroInt} existe déjà pour votre commune.`,
        });
      }

      updateData.numero = numeroInt;
    }

    // Validation et mise à jour du compte si fourni
    if (compteId && compteId !== existingDepense.compteId) {
      const compte = await prisma.compte.findUnique({
        where: { id: compteId },
      });

      if (!compte || compte.communeId !== communeId) {
        return res.status(403).json({
          message: "Ce compte n'appartient pas à votre commune.",
        });
      }

      if (compte.typeCompte !== "DEPENSE") {
        return res.status(400).json({
          message: "Le compte sélectionné n'est pas un compte de dépense.",
        });
      }

      updateData.compteId = compteId;
    }

    // Validation des autres champs
    if (libelle) updateData.libelle = libelle;
    if (typeSection) updateData.typeSection = typeSection;
    if (annee) updateData.annee = parseInt(annee);

    if (compteAdministratif) {
      const compteAdminFloat = parseFloat(compteAdministratif);
      if (isNaN(compteAdminFloat) || compteAdminFloat < 0) {
        return res.status(400).json({
          message: "Le compte administratif doit être un nombre positif.",
        });
      }
      updateData.compteAdministratif = compteAdminFloat;
    }

    if (budgetPrevisionnel) {
      const budgetPrevFloat = parseFloat(budgetPrevisionnel);
      if (isNaN(budgetPrevFloat) || budgetPrevFloat < 0) {
        return res.status(400).json({
          message: "Le budget prévisionnel doit être un nombre positif.",
        });
      }
      updateData.budgetPrevisionnel = budgetPrevFloat;
    }

    // Gestion de l'activité
    if (activiteId !== undefined) {
      if (activiteId) {
        const activite = await prisma.activite.findUnique({
          where: { id: activiteId },
          include: {
            action: {
              include: {
                programme: true,
              },
            },
          },
        });

        if (!activite || activite.action.programme.communeId !== communeId) {
          return res.status(403).json({
            message: "Cette activité n'appartient pas à votre commune.",
          });
        }
      }
      updateData.activiteId = activiteId || null;
    }

    // Mettre à jour
    const depense = await prisma.depense.update({
      where: { id },
      data: {
        numero: newNumero,
        libelle,
        compteAdministratif,
        budgetPrevisionnel,
        typeSection,
        annee,
        ...(compteId && { compteId }),
        ...(activiteId !== undefined && { activiteId: activiteId || null }),
      },
      include: {
        compte: true,
        activite: {
          include: {
            action: {
              include: {
                programme: true,
              },
            },
          },
        },
        commune: {
          include: {
            district: true,
          },
        },
      },
    });

    res.json(depense);
  } catch (error) {
    console.error("Erreur mise à jour dépense:", error);
    res.status(400).json({ message: error.message });
  }
};

// Supprimer une dépense (USER seulement)
export const deleteDepense = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent supprimer des dépenses
    if (role !== "USER") {
      return res.status(403).json({
        message: "Seules les communes peuvent supprimer des dépenses.",
      });
    }

    const depense = await prisma.depense.findUnique({
      where: { id },
    });

    if (!depense) {
      return res.status(404).json({ message: "Dépense non trouvée." });
    }

    // Vérification des permissions
    if (depense.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à cette dépense.",
      });
    }

    await prisma.depense.delete({ where: { id } });

    res.json({ message: "Dépense supprimée avec succès." });
  } catch (error) {
    console.error("Erreur suppression dépense:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== DÉPENSES POUR ADMIN (LECTURE SEULE) ====================

// Obtenir toutes les dépenses pour supervision ADMIN
export const getDepensesForAdmin = async (req, res) => {
  try {
    const { communeId, districtId, compteId, typeSection, annee } = req.query;

    let where = {};

    // Filtres optionnels pour l'admin
    if (communeId) {
      where.communeId = communeId;
    }

    if (districtId) {
      where.commune = { districtId };
    }

    if (compteId) {
      where.compteId = compteId;
    }

    if (typeSection) {
      where.typeSection = typeSection;
    }

    if (annee) {
      where.annee = parseInt(annee);
    }

    const depenses = await prisma.depense.findMany({
      where,
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        compte: true,
        activite: {
          include: {
            action: {
              include: {
                programme: true,
              },
            },
          },
        },
      },
      orderBy: [
        { commune: { nomCommune: "asc" } },
        { compte: { numero: "asc" } },
        { numero: "asc" },
      ],
    });

    // Ajouter des statistiques
    const stats = {
      total: depenses.length,
      parCommune: {},
      parType: {
        FONCTIONNEMENT: depenses.filter(
          (d) => d.typeSection === "FONCTIONNEMENT"
        ).length,
        INVESTISSEMENT: depenses.filter(
          (d) => d.typeSection === "INVESTISSEMENT"
        ).length,
      },
      montants: {
        totalCompteAdministratif: depenses.reduce(
          (sum, d) => sum + d.compteAdministratif,
          0
        ),
        totalBudgetPrevisionnel: depenses.reduce(
          (sum, d) => sum + d.budgetPrevisionnel,
          0
        ),
      },
      avecActivite: depenses.filter((d) => d.activiteId).length,
      sansActivite: depenses.filter((d) => !d.activiteId).length,
    };

    depenses.forEach((depense) => {
      const communeName = depense.commune.nomCommune;
      stats.parCommune[communeName] = (stats.parCommune[communeName] || 0) + 1;
    });

    res.json({
      depenses,
      statistiques: stats,
    });
  } catch (error) {
    console.error("Erreur récupération dépenses admin:", error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les statistiques des dépenses (ADMIN)
export const getDepensesStats = async (req, res) => {
  try {
    const stats = await prisma.depense.aggregate({
      _count: true,
      _sum: {
        compteAdministratif: true,
        budgetPrevisionnel: true,
      },
      _avg: {
        compteAdministratif: true,
        budgetPrevisionnel: true,
      },
    });

    const depensesByType = await prisma.depense.groupBy({
      by: ["typeSection"],
      _count: {
        id: true,
      },
      _sum: {
        compteAdministratif: true,
        budgetPrevisionnel: true,
      },
    });

    const depensesByAnnee = await prisma.depense.groupBy({
      by: ["annee"],
      _count: {
        id: true,
      },
      _sum: {
        compteAdministratif: true,
        budgetPrevisionnel: true,
      },
      orderBy: {
        annee: "desc",
      },
    });

    res.json({
      globalStats: stats,
      depensesParType: depensesByType,
      depensesParAnnee: depensesByAnnee,
    });
  } catch (error) {
    console.error("Erreur statistiques dépenses:", error);
    res.status(500).json({ message: error.message });
  }
};