// components/UI/Pagination.jsx
import React, { useContext } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ThemeContext } from '../../context/ThemeContext';

const Pagination = ({ 
  currentPage = 1, 
  totalPages = 1, 
  onPageChange,
  itemsPerPage = 10,
  totalItems = 0
}) => {
  const { getAccentClasses, accentColor, theme} = useContext(ThemeContext);
  

  // Génération des numéros de pages pour la pagination
  const generatePageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1, '...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1, '...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...', totalPages);
      }
    }
    
    return pageNumbers;
  };

  const pageNumbers = generatePageNumbers();

  if (totalPages <= 1) return null;

  // Fonction pour obtenir les styles CSS variables basés sur la couleur d'accent
  const getButtonStyles = (isActive = false, isDisabled = false) => {
    if (isDisabled) {
      return {
        backgroundColor: theme === 'dark' ? '#1e293b' : '#f3f4f6', // gris clair ou gris foncé
        color:  theme === 'dark' ? '#64748b' : '#9ca3af',
        borderColor: theme === 'dark' ? '#334155' : '#e5e7eb',
        cursor: 'not-allowed'
      };
    }

    if (isActive) {
      return {
        backgroundColor: `var(--accent-600)`,
        color: 'white',
        borderColor: `var(--accent-600)`,
      };
    }

    return {
      backgroundColor: theme === 'dark' ? '#0f172a' : 'white', // sombre si dark, blanc si light
      color: `var(--accent-600)`,
      borderColor: `var(--accent-600)`,
    };
  };

  const getButtonHoverStyles = () => ({
    backgroundColor: `var(--accent-200)`,
    borderColor: `var(--accent-700)`,
  });

  return (
    <div className="mt-6 bg-white dark:bg-slate-950 py-1">
      <div className="flex justify-center">
        <div className="flex items-center space-x-2">
          {/* Bouton Précédent */}
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center px-4 py-2 text-sm font-medium 
            border border-gray-300 rounded-md transition-all duration-200 
            hover:scale-105 disabled:opacity-100
            disabled:cursor-not-allowed"
            style={getButtonStyles(false, currentPage === 1)}
            onMouseEnter={(e) => {
              if (currentPage !== 1) {
                Object.assign(e.target.style, getButtonHoverStyles());
              }
            }}
            onMouseLeave={(e) => {
              if (currentPage !== 1) {
                Object.assign(e.target.style, getButtonStyles(false, false));
              }
            }}
          >
            <ChevronLeft size={16} className="mr-1" />
            Page Précédente
          </button>
          
          {/* Numéros de pages */}
          <div className="flex items-center space-x-1">
            {pageNumbers.map((pageNumber, index) => {
              if (pageNumber === '...') {
                return (
                  <span 
                    key={index} 
                    className="px-3 py-2 text-gray-500 dark:text-gray-400"
                  >
                    ...
                  </span>
                );
              }
              
              const isCurrentPage = pageNumber === currentPage;
              
              return (
                <button
                  key={pageNumber}
                  onClick={() => onPageChange(pageNumber)}
                  className="w-10 h-10 text-sm font-bold border rounded-xl transition-all duration-200 hover:scale-110 transform"
                  style={getButtonStyles(isCurrentPage, false)}
                  onMouseEnter={(e) => {
                    if (!isCurrentPage) {
                      Object.assign(e.target.style, getButtonHoverStyles());
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isCurrentPage) {
                      Object.assign(e.target.style, getButtonStyles(false, false));
                    }
                  }}
                >
                  {pageNumber}
                </button>
              );
            })}
          </div>
          
          {/* Bouton Suivant */}
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center px-4 py-2 text-sm font-medium border border-gray-300 
            rounded-lg transition-all duration-200 hover:scale-105 disabled:opacity-100 
            disabled:cursor-not-allowed"
            style={getButtonStyles(false, currentPage === totalPages)}
            onMouseEnter={(e) => {
              if (currentPage !== totalPages) {
                Object.assign(e.target.style, getButtonHoverStyles());
              }
            }}
            onMouseLeave={(e) => {
              if (currentPage !== totalPages) {
                Object.assign(e.target.style, getButtonStyles(false, false));
              }
            }}
          >
            Page Suivante
            <ChevronRight size={16} className="ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pagination;