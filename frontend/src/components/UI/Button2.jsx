// components/UI/Button.jsx - Version Thématisée
import React, { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';
import { Loader2 } from 'lucide-react';

const Button = ({ 
  children, 
  className = '', 
  variant = 'primary', 
  size = 'md',
  disabled = false,
  loading = false,
  type = 'button',
  leftIcon,
  rightIcon,
  ...props 
}) => {
  const { getAccentClasses, getAccentStyles } = useContext(ThemeContext);

  const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95';
  
  const sizeClasses = {
    xs: 'px-2 py-1 text-xs rounded',
    sm: 'px-3 py-1.5 text-sm rounded-md',
    md: 'px-4 py-2 text-sm rounded-lg',
    lg: 'px-6 py-3 text-base rounded-lg',
    xl: 'px-8 py-4 text-lg rounded-xl'
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return `text-white ${getAccentClasses('bg')} ${getAccentClasses('ring')} hover:shadow-lg btn-themed`;
      case 'secondary':
        return `text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 ring-gray-500`;
      case 'success':
        return 'bg-green-600 hover:bg-green-700 text-white ring-green-500 hover:shadow-lg';
      case 'danger':
        return 'bg-red-600 hover:bg-red-700 text-white ring-red-500 hover:shadow-lg';
      case 'warning':
        return 'bg-yellow-600 hover:bg-yellow-700 text-white ring-yellow-500 hover:shadow-lg';
      case 'ghost':
        return `${getAccentClasses('text')} hover:${getAccentClasses('light')} dark:hover:${getAccentClasses('lightDark')} ring-transparent`;
      case 'outline':
        return `${getAccentClasses('text')} ${getAccentClasses('border')} border hover:${getAccentClasses('light')} dark:hover:${getAccentClasses('lightDark')} ${getAccentClasses('ring')}`;
      default:
        return getVariantClasses('primary');
    }
  };

  const finalClassName = `${baseClasses} ${sizeClasses[size]} ${getVariantClasses()} ${className}`;

  if (loading) {
    return (
      <button 
        type={type}
        className={finalClassName}
        disabled={true}
        {...props}
      >
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        {typeof children === 'string' ? 'Chargement...' : children}
      </button>
    );
  }

  return (
    <button
      type={type}
      className={finalClassName}
      disabled={disabled}
      {...props}
    >
      {leftIcon && <span className="mr-2">{leftIcon}</span>}
      {children}
      {rightIcon && <span className="ml-2">{rightIcon}</span>}
    </button>
  );
};

export default Button;