import { PrismaClient } from '@prisma/client';
import { sendEmail } from '../utils/email.js';
const prisma = new PrismaClient();

export const createProgramme = async (req, res) => {
  const { typeProgramme, objectifGlobal, sourceVerification, indicateur, hypothese, annee, communeId } = req.body;
  const { role, communeId: userCommuneId } = req.user;
  try {
    if (role === 'USER' && communeId !== userCommuneId) {
      return res.status(403).json({ 
        message: 'Vous ne pouvez créer des programmes que pour votre commune.' 
      });
    }
    const existingProgramme = await prisma.programme.findFirst({
      where: { typeProgramme, annee, communeId
      }
    });
    if (existingProgramme) {
      return res.status(400).json({ 
        message: `Un programme de type ${typeProgramme} existe déjà pour l'année ${annee} dans cette commune.` 
      });
    }
    const programme = await prisma.programme.create({
    data:{typeProgramme,objectifGlobal,sourceVerification,indicateur,hypothese,annee,statut: 'EN_ATTENTE',communeId,
      },
      include: {
        commune: {
          include: {
            district: true
          }
        }
      }
    });
    if (req.io) {
      req.io.to('admin_room').emit('nouveau_programme', {
        programmeId: programme.id, commune: programme.commune.nomCommune, type: programme.typeProgramme,
        annee: programme.annee
      });
    }
    res.status(201).json(programme);
  } catch (error) {
    console.error('Erreur création programme:', error);
    res.status(400).json({ message: error.message });
  }
};

