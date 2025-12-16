//src/controllers/compteController.js - Contrôleur complet pour les Comptes
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// ==================== COMPTES POUR USER (COMMUNES) ====================

// Créer un compte (USER seulement)
export const createCompte = async (req, res) => {
  const { numero, nomCategorie, typeCompte } = req.body;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent créer des comptes
    if (role !== "USER") {
      return res.status(403).json({
        message: "Seules les communes peuvent créer des comptes.",
      });
    }

    // Validation du numéro (doit être exactement 2 chiffres)
    const numeroInt = parseInt(numero);
    if (isNaN(numeroInt) || numeroInt < 10 || numeroInt > 99) {
      return res.status(400).json({
        message: "Le numéro de compte doit être exactement 2 chiffres (10-99).",
      });
    }

    // Validation du type de compte
    if (!["RECETTE", "DEPENSE"].includes(typeCompte)) {
      return res.status(400).json({
        message: "Le type de compte doit être RECETTE ou DEPENSE.",
      });
    }

    // Vérifier si le compte existe déjà pour cette commune
    const existingCompte = await prisma.compte.findUnique({
      where: {
        numero_communeId: {
          numero: numeroInt,
          communeId: communeId,
        },
      },
    });

    if (existingCompte) {
      return res.status(400).json({
        message: `Le numéro de compte ${numeroInt} existe déjà pour votre commune.`,
      });
    }

    const compte = await prisma.compte.create({
      data: {
        numero: numeroInt,
        nomCategorie,
        typeCompte,
        communeId,
      },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        _count: {
          select: {
            recettes: true,
            depenses: true,
          },
        },
      },
    });

    res.status(201).json(compte);
  } catch (error) {
    console.error("Erreur création compte:", error);
    res.status(400).json({ message: error.message });
  }
};

