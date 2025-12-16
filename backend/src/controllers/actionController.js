//src/controllers/actionController.js - Version Complète
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ==================== ACTIONS POUR USER (COMMUNES) ====================

// Créer une action (USER seulement)
export const createAction = async (req, res) => {
  const { nomAction, objectifSpecifique, indicateur, sourceVerification, hypothese, programmeId } = req.body;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent créer des actions
    if (role !== 'USER') {
      return res.status(403).json({ 
        message: 'Seules les communes peuvent créer des actions.' 
      });
    }

    // Vérifier que le programme appartient bien à la commune de l'utilisateur
    const programme = await prisma.programme.findUnique({
      where: { id: programmeId },
      include: { commune: true }
    });

    if (!programme) {
      return res.status(404).json({ message: 'Programme non trouvé.' });
    }

    if (programme.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous ne pouvez créer des actions que pour vos propres programmes.' 
      });
    }

    // Vérifier que le programme est approuvé
    {/*if (programme.statut !== 'APPROUVE') {
      return res.status(400).json({ 
        message: 'Vous ne pouvez créer des actions que pour des programmes approuvés.' 
      });
    }*/}

    const action = await prisma.action.create({
      data: {
        nomAction,
        objectifSpecifique,
        indicateur,
        sourceVerification,
        hypothese,
        programmeId,
      },
      include: {
        programme: {
          include: {
            commune: {
              include: {
                district: true
              }
            }
          }
        }
      }
    });

    res.status(201).json(action);
  } catch (error) {
    console.error('Erreur création action:', error);
    res.status(400).json({ message: error.message });
  }
};

