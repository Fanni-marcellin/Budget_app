//src/controllers/authController.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { sendEmail } from "../utils/email.js";
const prisma = new PrismaClient();

// Inscription ADMIN (statut ACTIF immédiatement)
export const registerAdmin = async (req, res) => {
  const { nomComplet, email, motDePasse } = req.body;
  try {
    console.log("Données reçues pour inscription admin:", {
      nomComplet,
      email,
    });

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.utilisateur.findUnique({
      where: { email },
    });
    if (existingUser) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    const hashedPassword = await bcrypt.hash(motDePasse, 10);

    const admin = await prisma.utilisateur.create({
      data: {
        nomComplet,
        email,
        motDePasse: hashedPassword,
        role: "ADMIN",
        statut: "ACTIF", // ADMIN est immédiatement actif
        communeId: null, // ADMIN n'appartient à aucune commune
      },
    });
    console.log("Admin créé avec succès:", admin.id);

    // Email de confirmation à l'admin (avec gestion d'erreur)
    try {
      await sendEmail(
        email,
        "Compte Administrateur Créé - Système de Gestion Budgétaire",
        `Bonjour ${nomComplet},\n\nVotre compte administrateur a été créé avec succès.\nVous pouvez maintenant vous connecter à l'application.\n\nCordialement,\nSystème de Gestion Budgétaire`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email:", emailError.message);
      // Ne pas faire échouer l'inscription si l'email ne peut pas être envoyé
    }

    // Ne pas renvoyer le mot de passe
    const { motDePasse: _, ...adminSafe } = admin;
    res.status(201).json({
      message: "Compte administrateur créé avec succès",
      utilisateur: adminSafe,
    });
  } catch (error) {
    console.error("Erreur inscription admin:", error);

    // Gestion spécifique des erreurs Prisma
    if (error.code === "P2002") {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }
    res.status(400).json({
      message:
        error.message || "Erreur lors de la création du compte administrateur",
    });
  }
};

// Inscription USER - L'utilisateur choisit DISTRICT (liste) et tape COMMUNE (texte)
export const registerUser = async (req, res) => {
  const { nomComplet, email, motDePasse, districtId, nomCommune, telephone } = req.body;
  try {
    // Vérifier si l'email existe déjà
    const existingUser = await prisma.utilisateur.findUnique({
      where: { email },
    });
    if (existingUser) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    // Vérifier que le district existe
    const district = await prisma.district.findUnique({
      where: { id: districtId },
    });
    if (!district) {
      return res.status(400).json({ message: "District non trouvé." });
    }

    // Vérifier si la commune existe déjà dans ce district
    const existingCommune = await prisma.commune.findFirst({
      where: {
        nomCommune: nomCommune.trim(),
        districtId: districtId,
      },
    });
    let commune;

    if (existingCommune) {
      // La commune existe déjà - vérifier qu'elle n'a pas déjà un utilisateur
      const existingUserForCommune = await prisma.utilisateur.findFirst({
        where: { communeId: existingCommune.id },
      });

      if (existingUserForCommune) {
        return res.status(400).json({
          message: `La commune ${nomCommune} du district ${district.nomDistrict} a déjà un compte utilisateur associé.`,
        });
      }

      commune = existingCommune;
    } else {
      // Créer la commune automatiquement
      commune = await prisma.commune.create({
        data: {
          nomCommune: nomCommune.trim(),
          districtId: districtId,
        },
        include: {
          district: true,
        },
      });
    }
    const hashedPassword = await bcrypt.hash(motDePasse, 10);

    const utilisateur = await prisma.utilisateur.create({
      data: {
        nomComplet,
        email,
        motDePasse: hashedPassword,
        telephone,
        role: "USER",
        statut: "EN_ATTENTE", // USER doit attendre l'approbation
        communeId: commune.id,
      },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
      },
    });
    console.log(
      "Nouvel utilisateur créé:",
      utilisateur.nomComplet,
      "- Commune:",
      commune.nomCommune
    );

    // Email de confirmation sans code
    try {
      await sendEmail(
        email,
        "Demande d'inscription soumise",
        `Bonjour ${nomComplet},\n\nVotre demande d'inscription pour la commune 
        ${commune.nomCommune} a été soumise.\n\n⏳ Votre compte est en attente d'approbation 
        par l'administrateur.\n\nVous recevrez un CODE D'ACTIVATION par email dès que l'administrateur 
        approuvera votre compte.\n\nCordialement,\nL'équipe Hôtel des Finances`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email:", emailError.message);
    }

    // ... reste du code Socket.IO ...

    // NOTIFICATION SOCKET.IO POUR LES ADMINS CONNECTÉS
    if (req.io) {
      const notificationData = {
        type: "nouvelle_inscription",
        titre: "Nouvelle demande d'inscription",
        message: `${nomComplet} (${commune.nomCommune}, ${district.nomDistrict}) demande l'approbation de son compte`,
        userId: utilisateur.id,
        userName: nomComplet,
        commune: commune.nomCommune,
        district: district.nomDistrict,
        email: email,
        timestamp: new Date().toISOString(),
      };

      // Envoyer aux admins connectés
      req.io.to("admin_room").emit("nouvelle_inscription", notificationData);
      req.io.to("admin_room").emit("nouvelle_notification", {
        message: `Nouvelle inscription: ${nomComplet} (${commune.nomCommune})`,
        type: "inscription",
      });
      console.log(
        "Notification Socket.IO envoyée aux admins:",
        notificationData
      );
    }

    // Emails de confirmation (avec gestion d'erreur)
    try {
      await sendEmail(
        email,
        "Demande d'inscription soumise - Système de Gestion Budgétaire",
        `Bonjour ${nomComplet},\n\nVotre demande d'inscription pour la commune ${
          commune.nomCommune
        } (District: ${
          commune.district?.nomDistrict || district.nomDistrict
        }) a été soumise avec succès.\n\nVotre compte est en attente d'approbation par l'administrateur 
        de l'Hôtel des Finances.\nVous recevrez un email de notification dès que votre compte sera approuvé ou rejeté.
        \n\nCordialement,\nSystème de Gestion Budgétaire`
      );

      // Notification aux admins par email
      const admins = await prisma.utilisateur.findMany({
        where: { role: "ADMIN", statut: "ACTIF" },
      });

      for (const admin of admins) {
        await sendEmail(
          admin.email,
          "Nouvelle demande d'inscription - Système de Gestion Budgétaire",
          `Bonjour ${admin.nomComplet},\n\nUne nouvelle demande d'inscription a été soumise 
          :\n\n- Nom: ${nomComplet}\n- Email: ${email}\n- Commune: ${commune.nomCommune}\n- 
          District: ${district.nomDistrict}\n\nConnectez-vous à l'application pour approuver ou rejeter 
          cette demande.\n\nCordialement,\nSystème de Gestion Budgétaire`
        );
        console.log("Email envoyé à admin:", admin.email);
      }
    } catch (emailError) {
      console.warn("Erreur envoi email:", emailError.message);
    }

    // Ne pas renvoyer le mot de passe
    const { motDePasse: _, ...utilisateurSafe } = utilisateur;

    res.status(201).json({
      message: `Inscription soumise. En attente d'approbation.`,
      utilisateur: utilisateurSafe,
      needsActivation: true, // NOUVEAU FLAG
      email: email, // Pour redirection
    });
  } catch (error) {
    console.error("Erreur inscription utilisateur:", error);
    res.status(400).json({ message: error.message });
  }
};

// NOUVELLE FONCTION : Route pour obtenir la liste des districts (pour la liste déroulante)
export const getDistricts = async (req, res) => {
  try {
    console.log("Récupération des districts...");

    const districts = await prisma.district.findMany({
      orderBy: { nomDistrict: "asc" },
    });

    console.log(`${districts.length} districts trouvés`);
    res.json(districts);
  } catch (error) {
    console.error("Erreur récupération districts:", error);
    res.status(500).json({ message: error.message });
  }
};

// Inscription générale (détermine automatiquement le type)
export const register = async (req, res) => {
  const { role } = req.body;

  if (role === "ADMIN") {
    return registerAdmin(req, res);
  } else {
    return registerUser(req, res);
  }
};

// Connexion
export const login = async (req, res) => {
  const { email, motDePasse } = req.body;
  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { email },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
      },
    });

    if (!utilisateur) {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect." });
    }

    const isPasswordValid = await bcrypt.compare(
      motDePasse,
      utilisateur.motDePasse
    );
    if (!isPasswordValid) {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect." });
    }

    // Vérification du statut du compte
    if (utilisateur.statut === "EN_ATTENTE") {
      return res.status(403).json({
        message:
          "Votre compte est en attente d'approbation par l'administrateur. Vous recevrez un email de confirmation.",
      });
    }

    if (utilisateur.statut === "REJETE") {
      return res.status(403).json({
        message:
          "Votre demande d'inscription a été rejetée. Contactez l'administrateur pour plus d'informations.",
      });
    }

    // Vérifier si le compte est bloqué
    if (utilisateur.isBlocked) {
      return res.status(403).json({
        message:
          "Votre compte a été bloqué par l'administrateur. Contactez l'Hôtel des Finances pour plus d'informations.",
      });
    }

    // Générer le token JWT
    const token = jwt.sign(
      {
        id: utilisateur.id,
        email: utilisateur.email,
        role: utilisateur.role,
        communeId: utilisateur.communeId,
        nomComplet: utilisateur.nomComplet,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Ne pas renvoyer le mot de passe
    const { motDePasse: _, ...utilisateurSafe } = utilisateur;

    res.json({
      message: "Connexion réussie",
      token,
      utilisateur: utilisateurSafe,
    });
  } catch (error) {
    console.error("Erreur connexion:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};

// Vérifier le token (pour le frontend)
export const verifyToken = async (req, res) => {
  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { id: req.user.id },
      include: {
        commune: {
          include: {
            district: true,
          },
        },
      },
    });

    if (!utilisateur) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }
    const { motDePasse: _, ...utilisateurSafe } = utilisateur;
    res.json({ utilisateur: utilisateurSafe });
  } catch (error) {
    res.status(401).json({ message: "Token invalide" });
  }
};