// Lister tous les comptes avec filtrage selon le rôle
export const getAllComptes = async (req, res) => {
  try {
    const { role, communeId } = req.user;
    const { typeCompte, numero } = req.query;

    let where = {};

    // Filtrage par commune pour USER
    if (role === "USER" && communeId) {
      where.communeId = communeId;
    }

    // Filtres optionnels
    if (typeCompte) where.typeCompte = typeCompte;
    if (numero) where.numero = parseInt(numero);

    // 🆕 MODIFICATION : Inclure les recettes et dépenses pour calculer les totaux
    const comptes = await prisma.compte.findMany({
      where,
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        _count: {
          select: {
            recettes: true,
            depenses: true,
          },
        },
        // 🆕 AJOUT : Récupérer les données financières
        recettes: {
          select: {
            compteAdministratif: true,
            budget: true,
          },
        },
        depenses: {
          select: {
            compteAdministratif: true,
            budgetPrevisionnel: true,
          },
        },
      },
      orderBy: [{ typeCompte: "asc" }, { numero: "asc" }],
    });

    // 🆕 CALCUL DES TOTAUX POUR CHAQUE COMPTE
    const comptesAvecTotaux = comptes.map((compte) => {
      let totalCompteAdministratif = 0;
      let totalBudget = 0;

      if (compte.typeCompte === "RECETTE") {
        totalCompteAdministratif = compte.recettes.reduce(
          (sum, r) => sum + (r.compteAdministratif || 0),
          0
        );
        totalBudget = compte.recettes.reduce(
          (sum, r) => sum + (r.budget || 0),
          0
        );
      } else if (compte.typeCompte === "DEPENSE") {
        totalCompteAdministratif = compte.depenses.reduce(
          (sum, d) => sum + (d.compteAdministratif || 0),
          0
        );
        totalBudget = compte.depenses.reduce(
          (sum, d) => sum + (d.budgetPrevisionnel || 0),
          0
        );
      }

      // Retourner le compte sans les tableaux recettes/depenses (pour alléger)
      const { recettes, depenses, ...compteData } = compte;

      return {
        ...compteData,
        totalCompteAdministratif, // 🆕 Nouveau champ
        totalBudget, // 🆕 Nouveau champ
      };
    });

    // 🆕 Retourner les comptes avec totaux
    res.json(comptesAvecTotaux);
  } catch (error) {
    console.error("Erreur récupération comptes:", error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un compte par ID avec vérification des permissions
export const getCompteById = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    const compte = await prisma.compte.findUnique({
      where: { id },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        recettes: {
          orderBy: { numero: "asc" },
        },
        depenses: {
          include: {
            activite: {
              include: {
                action: true,
              },
            },
          },
          orderBy: { numero: "asc" },
        },
        _count: {
          select: {
            recettes: true,
            depenses: true,
          },
        },
      },
    });

    if (!compte) {
      return res.status(404).json({ message: "Compte non trouvé." });
    }

    // Vérification des permissions pour USER
    if (role === "USER" && compte.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à ce compte.",
      });
    }

    res.json(compte);
  } catch (error) {
    console.error("Erreur récupération compte:", error);
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour un compte (USER seulement)
export const updateCompte = async (req, res) => {
  const { id } = req.params;
  const { numero, nomCategorie, typeCompte } = req.body;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent modifier des comptes
    if (role !== "USER") {
      return res.status(403).json({
        message: "Seules les communes peuvent modifier des comptes.",
      });
    }

    // Récupérer le compte existant
    const existingCompte = await prisma.compte.findUnique({
      where: { id },
    });

    if (!existingCompte) {
      return res.status(404).json({ message: "Compte non trouvé." });
    }

    // Vérification des permissions
    if (existingCompte.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à ce compte.",
      });
    }

    // Validation du nouveau numéro si fourni
    if (numero) {
      const numeroInt = parseInt(numero);
      if (isNaN(numeroInt) || numeroInt < 10 || numeroInt > 99) {
        return res.status(400).json({
          message:
            "Le numéro de compte doit être exactement 2 chiffres (10-99).",
        });
      }

      // Vérifier si le nouveau numéro n'existe pas déjà (sauf pour ce compte)
      if (numeroInt !== existingCompte.numero) {
        const duplicateCompte = await prisma.compte.findFirst({
          where: {
            numero: numeroInt,
            communeId: communeId,
            id: { not: id },
          },
        });

        if (duplicateCompte) {
          return res.status(400).json({
            message: `Le numéro de compte ${numeroInt} existe déjà pour votre commune.`,
          });
        }
      }
    }

    const compte = await prisma.compte.update({
      where: { id },
      data: {
        ...(numero && { numero: parseInt(numero) }),
        ...(nomCategorie && { nomCategorie }),
        ...(typeCompte && { typeCompte }),
      },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        _count: {
          select: {
            recettes: true,
            depenses: true,
          },
        },
      },
    });

    res.json(compte);
  } catch (error) {
    console.error("Erreur mise à jour compte:", error);
    res.status(400).json({ message: error.message });
  }
};

