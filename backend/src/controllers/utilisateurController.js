//src/controllers/utilisateurController.js
import { PrismaClient } from "@prisma/client";
import { sendEmail } from "../utils/email.js";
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
            district: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Exclure les mots de passe de tous les utilisateurs
    const utilisateursSafe = utilisateurs.map((user) => {
      const { motDePasse, ...userSafe } = user;
      return userSafe;
    });

    res.json(utilisateursSafe);
  } catch (error) {
    console.error("Erreur récupération utilisateurs:", error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir utilisateurs en attente (pour ADMIN)
export const getUtilisateursEnAttente = async (req, res) => {
  try {
    const utilisateurs = await prisma.utilisateur.findMany({
      where: {
        statut: "EN_ATTENTE",
        role: "USER", // Seuls les users ont besoin d'approbation
      },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
      },
      orderBy: { createdAt: "asc" }, // Plus anciens en premier
    });

    // Exclure les mots de passe
    const utilisateursSafe = utilisateurs.map((user) => {
      const { motDePasse, ...userSafe } = user;
      return userSafe;
    });

    res.json(utilisateursSafe);
  } catch (error) {
    console.error("Erreur récupération utilisateurs en attente:", error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un utilisateur par ID
export const getUtilisateurById = async (req, res) => {
  const { id } = req.params;
  const { role, communeId, id: userId } = req.user;

  try {
    // Vérification des permissions
    if (role === "USER" && id !== userId) {
      return res.status(403).json({
        message: "Vous ne pouvez consulter que votre propre profil.",
      });
    }

    const utilisateur = await prisma.utilisateur.findUnique({
      where: { id },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
      },
    });

    if (!utilisateur) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json(utilisateurSafe);
  } catch (error) {
    console.error("Erreur récupération utilisateur:", error);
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
    if (role === "USER" && id !== userId) {
      return res.status(403).json({
        message: "Vous ne pouvez modifier que votre propre profil.",
      });
    }

    // Vérifier si l'email est déjà utilisé par un autre utilisateur
    if (email) {
      const existingUser = await prisma.utilisateur.findFirst({
        where: {
          email,
          id: { not: id },
        },
      });

      if (existingUser) {
        return res.status(400).json({
          message: "Cet email est déjà utilisé par un autre utilisateur.",
        });
      }
    }

    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: {
        nomComplet,
        email,
        telephone,
        photoUrl,
      },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
      },
    });

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json(utilisateurSafe);
  } catch (error) {
    console.error("Erreur mise à jour utilisateur:", error);
    res.status(400).json({ message: error.message });
  }
};

export const approverUtilisateur = async (req, res) => {
  const { id } = req.params;
  const { commentaire } = req.body;

  try {
    // Générer code d'activation
    const activationCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();
    const expiresAt = new Date(Date.now() + 3600000); // 1 heure

    // IMPORTANT : Mettre le statut à ACTIF immédiatement
    // L'utilisateur pourra se connecter dès validation du code
    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: {
        statut: "ACTIF", // ✅ CHANGÉ ICI
        activationCode,
        activationCodeExpiresAt: expiresAt,
      },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
      },
    });

    // Email avec code
    try {
      await sendEmail(
        utilisateur.email,
        "✅ Inscription Approuvée - Code d'Activation",
        `Bonjour ${
          utilisateur.nomComplet
        },\n\n🎉 Votre inscription a été approuvée !\n\nVotre code d'activation est :\n\n✨ ${activationCode} ✨\n\nCe code est valable pendant 1 heure.\n\n${
          commentaire ? `💬 Message : ${commentaire}\n\n` : ""
        }📋 Pour activer :\n1. Allez sur l'application\n2. Cliquez sur "Code d'activation" (page connexion)\n3. Entrez ce code\n4. Cliquez "Continuer"\n\nBienvenue !\n\nCordialement,\nHôtel des Finances`
      );
    } catch (emailError) {
      console.warn("Erreur email:", emailError.message);
    }

    // Socket.IO
    if (req.io) {
      req.io.to("admin_room").emit("utilisateur_approuve", {
        userId: utilisateur.id,
        userName: utilisateur.nomComplet,
        commune: utilisateur.commune.nomCommune,
      });
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json({
      message: "Utilisateur approuvé. Code envoyé.",
      utilisateur: utilisateurSafe,
    });
  } catch (error) {
    console.error("Erreur approbation:", error);
    res.status(400).json({ message: error.message });
  }
};


