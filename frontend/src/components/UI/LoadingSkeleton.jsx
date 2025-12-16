import React from 'react';

const LoadingSkeleton = ({ count = 1, className = '' }) => {
  return (
    <>
      {Array(count)
        .fill(0)
        .map((_, index) => (
          <div key={index} className={`animate-pulse ${className}`}>
            <div className="h-4 bg-gray-200 dark:bg-dark-600 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-dark-600 rounded mb-2 w-3/4"></div>
            <div className="h-4 bg-gray-200 dark:bg-dark-600 rounded mb-2 w-1/2"></div>
          </div>
        ))}
    </>
  );
};

export default LoadingSkeleton;
