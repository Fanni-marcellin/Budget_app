/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class', // Activation du mode sombre via classe
  theme: {
    extend: {
      colors: {
        // Palette de couleurs principale (bleus institutionnels)
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6', // Bleu principal
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e3a8a', // Bleu foncé pour les en-têtes
          900: '#1e293b',
        },
        // Couleurs pour le mode sombre
        dark: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155', // Arrière-plan sombre principal
          800: '#1e293b', // Arrière-plan sidebar sombre
          900: '#0f172a', // Arrière-plan le plus foncé
        },
        // Couleurs pour les statuts
        status: {
          pending: '#fbbf24', // Jaune pour "En attente"
          approved: '#10b981', // Vert pour "Approuvé"
          rejected: '#ef4444', // Rouge pour "Rejeté"
        }
      },
      // Polices
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      // Ombre personnalisée pour les cartes
      boxShadow: {
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'modal': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      },
      // Tailles personnalisées
      maxWidth: {
        '8xl': '90rem',
      }
    },
  },
  plugins: [
    // Plugin pour les animations de transition
    //require('@tailwindcss/line-clamp'),
  ],
}
