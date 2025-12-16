import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Polyfill pour process.env si nécessaire (à éviter si possible)
    "process.env": process.env,
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      // Proxy pour les requêtes API vers le backend
      "/api": {
        target: "http://localhost:3227",
        changeOrigin: true,
        secure: false,
      },
      "/uploads": {
        target: "http://localhost:3227",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  envPrefix: ["VITE_", "REACT_APP_"], // Permet d'utiliser les deux préfixes
  build: {
    outDir: "dist",
  },
});