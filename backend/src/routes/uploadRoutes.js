// routes/uploadRoutes.js - Version avec debug amélioré
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import authMiddleware from "../middleware/authMiddleware.js";
import { PrismaClient } from "@prisma/client";
import { fileURLToPath } from "url";
import { sendEmail } from "../utils/email.js"; // ✅ AJOUTER CETTE LIGNE

// Pour __dirname avec ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const prisma = new PrismaClient();

// Configuration de multer pour l'upload d'images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadsDir = path.join(process.cwd(), "uploads");
    const profilesDir = path.join(uploadsDir, "profiles");

    // Créer les dossiers s'ils n'existent pas
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log("✅ Dossier uploads créé:", uploadsDir);
    }

    if (!fs.existsSync(profilesDir)) {
      fs.mkdirSync(profilesDir, { recursive: true });
      console.log("✅ Dossier profiles créé:", profilesDir);
    }

    console.log("📁 Destination upload:", profilesDir);
    cb(null, profilesDir);
  },
  filename: function (req, file, cb) {
    // Générer un nom unique pour le fichier
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const extension = path.extname(file.originalname);
    const filename = "profile-" + uniqueSuffix + extension;

    console.log("📂 Nom du fichier généré:", filename);
    cb(null, filename);
  },
});

// Filtre pour les types de fichiers autorisés
const fileFilter = (req, file, cb) => {
  console.log("🔍 Type de fichier:", file.mimetype);
  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Format de fichier non supporté. Utilisez JPG, PNG, GIF ou WebP."
      ),
      false
    );
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024, // 1MB max
  },
  fileFilter: fileFilter,
});

// Route pour upload de photo de profil
router.post(
  "/profile-photo",
  authMiddleware,
  upload.single("photo"),
  async (req, res) => {
    try {
      console.log("📤 Tentative d'upload pour utilisateur:", req.user.id);

      if (!req.file) {
        console.log("❌ Aucun fichier fourni");
        return res.status(400).json({ message: "Aucun fichier fourni" });
      }

      console.log("✅ Fichier uploadé:", {
        originalname: req.file.originalname,
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size,
      });

      // Vérifier que le fichier existe physiquement
      if (!fs.existsSync(req.file.path)) {
        console.log("❌ Fichier non trouvé après upload:", req.file.path);
        return res
          .status(500)
          .json({ message: "Erreur lors de la sauvegarde du fichier" });
      }

      // URL de la photo (chemin relatif)
      const photoUrl = `/uploads/profiles/${req.file.filename}`;
      console.log("🔗 URL générée:", photoUrl);

      // Mettre à jour la photo de l'utilisateur dans la base de données
      {
        /*const updatedUser = await prisma.utilisateur.update({
        where: { id: req.user.id },
        data: { photoUrl: photoUrl },
        include: {
          commune: {
            include: {
              district: true,
            },
          },
        },
      });*/
      }

      // Récupérer l'ancienne photo si elle existe
      const oldUser = await prisma.utilisateur.findUnique({
        where: { id: req.user.id },
      });

      // Mettre à jour avec la nouvelle photo
      const updatedUser = await prisma.utilisateur.update({
        where: { id: req.user.id },
        data: { photoUrl: photoUrl },
        include: {
          commune: {
            include: {
              district: true,
            },
          },
        },
      });

      console.log(
        "✅ Base de données mise à jour pour utilisateur:",
        req.user.id
      );

      // Logger l'activité
      await prisma.activityLog.create({
        data: {
          userId: req.user.id,
          type: oldUser.photoUrl ? "PHOTO_CHANGED" : "PHOTO_ADDED",
          description: oldUser.photoUrl
            ? "Photo de profil modifiée"
            : "Photo de profil ajoutée",
          metadata: {
            oldPhotoUrl: oldUser.photoUrl || null,
            newPhotoUrl: photoUrl,
            userRole: updatedUser.role,
            communeNom: updatedUser.commune?.nomCommune,
          },
        },
      });

      // NOTIFICATION SOCKET.IO POUR ADMIN
      if (req.io) {
        req.io.to("admin_room").emit("photo_updated", {
          userId: req.user.id,
          userName: updatedUser.nomComplet,
          email: updatedUser.email,
          photoUrl: photoUrl,
          role: updatedUser.role,
          commune: updatedUser.commune?.nomCommune,
          timestamp: new Date().toISOString(),
        });

        // Email aux admins
        const admins = await prisma.utilisateur.findMany({
          where: { role: "ADMIN", statut: "ACTIF" },
        });

        // Email aux admins
        {
          for (const admin of admins) {
            try {
              await sendEmail(
                admin.email,
                "📸 Photo de Profil Modifiée - Notification Admin",
                `Bonjour ${admin.nomComplet},\n\nL'utilisateur ${
                  updatedUser.nomComplet
                } (${updatedUser.email}) a ${
                  updatedUser.photoUrl ? "modifié" : "ajouté"
                } sa photo de profil.\n\n${
                  updatedUser.role === "USER"
                    ? `Commune: ${updatedUser.commune?.nomCommune}\n`
                    : "Rôle: Administrateur\n"
                }\nDate: ${new Date().toLocaleString(
                  "fr-FR"
                )}\n\nCordialement,\nSystème de Gestion Budgétaire`
              );
            } catch (emailError) {
              console.warn("Erreur envoi email admin:", emailError.message);
            }
          }
        }
      }

      console.log(
        "✅ Base de données mise à jour pour utilisateur:",
        req.user.id
      );

      // Ne pas renvoyer le mot de passe
      const { motDePasse: _, ...userSafe } = updatedUser;

      // Construire l'URL complète pour vérification
      const fullUrl = `http://localhost:${process.env.PORT || 3227}${photoUrl}`;
      console.log("🌐 URL complète de test:", fullUrl);

      res.json({
        message: "Photo de profil mise à jour avec succès",
        photoUrl: photoUrl,
        //fullUrl: fullUrl, // Pour debug
        utilisateur: userSafe,
      });
    } catch (error) {
      console.error("❌ Erreur upload photo:", error);

      // Supprimer le fichier en cas d'erreur
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
        console.log("🗑️ Fichier supprimé après erreur");
      }

      res.status(500).json({
        message: error.message || "Erreur lors de l'upload de la photo",
      });
    }
  }
);