export const verifyActivationCode = async (req, res) => {
  const { email, code } = req.body;

  console.log("🔍 Vérification code:", { email, code }); // DEBUG

  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        nomComplet: true,
        activationCode: true,
        activationCodeExpiresAt: true,
        statut: true,
      },
    });

    console.log("👤 Utilisateur trouvé:", {
      id: utilisateur?.id,
      hasCode: !!utilisateur?.activationCode,
      code: utilisateur?.activationCode,
      expires: utilisateur?.activationCodeExpiresAt,
      statut: utilisateur?.statut,
    }); // DEBUG

    if (!utilisateur) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    if (!utilisateur.activationCode) {
      return res
        .status(400)
        .json({
          message:
            "Aucun code d'activation en attente. Votre compte est peut-être déjà actif.",
        });
    }

    // Vérifier expiration
    if (new Date() > new Date(utilisateur.activationCodeExpiresAt)) {
      return res
        .status(400)
        .json({ message: 'Code expiré. Cliquez sur "Recevoir le code".' });
    }

    // Vérifier le code (conversion en string pour comparaison)
    if (utilisateur.activationCode.toString() !== code.toString()) {
      console.log("❌ Codes différents:", {
        stored: utilisateur.activationCode,
        received: code,
      }); // DEBUG
      return res.status(400).json({ message: "Code incorrect." });
    }

    // SUPPRIMER le code après validation réussie
    await prisma.utilisateur.update({
      where: { id: utilisateur.id },
      data: {
        activationCode: null,
        activationCodeExpiresAt: null,
      },
    });

    console.log("✅ Code validé avec succès"); // DEBUG
    res.json({ message: "Compte activé avec succès !" });
  } catch (error) {
    console.error("❌ Erreur vérification code:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};

// ========================================
// FONCTION RENVOYER CODE D'ACTIVATION
// ========================================
export const resendActivationCode = async (req, res) => {
  const { email } = req.body;

  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { email },
      include: {
        commune: {
          include: { district: true },
        },
      },
    });

    if (!utilisateur) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    if (utilisateur.statut === "ACTIF") {
      return res.status(400).json({ message: "Votre compte est déjà actif." });
    }

    // Générer nouveau code
    const activationCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();
    const expiresAt = new Date(Date.now() + 3600000);

    await prisma.utilisateur.update({
      where: { id: utilisateur.id },
      data: {
        activationCode,
        activationCodeExpiresAt: expiresAt,
      },
    });

    // Renvoyer l'email
    try {
      await sendEmail(
        email,
        "Nouveau Code d'Activation",
        `Bonjour ${utilisateur.nomComplet},\n\nVoici votre nouveau code d'activation :\n\n${activationCode}\n\nCe code est valable pendant 1 heure.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email:", emailError.message);
    }

    res.json({ message: "Un nouveau code a été envoyé à votre email." });
  } catch (error) {
    console.error("Erreur renvoi code:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};

// ========================================
// FONCTION BLOQUER UTILISATEUR
// ========================================
export const bloquerUtilisateur = async (req, res) => {
  const { id } = req.params;
  const { commentaire } = req.body;

  try {
    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: { isBlocked: true },
      include: {
        commune: { include: { district: true } },
      },
    });

    // Email de notification
    try {
      await sendEmail(
        utilisateur.email,
        "🚫 Compte Bloqué - Système de Gestion Budgétaire",
        `Bonjour ${
          utilisateur.nomComplet
        },\n\nVotre compte a été bloqué par l'administrateur.\n\n${
          commentaire ? `Motif: ${commentaire}\n\n` : ""
        }Vous ne pouvez plus accéder à votre compte.\n\nPour plus d'informations, contactez l'Hôtel des Finances.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email:", emailError.message);
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json({
      message: "Utilisateur bloqué avec succès",
      utilisateur: utilisateurSafe,
    });
  } catch (error) {
    console.error("Erreur blocage utilisateur:", error);
    res.status(400).json({ message: error.message });
  }
};

