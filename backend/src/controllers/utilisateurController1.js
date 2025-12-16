//src/controllers/utilisateurController.js
import { PrismaClient } from '@prisma/client';
import { sendEmail } from '../utils/email.js';
const prisma = new PrismaClient();

// Lister tous les utilisateurs avec filtres
export const getAllUtilisateurs = async (req, res) => {
  try {
    const { role, statut, communeId } = req.query;
    const where = {};
    
    if (role) where.role = role;
    if (statut) where.statut = statut;
    if (communeId) where.communeId = communeId;

    const utilisateurs = await prisma.utilisateur.findMany({
      where,
      include: { 
        commune: { 
          include: { 
            district: true 
          } 
        } 
      },
      orderBy: { createdAt: 'desc' }
    });

    // Exclure les mots de passe de tous les utilisateurs
    const utilisateursSafe = utilisateurs.map(user => {
      const { motDePasse, ...userSafe } = user;
      return userSafe;
    });
    
    res.json(utilisateursSafe);
  } catch (error) {
    console.error('Erreur récupération utilisateurs:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir utilisateurs en attente (pour ADMIN)
export const getUtilisateursEnAttente = async (req, res) => {
  try {
    const utilisateurs = await prisma.utilisateur.findMany({
      where: { 
        statut: 'EN_ATTENTE',
        role: 'USER' // Seuls les users ont besoin d'approbation
      },
      include: { 
        commune: { 
          include: { 
            district: true 
          } 
        } 
      },
      orderBy: { createdAt: 'asc' } // Plus anciens en premier
    });

    // Exclure les mots de passe
    const utilisateursSafe = utilisateurs.map(user => {
      const { motDePasse, ...userSafe } = user;
      return userSafe;
    });
    
    res.json(utilisateursSafe);
  } catch (error) {
    console.error('Erreur récupération utilisateurs en attente:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un utilisateur par ID
export const getUtilisateurById = async (req, res) => {
  const { id } = req.params;
  const { role, communeId, id: userId } = req.user;
  
  try {
    // Vérification des permissions
    if (role === 'USER' && id !== userId) {
      return res.status(403).json({ 
        message: 'Vous ne pouvez consulter que votre propre profil.' 
      });
    }

    const utilisateur = await prisma.utilisateur.findUnique({ 
      where: { id },
      include: { 
        commune: { 
          include: { 
            district: true 
          } 
        } 
      }
    });
    
    if (!utilisateur) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json(utilisateurSafe);
  } catch (error) {
    console.error('Erreur récupération utilisateur:', error);
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour un utilisateur
export const updateUtilisateur = async (req, res) => {
  const { id } = req.params;
  const { nomComplet, email, telephone, photoUrl } = req.body;
  const { role, communeId, id: userId } = req.user;
  
  try {
    // Vérification des permissions
    if (role === 'USER' && id !== userId) {
      return res.status(403).json({ 
        message: 'Vous ne pouvez modifier que votre propre profil.' 
      });
    }

    // Vérifier si l'email est déjà utilisé par un autre utilisateur
    if (email) {
      const existingUser = await prisma.utilisateur.findFirst({
        where: { 
          email, 
          id: { not: id } 
        }
      });
      
      if (existingUser) {
        return res.status(400).json({ 
          message: 'Cet email est déjà utilisé par un autre utilisateur.' 
        });
      }
    }

    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: { 
        nomComplet, 
        email, 
        telephone, 
        photoUrl 
      },
      include: { 
        commune: { 
          include: { 
            district: true 
          } 
        } 
      }
    });

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json(utilisateurSafe);
  } catch (error) {
    console.error('Erreur mise à jour utilisateur:', error);
    res.status(400).json({ message: error.message });
  }
};

// Supprimer un utilisateur (ADMIN seulement)
export const deleteUtilisateur = async (req, res) => {
  const { id } = req.params;
  
  try {
    const utilisateur = await prisma.utilisateur.findUnique({ where: { id } });
    
    if (!utilisateur) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    await prisma.utilisateur.delete({ where: { id } });
    
    // Email de notification à l'utilisateur supprimé
    try {
      await sendEmail(
        utilisateur.email,
        'Compte Supprimé - Système de Gestion Budgétaire',
        `Bonjour ${utilisateur.nomComplet},\n\nVotre compte a été supprimé par l'administrateur.\n\nSi vous pensez qu'il s'agit d'une erreur, veuillez contacter l'Hôtel des Finances.\n\nCordialement,\nSystème de Gestion Budgétaire`
      );
    } catch (emailError) {
      console.warn('Erreur envoi email suppression:', emailError.message);
    }
    
    res.json({ message: 'Utilisateur supprimé avec succès.' });
  } catch (error) {
    console.error('Erreur suppression utilisateur:', error);
    res.status(500).json({ message: error.message });
  }
};

// Approuver un utilisateur (ADMIN seulement)
export const approverUtilisateur = async (req, res) => {
  const { id } = req.params;
  const { commentaire } = req.body;
  
  try {
    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: { statut: 'ACTIF' },
      include: { 
        commune: { 
          include: { 
            district: true 
          } 
        } 
      }
    });

    // EMAIL DE NOTIFICATION
    try {
      await sendEmail(
        utilisateur.email,
        '✅ Inscription Approuvée - Système de Gestion Budgétaire',
        `Bonjour ${utilisateur.nomComplet},\n\n🎉 Excellente nouvelle ! Votre inscription a été approuvée par l'administrateur de l'Hôtel des Finances.\n\nVotre compte pour la commune ${utilisateur.commune.nomCommune} (District: ${utilisateur.commune.district.nomDistrict}) est maintenant actif.\n\n${commentaire ? `Message de l'administrateur: ${commentaire}\n\n` : ''}Vous pouvez maintenant vous connecter à l'application avec vos identifiants:\n- Email: ${utilisateur.email}\n- Mot de passe: celui que vous avez défini lors de l'inscription\n\nLien de connexion: ${process.env.FRONTEND_URL}/login\n\nBienvenue dans le système de gestion budgétaire !\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn('Erreur envoi email approbation:', emailError.message);
    }

    // Notification Socket.IO pour les admins connectés
    if (req.io) {
      req.io.to('admin_room').emit('utilisateur_approuve', { 
        userId: utilisateur.id, 
        userName: utilisateur.nomComplet,
        commune: utilisateur.commune.nomCommune
      });
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json({
      message: 'Utilisateur approuvé avec succès',
      utilisateur: utilisateurSafe
    });
  } catch (error) {
    console.error('Erreur approbation utilisateur:', error);
    res.status(400).json({ message: error.message });
  }
};

// Rejeter un utilisateur (ADMIN seulement)
export const rejeterUtilisateur = async (req, res) => {
  const { id } = req.params;
  const { commentaire } = req.body;
  
  if (!commentaire || commentaire.trim() === '') {
    return res.status(400).json({ 
      message: 'Un commentaire est obligatoire pour rejeter une inscription.' 
    });
  }
  
  try {
    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: { statut: 'REJETE' },
      include: { 
        commune: { 
          include: { 
            district: true 
          } 
        } 
      }
    });

    // EMAIL DE NOTIFICATION
    try {
      await sendEmail(
        utilisateur.email,
        '❌ Inscription Rejetée - Système de Gestion Budgétaire',
        `Bonjour ${utilisateur.nomComplet},\n\nNous vous informons que votre demande d'inscription pour la commune ${utilisateur.commune.nomCommune} (District: ${utilisateur.commune.district.nomDistrict}) a été rejetée.\n\nMotif du rejet: ${commentaire}\n\nSi vous souhaitez contester cette décision ou obtenir plus d'informations, veuillez contacter l'Hôtel des Finances.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn('Erreur envoi email rejet:', emailError.message);
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json({
      message: 'Utilisateur rejeté avec succès',
      utilisateur: utilisateurSafe
    });
  } catch (error) {
    console.error('Erreur rejet utilisateur:', error);
    res.status(400).json({ message: error.message });
  }
};

// Réactiver un utilisateur rejeté (lui donner une seconde chance)
export const reactiverUtilisateur = async (req, res) => {
  const { id } = req.params;
  
  try {
    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: { statut: 'EN_ATTENTE' }, // Remettre en attente
      include: { 
        commune: { 
          include: { 
            district: true 
          } 
        } 
      }
    });

    try {
      await sendEmail(
        utilisateur.email,
        'Demande Réexaminée - Système de Gestion Budgétaire',
        `Bonjour ${utilisateur.nomComplet},\n\nVotre demande d'inscription a été remise en examen par l'administrateur.\n\nVotre compte est maintenant de nouveau en attente d'approbation.\nVous recevrez une notification dès qu'une décision sera prise.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn('Erreur envoi email réactivation:', emailError.message);
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json({
      message: 'Utilisateur réactivé avec succès',
      utilisateur: utilisateurSafe
    });
  } catch (error) {
    console.error('Erreur réactivation utilisateur:', error);
    res.status(400).json({ message: error.message });
  }
};