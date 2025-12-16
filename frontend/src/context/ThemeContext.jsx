// context/ThemeContext.jsx 
import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [accentColor, setAccentColor] = useState(localStorage.getItem('accentColor') || 'blue');

  // Nouvelles couleurs selon vos spécifications
  const availableColors = [
    { name: 'Bleu', value: 'blue', hex: '#2563eb', preview: 'bg-blue-600' },
    { name: 'Noir-Violet', value: 'green', hex: '#553c9a', preview: 'bg-purple-900' }, // Changé de vert
    { name: 'Rose', value: 'red', hex: '#db2777', preview: 'bg-pink-600' }, // Changé de rouge
    { name: 'Violet', value: 'purple', hex: '#9333ea', preview: 'bg-purple-600' },
    { name: 'Rose Flou', value: 'orange', hex: '#e879a6', preview: 'bg-pink-300' }, // Changé d'orange
  ];

  // Gestion du thème sombre/clair
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Gestion des couleurs d'accent
  useEffect(() => {
    const root = document.documentElement;
    
    // Supprimer toutes les classes de couleur existantes
    availableColors.forEach(color => {
      root.classList.remove(`theme-${color.value}`);
    });
    
    // Ajouter la nouvelle classe de couleur
    root.classList.add(`theme-${accentColor}`);
    localStorage.setItem('accentColor', accentColor);

    // Définir les variables CSS personnalisées
    const selectedColor = availableColors.find(c => c.value === accentColor);
    if (selectedColor) {
      root.style.setProperty('--current-accent', selectedColor.hex);
    }
  }, [accentColor]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  // Fonction pour obtenir les classes CSS basées sur la couleur d'accent MISE À JOUR
  const getAccentClasses = (type = 'bg', variant = 'primary') => {
    const colorMap = {
      blue: {
        bg: variant === 'primary' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-100 dark:bg-blue-900',
        text: 'text-blue-600 dark:text-blue-400',
        border: 'border-blue-600',
        ring: 'ring-blue-500',
        light: 'bg-blue-50 hover:bg-blue-100',
        lightDark: 'dark:bg-blue-900 dark:hover:bg-blue-800',
      },
      // Noir-Violet (anciennement green)
      green: {
        bg: variant === 'primary' ? 'bg-purple-900 hover:bg-purple-950' : 'bg-purple-100 dark:bg-purple-900',
        text: 'text-purple-900 dark:text-purple-400',
        border: 'border-purple-900',
        ring: 'ring-purple-700',
        light: 'bg-purple-50 hover:bg-purple-100',
        lightDark: 'dark:bg-purple-900 dark:hover:bg-purple-800',
      },
      // Rose (anciennement red)
      red: {
        bg: variant === 'primary' ? 'bg-pink-600 hover:bg-pink-700' : 'bg-pink-100 dark:bg-pink-900',
        text: 'text-pink-600 dark:text-pink-400',
        border: 'border-pink-600',
        ring: 'ring-pink-500',
        light: 'bg-pink-50 hover:bg-pink-100',
        lightDark: 'dark:bg-pink-900 dark:hover:bg-pink-800',
      },
      purple: {
        bg: variant === 'primary' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-purple-100 dark:bg-purple-900',
        text: 'text-purple-600 dark:text-purple-400',
        border: 'border-purple-600',
        ring: 'ring-purple-500',
        light: 'bg-purple-50 hover:bg-purple-100',
        lightDark: 'dark:bg-purple-900 dark:hover:bg-purple-800',
      },
      // Rose Flou (anciennement orange)
      orange: {
        bg: variant === 'primary' ? 'bg-pink-300 hover:bg-pink-400' : 'bg-pink-100 dark:bg-pink-900',
        text: 'text-pink-400 dark:text-pink-300',
        border: 'border-pink-300',
        ring: 'ring-pink-400',
        light: 'bg-pink-50 hover:bg-pink-100',
        lightDark: 'dark:bg-pink-900 dark:hover:bg-pink-800',
      },
    };

    return colorMap[accentColor]?.[type] || colorMap.blue[type];
  };

  // Fonction pour obtenir les styles inline pour les éléments qui ne peuvent pas utiliser les classes CSS
  const getAccentStyles = (type = 'background') => {
    const selectedColor = availableColors.find(c => c.value === accentColor);
    if (!selectedColor) return {};

    const styleMap = {
      background: { backgroundColor: selectedColor.hex },
      color: { color: selectedColor.hex },
      border: { borderColor: selectedColor.hex },
      boxShadow: { boxShadow: `0 0 0 3px ${selectedColor.hex}25` },
    };

    return styleMap[type] || {};
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      toggleTheme, 
      accentColor, 
      setAccentColor,
      availableColors,
      getAccentClasses,
      getAccentStyles
    }}>
      {children}
    </ThemeContext.Provider>
  );
};