//src/controllers/recetteController.js - Contrôleur complet pour les Recettes
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// ==================== RECETTES POUR USER (COMMUNES) ====================

// Fonction de validation
const validateNumeroEnfant = (numeroEnfant, numeroParent) => {
  const numeroEnfantStr = numeroEnfant.toString();
  const numeroParentStr = numeroParent.toString();
  return numeroEnfantStr.startsWith(numeroParentStr);
};

// Créer une recette (USER seulement)
export const createRecette = async (req, res) => {
  const { numero, libelle, compteAdministratif, budget, typeSection, annee, compteId } = req.body;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent créer des recettes
    if (role !== 'USER') {
      return res.status(403).json({ 
        message: 'Seules les communes peuvent créer des recettes.' 
      });
    }

    // Validation du numéro (doit être 3 ou 4 chiffres)
    const numeroInt = parseInt(numero);
    if (isNaN(numeroInt) || numeroInt < 100 || numeroInt > 9999) {
      return res.status(400).json({ 
        message: 'Le numéro de recette doit être 3 ou 4 chiffres (100-9999).' 
      });
    }

    // Vérifier que le compte existe et appartient à la commune
    const compte = await prisma.compte.findUnique({
      where: { id: compteId }
    });

    if (!compte) {
      return res.status(404).json({ message: 'Compte non trouvé.' });
    }

     // VALIDATION CRITIQUE
    if (!validateNumeroEnfant(numero, compte.numero)) {
      return res.status(400).json({ 
        message: `Le numéro de recette (${numero}) doit commencer par le numéro du compte parent (${compte.numero}). Par exemple: ${compte.numero}01, ${compte.numero}52, etc.` 
      });
    }

    if (compte.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Ce compte n\'appartient pas à votre commune.' 
      });
    }

    if (compte.typeCompte !== 'RECETTE') {
      return res.status(400).json({ 
        message: 'Le compte sélectionné n\'est pas un compte de recette.' 
      });
    }

    // Vérifier la cohérence du numéro (doit commencer par le numéro du compte)
    const numeroCompteStr = compte.numero.toString();
    const numeroRecetteStr = numeroInt.toString();
    if (!numeroRecetteStr.startsWith(numeroCompteStr)) {
      return res.status(400).json({ 
        message: `Le numéro de recette doit commencer par ${numeroCompteStr} (numéro du compte parent).` 
      });
    }

    // Vérifier si le numéro de recette existe déjà pour cette commune
    const existingRecette = await prisma.recette.findUnique({
      where: {
        numero_communeId: {
          numero: numeroInt,
          communeId: communeId
        }
      }
    });

    if (existingRecette) {
      return res.status(400).json({ 
        message: `Le numéro de recette ${numeroInt} existe déjà pour votre commune.` 
      });
    }

    // Validation des montants
    const compteAdminFloat = parseFloat(compteAdministratif);
    const budgetFloat = parseFloat(budget);
    
    if (isNaN(compteAdminFloat) || compteAdminFloat < 0) {
      return res.status(400).json({ 
        message: 'Le compte administratif doit être un nombre positif.' 
      });
    }
    
    if (isNaN(budgetFloat) || budgetFloat < 0) {
      return res.status(400).json({ 
        message: 'Le budget doit être un nombre positif.' 
      });
    }

    const recette = await prisma.recette.create({
      data: {
        numero: numeroInt,
        libelle,
        compteAdministratif: compteAdminFloat,
        budget: budgetFloat,
        typeSection,
        annee: parseInt(annee),
        communeId,
        compteId
      },
      include: {
        commune: {
          include: {
            district: true
          }
        },
        compte: true
      }
    });

    res.status(201).json(recette);
  } catch (error) {
    console.error('Erreur création recette:', error);
    res.status(400).json({ message: error.message });
  }
};