// Supprimer un compte (USER seulement)
export const deleteCompte = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent supprimer des comptes
    if (role !== "USER") {
      return res.status(403).json({
        message: "Seules les communes peuvent supprimer des comptes.",
      });
    }

    const compte = await prisma.compte.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            recettes: true,
            depenses: true,
          },
        },
      },
    });

    if (!compte) {
      return res.status(404).json({ message: "Compte non trouvé." });
    }

    // Vérification des permissions
    if (compte.communeId !== communeId) {
      return res.status(403).json({
        message: "Vous n'avez pas accès à ce compte.",
      });
    }

    // Vérifier qu'il n'y a pas de recettes ou dépenses liées
    if (compte._count.recettes > 0 || compte._count.depenses > 0) {
      return res.status(400).json({
        message: `Impossible de supprimer ce compte car il contient ${compte._count.recettes} recette(s) et ${compte._count.depenses} dépense(s).`,
      });
    }

    await prisma.compte.delete({ where: { id } });

    res.json({ message: "Compte supprimé avec succès." });
  } catch (error) {
    console.error("Erreur suppression compte:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== COMPTES POUR ADMIN (LECTURE SEULE) ====================

// Obtenir tous les comptes pour supervision ADMIN
export const getComptesForAdmin = async (req, res) => {
  try {
    const { communeId, districtId, typeCompte } = req.query;

    let where = {};

    // Filtres optionnels pour l'admin
    if (communeId) {
      where.communeId = communeId;
    }

    if (districtId) {
      where.commune = { districtId };
    }

    if (typeCompte) {
      where.typeCompte = typeCompte;
    }

    // ✅ MODIFICATION ICI : Inclure les recettes et dépenses pour calculer les totaux
    const comptes = await prisma.compte.findMany({
      where,
      include: {
        commune: {
          include: {
            district: true,
          },
        },
        _count: {
          select: {
            recettes: true,
            depenses: true,
          },
        },
        // 🆕 AJOUT : Récupérer les données financières
        recettes: {
          select: {
            compteAdministratif: true,
            budget: true,
          },
        },
        depenses: {
          select: {
            compteAdministratif: true,
            budgetPrevisionnel: true,
          },
        },
      },
      orderBy: [
        { commune: { nomCommune: "asc" } },
        { typeCompte: "asc" },
        { numero: "asc" },
      ],
    });

    // 🆕 CALCUL DES TOTAUX POUR CHAQUE COMPTE
    const comptesAvecTotaux = comptes.map((compte) => {
      let totalCompteAdministratif = 0;
      let totalBudget = 0;

      if (compte.typeCompte === "RECETTE") {
        // Calculer les totaux depuis les recettes
        totalCompteAdministratif = compte.recettes.reduce(
          (sum, r) => sum + (r.compteAdministratif || 0),
          0
        );
        totalBudget = compte.recettes.reduce(
          (sum, r) => sum + (r.budget || 0),
          0
        );
      } else if (compte.typeCompte === "DEPENSE") {
        // Calculer les totaux depuis les dépenses
        totalCompteAdministratif = compte.depenses.reduce(
          (sum, d) => sum + (d.compteAdministratif || 0),
          0
        );
        totalBudget = compte.depenses.reduce(
          (sum, d) => sum + (d.budgetPrevisionnel || 0),
          0
        );
      }

      // Retourner le compte sans les tableaux recettes/depenses (pour alléger la réponse)
      const { recettes, depenses, ...compteData } = compte;

      return {
        ...compteData,
        totalCompteAdministratif, // 🆕 Nouveau champ
        totalBudget, // 🆕 Nouveau champ
      };
    });

    // 🆕 STATISTIQUES ENRICHIES avec les montants globaux
    const stats = {
      total: comptes.length,
      parType: {
        RECETTE: comptes.filter((c) => c.typeCompte === "RECETTE").length,
        DEPENSE: comptes.filter((c) => c.typeCompte === "DEPENSE").length,
      },
      parCommune: {},
      totalRecettes: 0,
      totalDepenses: 0,
      // 🆕 AJOUT : Montants globaux
      montants: {
        totalCompteAdministratif: 0,
        totalBudget: 0,
      },
    };

    // Calculer les statistiques par commune et les totaux globaux
    comptesAvecTotaux.forEach((compte) => {
      const communeName = compte.commune.nomCommune;
      stats.parCommune[communeName] = (stats.parCommune[communeName] || 0) + 1;
      stats.totalRecettes += compte._count.recettes;
      stats.totalDepenses += compte._count.depenses;

      // 🆕 Ajouter aux totaux globaux
      stats.montants.totalCompteAdministratif +=
        compte.totalCompteAdministratif;
      stats.montants.totalBudget += compte.totalBudget;
    });

    // 🆕 Retourner les comptes avec les totaux calculés
    res.json({
      comptes: comptesAvecTotaux, // ✅ Modifié : contient maintenant les totaux
      statistiques: stats,
    });
  } catch (error) {
    console.error("Erreur récupération comptes admin:", error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les statistiques des comptes (ADMIN)
export const getComptesStats = async (req, res) => {
  try {
    const stats = await prisma.compte.aggregate({
      _count: true,
    });

    const comptesByType = await prisma.compte.groupBy({
      by: ["typeCompte"],
      _count: {
        id: true,
      },
    });

    const comptesByCommune = await prisma.compte.groupBy({
      by: ["communeId"],
      _count: {
        id: true,
      },
    });

    res.json({
      totalComptes: stats._count,
      comptesParType: comptesByType,
      comptesParCommune: comptesByCommune,
    });
  } catch (error) {
    console.error("Erreur statistiques comptes:", error);
    res.status(500).json({ message: error.message });
  }
};

// Valider la cohérence des numéros (Helper fonction)
export const validateNumeroCoherence = (numeroCompte, numeroEnfant) => {
  const compteStr = numeroCompte.toString();
  const enfantStr = numeroEnfant.toString();

  // Le numéro enfant doit commencer par le numéro du compte parent
  return enfantStr.startsWith(compteStr);
};