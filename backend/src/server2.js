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
import dashboardRoutes from './routes/dashboardRoutes.js';
import tableauxEquilibreRoutes from './routes/tableauxEquilibreRoutes.js';
import rapportRoutes from './routes/rapportRoutes.js';
import fichePerformanceRoutes from './routes/fichePerformanceRoutes.js';



const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
  transports: ["websocket", "polling"], 
  allowEIO3: true, 
});


app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.resolve('./uploads')));

app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes avec validation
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
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/tableaux-equilibre', tableauxEquilibreRoutes);
app.use('/api/rapports', rapportRoutes);
app.use("/api/fiches-performance", fichePerformanceRoutes);


io.on("connection", (socket) => {
  console.log("Utilisateur connecté:", socket.id);

  socket.on("join_room", (data) => {
    const { userId, role, communeId } = data;
    if (role === "ADMIN") {
      socket.join("admin_room");
      console.log(`Admin ${userId} rejoint admin_room`);
    } else if (communeId) {
      socket.join(`commune_${communeId}`);
      console.log(`User ${userId} rejoint commune_${communeId}`);
    }
    console.log(`Utilisateur ${userId} a rejoint la room`);
  });

  socket.on("disconnect", () => {
    console.log("Utilisateur déconnecté:", socket.id);
  });
});

app.use((err, req, res, next) => {
  console.error('❌ Erreur serveur:', err.stack);
  console.error(err.stack);
  res.status(500).json({
    message: "Erreur interne du serveur",
    error: process.env.NODE_ENV === "development" ? err.message : {},
  });
});

app.use((req, res) => {
  console.log(`❓ Route non trouvée: ${req.method} ${req.path}`);
  console.log(`Route non trouvée: ${req.method} ${req.path}`);
  res.status(404).json({ message: "Route non trouvée" });
});

const PORT = process.env.PORT || 3227;
server.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📡 Socket.IO actif`);
  console.log(
    `🌍 Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:5173"}`
  );
  console.log(`📁 Uploads disponibles sur: http://localhost:${PORT}/uploads`);
  console.log(`🧪 Test uploads: http://localhost:${PORT}/test-uploads`);

  const profilesPath = path.join(__dirname, "uploads", "profiles");
  if (fs.existsSync(profilesPath)) {
    const files = fs.readdirSync(profilesPath);
    console.log(`📸 ${files.length} fichiers dans uploads/profiles`);
  }
});

process.on("SIGTERM", () => {
  console.log("SIGTERM reçu, arrêt du serveur...");
  server.close(() => {
    console.log("Serveur arrêté");
  });
});