// ========================================
// FONCTION DÉBLOQUER UTILISATEUR
// ========================================
export const debloquerUtilisateur = async (req, res) => {
  const { id } = req.params;

  try {
    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: { isBlocked: false },
      include: {
        commune: { include: { district: true } },
      },
    });

    // Email de notification
    try {
      await sendEmail(
        utilisateur.email,
        "✅ Compte Débloqué - Système de Gestion Budgétaire",
        `Bonjour ${utilisateur.nomComplet},\n\nVotre compte a été débloqué par l'administrateur.\n\nVous pouvez maintenant vous reconnecter normalement.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email:", emailError.message);
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json({
      message: "Utilisateur débloqué avec succès",
      utilisateur: utilisateurSafe,
    });
  } catch (error) {
    console.error("Erreur déblocage utilisateur:", error);
    res.status(400).json({ message: error.message });
  }
};

// La fonction deleteUtilisateur existe déjà, mais on l'améliore avec email
export const deleteUtilisateur = async (req, res) => {
  const { id } = req.params;
  const { commentaire } = req.body;

  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { id },
      include: { commune: { include: { district: true } } },
    });

    if (!utilisateur) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    // Supprimer l'utilisateur
    await prisma.utilisateur.delete({ where: { id } });

    // Email de notification
    try {
      await sendEmail(
        utilisateur.email,
        "❌ Compte Supprimé - Système de Gestion Budgétaire",
        `Bonjour ${
          utilisateur.nomComplet
        },\n\nVotre compte a été supprimé définitivement par l'administrateur.\n\n${
          commentaire ? `Motif: ${commentaire}\n\n` : ""
        }Si vous pensez qu'il s'agit d'une erreur, veuillez contacter l'Hôtel des Finances.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email suppression:", emailError.message);
    }

    res.json({ message: "Utilisateur supprimé avec succès." });
  } catch (error) {
    console.error("Erreur suppression utilisateur:", error);
    res.status(500).json({ message: error.message });
  }
};

// Rejeter un utilisateur (ADMIN seulement)
export const rejeterUtilisateur = async (req, res) => {
  const { id } = req.params;
  const { commentaire } = req.body;

  if (!commentaire || commentaire.trim() === "") {
    return res.status(400).json({
      message: "Un commentaire est obligatoire pour rejeter une inscription.",
    });
  }

  try {
    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: { statut: "REJETE" },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
      },
    });

    // EMAIL DE NOTIFICATION
    try {
      await sendEmail(
        utilisateur.email,
        "❌ Inscription Rejetée - Système de Gestion Budgétaire",
        `Bonjour ${utilisateur.nomComplet},\n\nNous vous informons que votre demande d'inscription pour la commune ${utilisateur.commune.nomCommune} (District: ${utilisateur.commune.district.nomDistrict}) a été rejetée.\n\nMotif du rejet: ${commentaire}\n\nSi vous souhaitez contester cette décision ou obtenir plus d'informations, veuillez contacter l'Hôtel des Finances.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email rejet:", emailError.message);
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json({
      message: "Utilisateur rejeté avec succès",
      utilisateur: utilisateurSafe,
    });
  } catch (error) {
    console.error("Erreur rejet utilisateur:", error);
    res.status(400).json({ message: error.message });
  }
};

// Réactiver un utilisateur rejeté (lui donner une seconde chance)
export const reactiverUtilisateur = async (req, res) => {
  const { id } = req.params;

  try {
    const utilisateur = await prisma.utilisateur.update({
      where: { id },
      data: { statut: "EN_ATTENTE" }, // Remettre en attente
      include: {
        commune: {
          include: {
            district: true,
          },
        },
      },
    });

    try {
      await sendEmail(
        utilisateur.email,
        "Demande Réexaminée - Système de Gestion Budgétaire",
        `Bonjour ${utilisateur.nomComplet},\n\nVotre demande d'inscription a été remise en examen par l'administrateur.\n\nVotre compte est maintenant de nouveau en attente d'approbation.\nVous recevrez une notification dès qu'une décision sera prise.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email réactivation:", emailError.message);
    }

    const { motDePasse, ...utilisateurSafe } = utilisateur;
    res.json({
      message: "Utilisateur réactivé avec succès",
      utilisateur: utilisateurSafe,
    });
  } catch (error) {
    console.error("Erreur réactivation utilisateur:", error);
    res.status(400).json({ message: error.message });
  }
};