// Lister toutes les recettes avec filtrage selon le rôle
export const getAllRecettes = async (req, res) => {
  try {
    const { role, communeId } = req.user;
    const { compteId, typeSection, annee } = req.query;

    let where = {};

    // Filtrage par commune pour USER
    if (role === 'USER' && communeId) {
      where.communeId = communeId;
    }

    // Filtres optionnels
    if (compteId) where.compteId = compteId;
    if (typeSection) where.typeSection = typeSection;
    if (annee) where.annee = parseInt(annee);

    const recettes = await prisma.recette.findMany({
      where,
      include: {
        commune: {
          include: {
            district: true
          }
        },
        compte: true
      },
      orderBy: [
        { compte: { numero: 'asc' } },
        { numero: 'asc' }
      ]
    });

    res.json(recettes);
  } catch (error) {
    console.error('Erreur récupération recettes:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une recette par ID avec vérification des permissions
export const getRecetteById = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    const recette = await prisma.recette.findUnique({ 
      where: { id },
      include: {
        commune: {
          include: {
            district: true
          }
        },
        compte: true
      }
    });

    if (!recette) {
      return res.status(404).json({ message: 'Recette non trouvée.' });
    }

    // Vérification des permissions pour USER
    if (role === 'USER' && recette.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous n\'avez pas accès à cette recette.' 
      });
    }

    res.json(recette);
  } catch (error) {
    console.error('Erreur récupération recette:', error);
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour une recette (USER seulement)
export const updateRecette = async (req, res) => {
  const { id } = req.params;
  const { numero, libelle, compteAdministratif, budget, typeSection, annee, compteId } = req.body;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent modifier des recettes
    if (role !== 'USER') {
      return res.status(403).json({ 
        message: 'Seules les communes peuvent modifier des recettes.' 
      });
    }

    const existingRecette = await prisma.recette.findUnique({ 
      where: { id },
      include: { commune: true }
    });

    {/*// Récupérer la recette existante
    const existingRecette = await prisma.recette.findUnique({ 
      where: { id },
      include: { compte: true }
    });*/}

    if (!existingRecette) {
      return res.status(404).json({ message: 'Recette non trouvée.' });
    }

    if (role === 'USER' && existingRecette.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous n\'avez pas accès à cette recette.' 
      });
    }

    // VALIDATION
    const newCompteId = compteId || existingRecette.compteId;
    const newNumero = numero !== undefined ? numero : existingRecette.numero;

    const compte = await prisma.compte.findUnique({
      where: { id: newCompteId }
    });

    if (!compte) {
      return res.status(404).json({ message: 'Compte non trouvé.' });
    }

    // VALIDATION CRITIQUE
    if (!validateNumeroEnfant(newNumero, compte.numero)) {
      return res.status(400).json({ 
        message: `Impossible de modifier : le numéro de recette (${newNumero}) doit commencer par le numéro du compte parent sélectionné (${compte.numero}).` 
      });
    }

    // Vérification des permissions
    if (existingRecette.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous n\'avez pas accès à cette recette.' 
      });
    }

    let updateData = {};

    // Validation et mise à jour du numéro si fourni
    if (numero && parseInt(numero) !== existingRecette.numero) {
      const numeroInt = parseInt(numero);
      if (isNaN(numeroInt) || numeroInt < 100 || numeroInt > 9999) {
        return res.status(400).json({ 
          message: 'Le numéro de recette doit être 3 ou 4 chiffres (100-9999).' 
        });
      }

      // Vérifier la cohérence avec le compte
      const compte = compteId ? 
        await prisma.compte.findUnique({ where: { id: compteId } }) : 
        existingRecette.compte;

      const numeroCompteStr = compte.numero.toString();
      const numeroRecetteStr = numeroInt.toString();
      if (!numeroRecetteStr.startsWith(numeroCompteStr)) {
        return res.status(400).json({ 
          message: `Le numéro de recette doit commencer par ${numeroCompteStr} (numéro du compte parent).` 
        });
      }

      // Vérifier unicité
      const duplicateRecette = await prisma.recette.findFirst({
        where: {
          numero: numeroInt,
          communeId: communeId,
          id: { not: id }
        }
      });

      if (duplicateRecette) {
        return res.status(400).json({ 
          message: `Le numéro de recette ${numeroInt} existe déjà pour votre commune.` 
        });
      }

      updateData.numero = numeroInt;
    }

    // Validation et mise à jour du compte si fourni
    if (compteId && compteId !== existingRecette.compteId) {
      const compte = await prisma.compte.findUnique({
        where: { id: compteId }
      });

      if (!compte || compte.communeId !== communeId) {
        return res.status(403).json({ 
          message: 'Ce compte n\'appartient pas à votre commune.' 
        });
      }

      if (compte.typeCompte !== 'RECETTE') {
        return res.status(400).json({ 
          message: 'Le compte sélectionné n\'est pas un compte de recette.' 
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
          message: 'Le compte administratif doit être un nombre positif.' 
        });
      }
      updateData.compteAdministratif = compteAdminFloat;
    }

    if (budget) {
      const budgetFloat = parseFloat(budget);
      if (isNaN(budgetFloat) || budgetFloat < 0) {
        return res.status(400).json({ 
          message: 'Le budget doit être un nombre positif.' 
        });
      }
      updateData.budget = budgetFloat;
    }

    {/*const recette = await prisma.recette.update({
      where: { id },
      data: updateData,
      include: {
        commune: {
          include: {
            district: true
          }
        },
        compte: true
      }
    });*/}

    const recette = await prisma.recette.update({
      where: { id },
      data: {
        numero: newNumero,
        libelle,
        compteAdministratif,
        budget,
        typeSection,
        annee,
        ...(compteId && { compteId })
      },
      include: {
        compte: true,
        commune: {
          include: {
            district: true
          }
        }
      }
    });

    res.json(recette);
  } catch (error) {
    console.error('Erreur mise à jour recette:', error);
    res.status(400).json({ message: error.message });
  }
};

