// utils/helpers.js
/**
 * Formate une date en chaîne lisible
 * @param {Date|string} date - La date à formater
 * @param {string} locale - La locale à utiliser (par défaut 'fr-FR')
 * @returns {string} La date formatée
 */
export const formatDate = (date, locale = 'fr-FR') => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

/**
 * Formate un montant en Ariary (Ar)
 * @param {number} amount - Le montant à formater
 * @returns {string} Le montant formaté
 */
export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return '0 Ar';
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'MGA',
    minimumFractionDigits: 0
  }).format(amount);
};

/**
 * Génère une couleur aléatoire pour les graphiques
 * @returns {string} Code hexadécimal de couleur
 */
export const getRandomColor = () => {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

/**
 * Vérifie si un utilisateur a un rôle spécifique
 * @param {Object} user - L'objet utilisateur
 * @param {string|string[]} roles - Rôle(s) à vérifier
 * @returns {boolean} True si l'utilisateur a le rôle, false sinon
 */
export const hasRole = (user, roles) => {
  if (!user || !user.role) return false;
  if (Array.isArray(roles)) {
    return roles.includes(user.role);
  }
  return user.role === roles;
};

/**
 * Capitalize la première lettre d'une chaîne
 * @param {string} str - La chaîne à transformer
 * @returns {string} La chaîne avec la première lettre en majuscule
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Génère un ID unique
 * @returns {string} ID unique
 */
export const generateId = () => {
  return Math.random().toString(36).substr(2, 9);
};