// Lister toutes les actions avec filtrage selon le rôle
export const getAllActions = async (req, res) => {
  try {
    const { role, communeId } = req.user;
    const { programmeId, nomAction } = req.query;

    let where = {};

    // Filtrage par commune pour USER
    if (role === 'USER' && communeId) {
      where = {
        programme: {
          communeId: communeId
        }
      };
    }

    // Filtres optionnels
    if (programmeId) where.programmeId = programmeId;
    if (nomAction) where.nomAction = { contains: nomAction };

    const actions = await prisma.action.findMany({
      where,
      include: {
        programme: {
          include: {
            commune: {
              include: {
                district: true
              }
            }
          }
        },
        activites: {
          include: {
            depenses: {
              include: {
                compte: true
              }
            }
          }
        },
        _count: {
          select: {
            activites: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(actions);
  } catch (error) {
    console.error('Erreur récupération actions:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une action par ID avec vérification des permissions
export const getActionById = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    const action = await prisma.action.findUnique({ 
      where: { id },
      include: {
        programme: {
          include: {
            commune: {
              include: {
                district: true
              }
            }
          }
        },
        activites: {
          include: {
            depenses: {
              include: {
                compte: true
              }
            }
          }
        }
      }
    });

    if (!action) {
      return res.status(404).json({ message: 'Action non trouvée.' });
    }

    // Vérification des permissions pour USER
    if (role === 'USER' && action.programme.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous n\'avez pas accès à cette action.' 
      });
    }

    res.json(action);
  } catch (error) {
    console.error('Erreur récupération action:', error);
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour une action (USER seulement)
export const updateAction = async (req, res) => {
  const { id } = req.params;
  const { nomAction, objectifSpecifique, indicateur, sourceVerification, hypothese, programmeId } = req.body;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent modifier des actions
    if (role !== 'USER') {
      return res.status(403).json({ 
        message: 'Seules les communes peuvent modifier des actions.' 
      });
    }

    // Récupérer l'action existante
    const existingAction = await prisma.action.findUnique({ 
      where: { id },
      include: {
        programme: true
      }
    });

    if (!existingAction) {
      return res.status(404).json({ message: 'Action non trouvée.' });
    }

    // Vérification des permissions
    if (existingAction.programme.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous n\'avez pas accès à cette action.' 
      });
    }

    // Si programmeId est fourni, vérifier qu'il appartient à la commune
    if (programmeId && programmeId !== existingAction.programmeId) {
      const programme = await prisma.programme.findUnique({
        where: { id: programmeId }
      });

      if (!programme || programme.communeId !== communeId) {
        return res.status(403).json({ 
          message: 'Programme non autorisé pour votre commune.' 
        });
      }

      {/*if (programme.statut !== 'APPROUVE') {
        return res.status(400).json({ 
          message: 'Le programme doit être approuvé.' 
        });
      }*/}
    }

    const action = await prisma.action.update({
      where: { id },
      data: { 
        nomAction, 
        objectifSpecifique, 
        indicateur, 
        sourceVerification, 
        hypothese,
        ...(programmeId && { programmeId })
      },
      include: {
        programme: {
          include: {
            commune: {
              include: {
                district: true
              }
            }
          }
        }
      }
    });

    res.json(action);
  } catch (error) {
    console.error('Erreur mise à jour action:', error);
    res.status(400).json({ message: error.message });
  }
};

// Supprimer une action (USER seulement)
export const deleteAction = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;

  try {
    // Seuls les USER peuvent supprimer des actions
    if (role !== 'USER') {
      return res.status(403).json({ 
        message: 'Seules les communes peuvent supprimer des actions.' 
      });
    }

    const action = await prisma.action.findUnique({ 
      where: { id },
      include: {
        programme: true,
        activites: true
      }
    });

    if (!action) {
      return res.status(404).json({ message: 'Action non trouvée.' });
    }

    // Vérification des permissions
    if (action.programme.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous n\'avez pas accès à cette action.' 
      });
    }

    // Vérifier qu'il n'y a pas d'activités liées
    if (action.activites.length > 0) {
      return res.status(400).json({ 
        message: 'Impossible de supprimer une action qui contient des activités.' 
      });
    }

    await prisma.action.delete({ where: { id } });
    res.json({ message: 'Action supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur suppression action:', error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== ACTIONS POUR ADMIN (LECTURE SEULE) ====================
 
// Obtenir toutes les actions pour supervision ADMIN
export const getActionsForAdmin = async (req, res) => {
  try {
    const { communeId, districtId, typeProgramme, annee } = req.query;

    let where = {};

    // Filtres optionnels pour l'admin
    if (communeId) {
      where.programme = { communeId };
    }
    if (districtId) {
      where.programme = { 
        ...where.programme,
        commune: { districtId }
      };
    }
    if (typeProgramme) {
      where.programme = { 
        ...where.programme,
        typeProgramme 
      };
    }
    if (annee) {
      where.programme = { 
        ...where.programme,
        annee: parseInt(annee) 
      };
    }

    const actions = await prisma.action.findMany({
      where,
      include: {
        programme: {
          include: {
            commune: {
              include: {
                district: true
              }
            }
          }
        },
        activites: {
          include: {
            depenses: {
              include: {
                compte: true
              }
            }
          }
        },
        _count: {
          select: {
            activites: true
          }
        }
      },
      orderBy: [
        { programme: { commune: { nomCommune: 'asc' } } },
        { programme: { typeProgramme: 'asc' } },
        { createdAt: 'desc' }
      ]
    });

    // Ajouter des statistiques
    const stats = {
      total: actions.length,
      parCommune: {},
      parProgramme: {}
    };

    actions.forEach(action => {
      const communeName = action.programme.commune.nomCommune;
      const programmeType = action.programme.typeProgramme;

      stats.parCommune[communeName] = (stats.parCommune[communeName] || 0) + 1;
      stats.parProgramme[programmeType] = (stats.parProgramme[programmeType] || 0) + 1;
    });

    res.json({
      actions,
      statistiques: stats
    });
  } catch (error) {
    console.error('Erreur récupération actions admin:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les statistiques des actions par commune (ADMIN)
export const getActionsStats = async (req, res) => {
  try {
    const stats = await prisma.action.aggregate({
      _count: true
    });

    const actionsByCommune = await prisma.action.groupBy({
      by: ['programmeId'],
      _count: {
        id: true
      },
      include: {
        programme: {
          include: {
            commune: true
          }
        }
      }
    });

    res.json({
      totalActions: stats._count,
      actionsParCommune: actionsByCommune
    });
  } catch (error) {
    console.error('Erreur statistiques actions:', error);
    res.status(500).json({ message: error.message });
  }
};