// Route pour supprimer une photo de profil
{
  /*router.delete("/profile-photo", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.utilisateur.findUnique({
      where: { id: req.user.id },
    });

    if (!user || !user.photoUrl) {
      return res.status(404).json({ message: "Aucune photo à supprimer" });
    }

    // Supprimer le fichier physique
    const filePath = path.join(process.cwd(), user.photoUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log("🗑️ Fichier supprimé:", filePath);
    }

    // Mettre à jour la base de données
    await prisma.utilisateur.update({
      where: { id: req.user.id },
      data: { photoUrl: null },
    });

    // Logger la suppression
    await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        type: "PHOTO_DELETED",
        description: `Photo de profil supprimée`,
        metadata: {
          deletedPhotoUrl: user.photoUrl,
          userRole: user.role,
        },
      },
    });

    res.json({ message: "Photo supprimée avec succès" });
  } catch (error) {
    console.error("❌ Erreur suppression photo:", error);
    res.status(500).json({ message: "Erreur lors de la suppression" });
  }
});*/
}

router.delete("/profile-photo", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.utilisateur.findUnique({
      where: { id: req.user.id },
      include: {
        commune: {
          include: { district: true },
        },
      },
    });

    if (!user || !user.photoUrl) {
      return res.status(404).json({ message: "Aucune photo à supprimer" });
    }

    // Supprimer le fichier physique
    const filePath = path.join(process.cwd(), user.photoUrl.replace(/^\//, ""));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log("🗑️ Fichier supprimé:", filePath);
    }

    // Mettre à jour la base de données
    const updatedUser = await prisma.utilisateur.update({
      where: { id: req.user.id },
      data: { photoUrl: null },
      include: {
        commune: {
          include: { district: true },
        },
      },
    });

    // Logger l'activité
    await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        type: "PHOTO_DELETED",
        description: "Photo de profil supprimée",
        metadata: {
          deletedPhotoUrl: updatedUser.photoUrl, // ✅ Utiliser updatedUser
          userRole: user.role,
          communeNom: user.commune?.nomCommune,
        },
      },
    });

    // Notification Socket.IO pour admin
    if (req.io) {
      req.io.to("admin_room").emit("photo_deleted", {
        userId: req.user.id,
        userName: updatedUser.nomComplet,
        email: updatedUser.email,
        role: updatedUser.role,
        commune: updatedUser.commune?.nomCommune,
        timestamp: new Date().toISOString(),
      });
    }

    // Email admin
    const admins = await prisma.utilisateur.findMany({
      where: { role: "ADMIN", statut: "ACTIF" },
    });

    for (const admin of admins) {
      try {
        await sendEmail(
          admin.email,
          "🗑️ Photo de Profil Supprimée",
          `${updatedUser.nomComplet} ${
            updatedUser.role === "ADMIN"
              ? "(Admin)"
              : `(${updatedUser.commune?.nomCommune})`
          } a supprimé sa photo de profil.`
        );
      } catch (emailError) {
        console.warn("Erreur email:", emailError.message);
      }
    }

    const { motDePasse, ...userSafe } = updatedUser;
    res.json({
      message: "Photo supprimée avec succès",
      utilisateur: userSafe,
    });
  } catch (error) {
    console.error("❌ Erreur suppression photo:", error);
    res.status(500).json({ message: "Erreur lors de la suppression" });
  }
});

export default router;
