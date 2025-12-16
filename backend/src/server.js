//src/server.js
import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { Server } from "socket.io";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import des routes
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import districtRoutes from "./routes/districtRoutes.js";
import communeRoutes from "./routes/communeRoutes.js";
import programmeRoutes from "./routes/programmeRoutes.js";
import actionRoutes from "./routes/actionRoutes.js";
import activiteRoutes from "./routes/activiteRoutes.js";
import compteRoutes from "./routes/compteRoutes.js";
import recetteRoutes from "./routes/recetteRoutes.js";
import depenseRoutes from "./routes/depenseRoutes.js";
import utilisateurRoutes from "./routes/utilisateurRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import tableauxEquilibreRoutes from "./routes/tableauxEquilibreRoutes.js";
import rapportRoutes from "./routes/rapportRoutes.js";
import fichePerformanceRoutes from './routes/fichePerformanceRoutes.js';

const app = express();
const server = http.createServer(app);

// ===== CONFIGURATION INTELLIGENTE AVEC RENDER_EXTERNAL_URL =====
const isProduction = process.env.NODE_ENV === "production";
const PORT = process.env.PORT || 3227;

// RENDER_EXTERNAL_URL est fourni automatiquement par Render
const BACKEND_URL = process.env.RENDER_EXTERNAL_URL || 
  (isProduction ? `https://budget-77s2.onrender.com` : `http://localhost:${PORT}`);

const FRONTEND_URL = process.env.FRONTEND_URL || 
  process.env.RENDER_EXTERNAL_URL || 
  (isProduction ? BACKEND_URL : "http://localhost:5173");

console.log('🔧 Configuration détectée:', {
  environment: process.env.NODE_ENV || 'development',
  isProduction,
  backendUrl: BACKEND_URL,
  frontendUrl: FRONTEND_URL,
  renderExternalUrl: process.env.RENDER_EXTERNAL_URL || 'Non défini (normal en local)'
});

// Configuration Socket.IO
const io = new Server(server, {
  cors: {
    origin: isProduction 
      ? [FRONTEND_URL, BACKEND_URL, process.env.RENDER_EXTERNAL_URL].filter(Boolean)
      : "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
  allowEIO3: true,
});

// ===== MIDDLEWARE CORS INTELLIGENT =====
app.use(
  cors({
    origin: function(origin, callback) {
      if (isProduction) {
        // En production, accepter Render URLs et requêtes same-origin
        const allowedOrigins = [
          FRONTEND_URL,
          BACKEND_URL,
          process.env.RENDER_EXTERNAL_URL
        ].filter(Boolean);
        
        if (!origin || allowedOrigins.some(allowed => allowed?.includes(origin?.replace('https://', '')))) {
          callback(null, true);
        } else {
          callback(null, true); // Permissif pour éviter les blocages
        }
      } else {
        // En développement, accepter tout
        callback(null, true);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ===== CRÉER ET SERVIR LE DOSSIER UPLOADS =====
const uploadsPath = path.resolve("./uploads");
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
  console.log('📁 Dossier uploads créé');
}

// Créer les sous-dossiers nécessaires
const profilesPath = path.join(uploadsPath, 'profiles');
const documentsPath = path.join(uploadsPath, 'documents');
if (!fs.existsSync(profilesPath)) fs.mkdirSync(profilesPath, { recursive: true });
if (!fs.existsSync(documentsPath)) fs.mkdirSync(documentsPath, { recursive: true });

app.use("/uploads", express.static(uploadsPath));

// Middleware Socket.IO
app.use((req, res, next) => {
  req.io = io;
  next();
});

// ===== ROUTES API =====
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/districts", districtRoutes);
app.use("/api/communes", communeRoutes);
app.use("/api/programmes", programmeRoutes);
app.use("/api/actions", actionRoutes);
app.use("/api/activites", activiteRoutes);
app.use("/api/comptes", compteRoutes);
app.use("/api/recettes", recetteRoutes);
app.use("/api/depenses", depenseRoutes);
app.use("/api/utilisateurs", utilisateurRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/tableaux-equilibre", tableauxEquilibreRoutes);
app.use("/api/rapports", rapportRoutes);
app.use("/api/fiches-performance", fichePerformanceRoutes);

// ===== SERVIR LE FRONTEND EN PRODUCTION =====
if (isProduction) {
  const frontendPath = path.join(__dirname, "../../frontend/dist");

  if (fs.existsSync(frontendPath)) {
    console.log('✅ Frontend dist trouvé:', frontendPath);
    
    // Servir les fichiers statiques du frontend
    app.use(express.static(frontendPath));

    // Route catch-all pour React Router (SANS app.get('*'))
    // Utilise app.use avec middleware au lieu de app.get
    app.use((req, res, next) => {
      // Ne pas intercepter les routes API et uploads
      if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
        return next();
      }
      
      // Pour toutes les autres routes, servir index.html
      const indexPath = path.join(frontendPath, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        next(); // Passer au middleware 404
      }
    });
  } else {
    console.warn('⚠️ Frontend dist non trouvé à:', frontendPath);
  }
}

// ===== SOCKET.IO =====
io.on("connection", (socket) => {
  console.log("✅ Utilisateur connecté:", socket.id);

  socket.on("join_room", (data) => {
    const { userId, role, communeId } = data;
    if (role === "ADMIN") {
      socket.join("admin_room");
      console.log(`👤 Admin ${userId} rejoint admin_room`);
    } else if (communeId) {
      socket.join(`commune_${communeId}`);
      console.log(`👤 User ${userId} rejoint commune_${communeId}`);
    }
  });

  socket.on("disconnect", () => {
    console.log("❌ Utilisateur déconnecté:", socket.id);
  });
});

// ===== GESTION D'ERREURS =====
app.use((err, req, res, next) => {
  console.error("❌ Erreur serveur:", err.message);
  res.status(500).json({
    message: "Erreur interne du serveur",
    error: isProduction ? {} : err.message,
  });
});

// ===== ROUTE 404 (doit être APRÈS le middleware frontend) =====
app.use((req, res) => {
  console.log(`❓ Route non trouvée: ${req.method} ${req.path}`);
  res.status(404).json({ message: "Route non trouvée" });
});

// ===== DÉMARRAGE DU SERVEUR =====
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📡 Socket.IO actif`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🌍 Frontend URL: ${FRONTEND_URL}`);
  console.log(`📁 Backend URL: ${BACKEND_URL}`);
  console.log(`📁 Uploads disponibles: ${BACKEND_URL}/uploads`);
  
  if (isProduction && process.env.RENDER_EXTERNAL_URL) {
    console.log(`✅ Render External URL détectée: ${process.env.RENDER_EXTERNAL_URL}`);
  }
});

// ===== GESTION PROPRE DE L'ARRÊT =====
process.on("SIGTERM", () => {
  console.log("⚠️ SIGTERM reçu, arrêt du serveur...");
  server.close(() => {
    console.log("✅ Serveur arrêté");
  });
});

process.on("SIGINT", () => {
  console.log("⚠️ SIGINT reçu, arrêt du serveur...");
  server.close(() => {
    console.log("✅ Serveur arrêté");
  });
});