import React from 'react';

const Card = ({ title, children, className = '' }) => {
  return (
    <div className={`bg-slate-100 dark:bg-slate-900 rounded-lg shadowss p-4 ${className}`}>
      {title && <h3 className="text-lg font-medium mb-4 dark:text-white">{title}</h3>}
      {children}
    </div>
  );
};

export default Card;