// Réinitialisation du mot de passe (demande)
export const requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { email },
    });

    if (!utilisateur) {
      // Pour la sécurité, on renvoie le même message même si l'email n'existe pas
      return res.json({
        message:
          "Si cet email existe, vous recevrez un lien de réinitialisation.",
      });
    }

    // Générer un token temporaire pour la réinitialisation
    const resetToken = jwt.sign(
      { id: utilisateur.id, email: utilisateur.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Email avec lien de réinitialisation
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    try {
      await sendEmail(
        email,
        "Réinitialisation de mot de passe - Système de Gestion Budgétaire",
        `Bonjour ${utilisateur.nomComplet},\n\nVous avez demandé une réinitialisation de votre mot de passe.\n\nCliquez sur ce lien pour réinitialiser votre mot de passe (valable 1 heure):\n${resetUrl}\n\nSi vous n'avez pas demandé cette réinitialisation, ignorez cet email.\n\nCordialement,\nSystème de Gestion Budgétaire`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email reset:", emailError.message);
    }

    res.json({
      message:
        "Si cet email existe, vous recevrez un lien de réinitialisation.",
    });
  } catch (error) {
    console.error("Erreur réinitialisation mot de passe:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};

// Réinitialisation du mot de passe (confirmation)
export const resetPassword = async (req, res) => {
  const { token, nouveauMotDePasse } = req.body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const hashedPassword = await bcrypt.hash(nouveauMotDePasse, 10);

    await prisma.utilisateur.update({
      where: { id: decoded.id },
      data: { motDePasse: hashedPassword },
    });

    res.json({ message: "Mot de passe réinitialisé avec succès" });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res
        .status(400)
        .json({ message: "Le lien de réinitialisation a expiré." });
    }
    res.status(400).json({ message: "Lien de réinitialisation invalide." });
  }
};

// Générer et envoyer un code à 6 chiffres
export const requestPasswordResetCode = async (req, res) => {
  const { email } = req.body;

  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { email },
    });

    if (!utilisateur) {
      return res.json({
        message:
          "Si cet email existe, vous recevrez un code de réinitialisation.",
      });
    }

    // Générer un code à 6 chiffres
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Stocker le code avec expiration (1 heure)
    const expiresAt = new Date(Date.now() + 3600000); // 1 heure

    await prisma.utilisateur.update({
      where: { id: utilisateur.id },
      data: {
        resetCode,
        resetCodeExpiresAt: expiresAt,
      },
    });

    // Envoyer l'email avec le code
    try {
      await sendEmail(
        email,
        "Code de Réinitialisation - Système de Gestion Budgétaire",
        `Bonjour ${utilisateur.nomComplet},\n\nVotre code de réinitialisation de mot de passe est :\n\n${resetCode}\n\nCe code est valable pendant 1 heure.\n\nSi vous n'avez pas demandé cette réinitialisation, ignorez cet email.\n\nCordialement,\nSystème de Gestion Budgétaire`
      );
    } catch (emailError) {
      console.warn("Erreur envoi email code:", emailError.message);
    }

    res.json({
      message:
        "Si cet email existe, vous recevrez un code de réinitialisation.",
    });
  } catch (error) {
    console.error("Erreur génération code:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};

// Vérifier le code à 6 chiffres
export const verifyResetCode = async (req, res) => {
  const { email, code } = req.body;

  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { email },
    });

    if (!utilisateur || !utilisateur.resetCode) {
      return res.status(400).json({ message: "Code invalide ou expiré." });
    }

    // Vérifier si le code a expiré
    if (new Date() > utilisateur.resetCodeExpiresAt) {
      return res
        .status(400)
        .json({ message: "Le code a expiré. Demandez un nouveau code." });
    }

    // Vérifier si le code correspond
    if (utilisateur.resetCode !== code) {
      return res.status(400).json({ message: "Code incorrect." });
    }

    res.json({
      message: "Code vérifié avec succès",
      email: utilisateur.email,
    });
  } catch (error) {
    console.error("Erreur vérification code:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};

// Réinitialiser le mot de passe avec le code
export const resetPasswordWithCode = async (req, res) => {
  const { email, code, nouveauMotDePasse } = req.body;

  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { email },
    });

    if (!utilisateur || !utilisateur.resetCode) {
      return res.status(400).json({ message: "Code invalide ou expiré." });
    }

    // Vérifier si le code a expiré
    if (new Date() > utilisateur.resetCodeExpiresAt) {
      return res
        .status(400)
        .json({ message: "Le code a expiré. Demandez un nouveau code." });
    }

    // Vérifier si le code correspond
    if (utilisateur.resetCode !== code) {
      return res.status(400).json({ message: "Code incorrect." });
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(nouveauMotDePasse, 10);

    // Mettre à jour le mot de passe et supprimer le code
    await prisma.utilisateur.update({
      where: { id: utilisateur.id },
      data: {
        motDePasse: hashedPassword,
        resetCode: null,
        resetCodeExpiresAt: null,
      },
    });

    console.log(`Mot de passe réinitialisé pour ${email}`);
    res.json({ message: "Mot de passe réinitialisé avec succès" });
  } catch (error) {
    console.error("Erreur réinitialisation:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};

// NOUVELLE FONCTION : Changement de mot de passe
export const changePassword = async (req, res) => {
  const { ancienMotDePasse, nouveauMotDePasse } = req.body;

  try {
    // Récupérer l'utilisateur actuel
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { id: req.user.id },
    });

    if (!utilisateur) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Vérifier l'ancien mot de passe
    const isOldPasswordValid = await bcrypt.compare(
      ancienMotDePasse,
      utilisateur.motDePasse
    );
    if (!isOldPasswordValid) {
      return res
        .status(400)
        .json({ message: "L'ancien mot de passe est incorrect" });
    }

    // Vérifier que le nouveau mot de passe est différent de l'ancien
    const isSamePassword = await bcrypt.compare(
      nouveauMotDePasse,
      utilisateur.motDePasse
    );
    if (isSamePassword) {
      return res.status(400).json({
        message:
          "Le nouveau mot de passe doit être différent de l'ancien mot de passe",
      });
    }

    // Validation du nouveau mot de passe
    if (nouveauMotDePasse.length < 8) {
      return res.status(400).json({
        message: "Le nouveau mot de passe doit contenir au moins 8 caractères",
      });
    }

    // Validation de la complexité
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(nouveauMotDePasse)) {
      return res.status(400).json({
        message:
          "Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre",
      });
    }

    // Hasher le nouveau mot de passe
    const hashedNewPassword = await bcrypt.hash(nouveauMotDePasse, 10);

    // Mettre à jour le mot de passe dans la base de données
    await prisma.utilisateur.update({
      where: { id: req.user.id },
      data: { motDePasse: hashedNewPassword },
    });

    console.log("Mot de passe modifié pour utilisateur:", utilisateur.email);

    // Logger l'activité
    await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        type: "PASSWORD_CHANGED",
        description: `Mot de passe modifié`,
        metadata: {
          userRole: utilisateur.role,
          communeNom: utilisateur.commune?.nomCommune,
        },
      },
    });

    // Email de notification (optionnel)
    try {
      await sendEmail(
        utilisateur.email,
        "Mot de passe modifié - Système de Gestion Budgétaire",
        `Bonjour ${utilisateur.nomComplet},\n\nVotre mot de passe a été modifié avec succès.\n\nSi vous n'êtes pas à l'origine de cette modification, contactez immédiatement l'administrateur.\n\nCordialement,\nSystème de Gestion Budgétaire`
      );
    } catch (emailError) {
      console.warn(
        "Erreur envoi email changement mot de passe:",
        emailError.message
      );
    }

    res.json({
      message: "Mot de passe modifié avec succès",
    });

    // NOTIFICATION SOCKET.IO POUR ADMIN
    if (req.io) {
      // Récupérer les admins
      const admins = await prisma.utilisateur.findMany({
        where: { role: "ADMIN", statut: "ACTIF" },
      });

      // Notifier tous les admins
      req.io.to("admin_room").emit("password_changed", {
        userId: utilisateur.id,
        userName: utilisateur.nomComplet,
        email: utilisateur.email,
        role: utilisateur.role,
        commune: utilisateur.commune?.nomCommune,
        timestamp: new Date().toISOString(),
      });

      // Email aux admins
      for (const admin of admins) {
        try {
          await sendEmail(
            admin.email,
            "🔐 Changement de Mot de Passe - Notification Admin",
            `Bonjour ${admin.nomComplet},\n\nL'utilisateur ${
              utilisateur.nomComplet
            } (${utilisateur.email}) a modifié son mot de passe.\n\n${
              utilisateur.role === "USER"
                ? `Commune: ${utilisateur.commune?.nomCommune}\n`
                : "Rôle: Administrateur\n"
            }\nDate: ${new Date().toLocaleString(
              "fr-FR"
            )}\n\nCeci est une notification de sécurité.\n\nCordialement,\nSystème de Gestion Budgétaire`
          );
        } catch (emailError) {
          console.warn("Erreur envoi email admin:", emailError.message);
        }
      }
    }
  } catch (error) {
    console.error("Erreur changement mot de passe:", error);
    res.status(500).json({
      message: error.message || "Erreur lors du changement de mot de passe",
    });
  }
};