// Supprimer une recette (USER seulement)
export const deleteRecette = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent supprimer des recettes
    if (role !== 'USER') {
      return res.status(403).json({ 
        message: 'Seules les communes peuvent supprimer des recettes.' 
      });
    }

    const recette = await prisma.recette.findUnique({ 
      where: { id }
    });

    if (!recette) {
      return res.status(404).json({ message: 'Recette non trouvée.' });
    }

    // Vérification des permissions
    if (recette.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous n\'avez pas accès à cette recette.' 
      });
    }

    await prisma.recette.delete({ where: { id } });

    res.json({ message: 'Recette supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur suppression recette:', error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== RECETTES POUR ADMIN (LECTURE SEULE) ====================

// Obtenir toutes les recettes pour supervision ADMIN
export const getRecettesForAdmin = async (req, res) => {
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

    const recettes = await prisma.recette.findMany({
      where,
      include: {
        commune: {
          include: {
            district: true
          }
        },
        compte: true
      },
      orderBy: [
        { commune: { nomCommune: 'asc' } },
        { compte: { numero: 'asc' } },
        { numero: 'asc' }
      ]
    });

    // Ajouter des statistiques
    const stats = {
      total: recettes.length,
      parCommune: {},
      parType: {
        FONCTIONNEMENT: recettes.filter(r => r.typeSection === 'FONCTIONNEMENT').length,
        INVESTISSEMENT: recettes.filter(r => r.typeSection === 'INVESTISSEMENT').length
      },
      montants: {
        totalCompteAdministratif: recettes.reduce((sum, r) => sum + r.compteAdministratif, 0),
        totalBudget: recettes.reduce((sum, r) => sum + r.budget, 0)
      }
    };

    recettes.forEach(recette => {
      const communeName = recette.commune.nomCommune;
      stats.parCommune[communeName] = (stats.parCommune[communeName] || 0) + 1;
    });

    res.json({
      recettes,
      statistiques: stats
    });
  } catch (error) {
    console.error('Erreur récupération recettes admin:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les statistiques des recettes (ADMIN)
export const getRecettesStats = async (req, res) => {
  try {
    const stats = await prisma.recette.aggregate({
      _count: true,
      _sum: {
        compteAdministratif: true,
        budget: true
      },
      _avg: {
        compteAdministratif: true,
        budget: true
      }
    });

    const recettesByType = await prisma.recette.groupBy({
      by: ['typeSection'],
      _count: {
        id: true
      },
      _sum: {
        compteAdministratif: true,
        budget: true
      }
    });

    const recettesByAnnee = await prisma.recette.groupBy({
      by: ['annee'],
      _count: {
        id: true
      },
      _sum: {
        compteAdministratif: true,
        budget: true
      },
      orderBy: {
        annee: 'desc'
      }
    });

    const recettesByCompte = await prisma.recette.groupBy({
      by: ['compteId'],
      _count: {
        id: true
      },
      _sum: {
        compteAdministratif: true,
        budget: true
      }
    });

    res.json({
      globalStats: stats,
      recettesParType: recettesByType,
      recettesParAnnee: recettesByAnnee,
      recettesParCompte: recettesByCompte
    });
  } catch (error) {
    console.error('Erreur statistiques recettes:', error);
    res.status(500).json({ message: error.message });
  }
};