export const getAllProgrammes = async (req, res) => {
  try {
    const { role, communeId } = req.user;
    const { statut, typeProgramme, annee } = req.query;
    
    let where = {};

    if (role === 'USER' && communeId) {
      where.communeId = communeId;
    }

    if (statut) where.statut = statut;
    if (typeProgramme) where.typeProgramme = typeProgramme;
    if (annee) where.annee = parseInt(annee);
    const programmes = await prisma.programme.findMany({
      where,
      include: {
        commune: { 
          include: { 
            district: true 
          } 
        },
        actions: { 
          include: { 
            activites: {
              include: {
                depenses: true
              }
            }
          } 
        },
        _count: {
          select: {
            actions: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(programmes);
  } catch (error) {
    console.error('Erreur récupération programmes:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getProgrammeById = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;
  try {
    const programme = await prisma.programme.findUnique({ 
      where: { id },
      include: {
        commune: {
          include: {
            district: true
          }
        },
        actions: {
          include: {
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
        }
      }
    });

    if (!programme) {
      return res.status(404).json({ message: 'Programme non trouvé.' });
    }

    if (role === 'USER' && programme.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous n\'avez pas accès à ce programme.' 
      });
    }

    res.json(programme);
  } catch (error) {
    console.error('Erreur récupération programme:', error);
    res.status(500).json({ message: error.message });
  }
};




export const updateProgramme = async (req, res) => {
  const { id } = req.params;
  const { typeProgramme, objectifGlobal, sourceVerification, indicateur, hypothese, annee } = req.body;
  const { role, communeId } = req.user;
  try {
    const existingProgramme = await prisma.programme.findUnique({ 
      where: { id }
    });
    if (!existingProgramme) {
      return res.status(404).json({ message: 'Programme non trouvé.' });
    }
    if (role === 'USER' && existingProgramme.communeId !== communeId) {
      return res.status(403).json({ 
        message: 'Vous n\'avez pas accès à ce programme.' 
      });
    }
    if (existingProgramme.statut === 'APPROUVE') {
      return res.status(400).json({ 
        message: 'Un programme approuvé ne peut pas être modifié.' 
      });
    }
    const programme = await prisma.programme.update({
      where: { id },
      data: {typeProgramme,objectifGlobal,sourceVerification,indicateur,hypothese,annee,statut:'EN_ATTENTE',commentaireAdmin: null
      },include: {
        commune: {
          include: {
            district: true
          }
        }
      }
    });
    res.json(programme);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};









export const deleteProgramme = async (req, res) => {
  const { id } = req.params;
  const { role, communeId } = req.user;
  try {
    const programme = await prisma.programme.findUnique({ 
      where: { id }
    });
    if (!programme) {
      return res.status(404).json({ message: 'Programme non trouvé.' });
    }
    if (role === 'USER') {
      if (programme.communeId !== communeId) {
        return res.status(403).json({ 
          message: 'Vous n\'avez pas accès à ce programme.' 
        });
      }
      if (programme.statut === 'APPROUVE') {
        return res.status(400).json({ 
          message: 'Un programme approuvé ne peut pas être supprimé.' 
        });
      }
    }
    await prisma.programme.delete({ where: { id } });
    res.json({ message: 'Programme supprimé avec succès.' });
  } catch (error) {
    console.error('Erreur suppression programme:', error);
    res.status(500).json({ message: error.message });
  }
};











export const approverProgramme = async (req, res) => {
  const { id } = req.params;
  const { commentaire } = req.body;
   try {
    const programme = await prisma.programme.update({
      where: { id },
      data: { 
        statut: 'APPROUVE',
        commentaireAdmin: commentaire || null
      },
      include: { 
        commune: { 
          include: { 
            utilisateurs: true,
            district: true 
          } 
        } 
      }
    });

    const utilisateursCommune = programme.commune.utilisateurs.filter(u => u.role === 'USER');
      for (const utilisateur of utilisateursCommune) {
      await sendEmail(
        utilisateur.email,
        'Programme Approuvé - Système de Gestion Budgétaire',
        `Bonjour ${utilisateur.nomComplet},\n\nVotre programme ${programme.typeProgramme} pour l'année ${programme.annee} a été approuvé par l'administrateur.\n\n${commentaire ? `Commentaire: ${commentaire}\n\n` : ''}Vous pouvez maintenant consulter les détails dans votre espace.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    }
    if (req.io) {
      req.io.to(`commune_${programme.communeId}`).emit('programme_approuve', {
        programmeId: programme.id,
        type: programme.typeProgramme,
        annee: programme.annee,
        commentaire: commentaire
      });
    }

    res.json(programme);
  } catch (error) {
    console.error('Erreur approbation programme:', error);
    res.status(400).json({ message: error.message });
  }
};

export const rejeterProgramme = async (req, res) => {
  const { id } = req.params;
  const { commentaire } = req.body;
  if (!commentaire || commentaire.trim() === '') {
    return res.status(400).json({ 
      message: 'Un commentaire est obligatoire pour rejeter un programme.' 
    });
  }
  try {
    const programme = await prisma.programme.update({
      where: { id },
      data: { 
        statut: 'REJETE',
        commentaireAdmin: commentaire 
      },
      include: { 
        commune: { 
          include: { 
            utilisateurs: true,
            district: true 
          } 
        } 
      }
    });  
    const utilisateursCommune = programme.commune.utilisateurs.filter(u => u.role === 'USER');
      for (const utilisateur of utilisateursCommune) {
      await sendEmail(
        utilisateur.email,
        'Programme Rejeté - Système de Gestion Budgétaire',
        `Bonjour ${utilisateur.nomComplet},\n\nVotre programme ${programme.typeProgramme} pour l'année ${programme.annee} 
        a été rejeté.\n\nMotif: ${commentaire}\n\nVous pouvez modifier votre programme et le soumettre à nouveau.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    }
    if (req.io) {
      req.io.to(`commune_${programme.communeId}`).emit('programme_rejete', {
        programmeId: programme.id,
        type: programme.typeProgramme,
        annee: programme.annee,
        commentaire: commentaire
      });
    }
    res.json(programme);
  } catch (error) {
    console.error('Erreur rejet programme:', error);
    res.status(400).json({ message: error.message });
  }
};

export const getProgrammesEnAttente = async (req, res) => {
  try {
    const programmes = await prisma.programme.findMany({
      where: { statut: 'EN_ATTENTE' },
      include: {
        commune: {
          include: {
            district: true,
            utilisateurs: {
              where: { role: 'USER' },
              select: { nomComplet: true, email: true }
            }
          }
        },
        _count: {
          select: { actions: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    });
    res.json(programmes);
  } catch (error) {
    console.error('Erreur récupération programmes en attente:', error);
    res.status(500).json({ message: error.message });
  }
};