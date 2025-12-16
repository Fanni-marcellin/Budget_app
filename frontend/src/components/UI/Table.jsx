// components/UI/Table.jsx - Version Thématisée avec Pagination
import React, { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';
import Button from './Button';

const Table = ({
  columns,
  data,
  actions = [],
  loading = false,
  emptyMessage = "Aucune donnée disponible",
}) => {
  const { getAccentClasses, accentColor } = useContext(ThemeContext);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="animate-pulse">
          <div className="h-12 bg-gray-200 dark:bg-gray-700"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 dark:bg-gray-600 border-t border-gray-200 dark:border-gray-700"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400 text-lg">{emptyMessage}</p>
      </div>
    );
  }


  return (
    <div>
      <div className="overflow-x-auto">
        <table className="rounded-2xl overflow-hidden min-w-full">
          <thead className="bg-gray-100 dark:bg-slate-800 ease-in-out duration-300">
            <tr className="border-b dark:border-gray-800 ease-in-out duration-300">
              {columns.map((column, index) => (
                <th
                  key={index}
                  scope="col"
                  className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400"
                >
                  {column.header}
                </th>
              ))}
              {actions.length > 0 && (
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-sm font-bold text-gray-600 dark:text-gray-400"
                >
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-950 divide-y divide-gray-200 dark:divide-gray-800">
            {data.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="table-row hover:bg-gray-50 dark:hover:bg-slate-950 transition-colors duration-150"
              >
                {columns.map((column, colIndex) => (
                  <td
                    key={colIndex}
                    className="px-6 py-4 font-medium text-base text-gray-700 
                    dark:text-slate-50 whitespace-nowrap ease-in-out duration-300"
                  >
                    {column.accessor ? row[column.accessor] : column.cell(row)}
                  </td>
                ))}
                {actions.length > 0 && (
                  <td className="px-6 py-4 whitespace-nowrap text-base font-medium">
                    <div className="flex space-x-2">
                      {actions.map((action, actionIndex) => {
                        // Vérifier la condition si elle existe
                        if (action.condition && !action.condition(row)) {
                          return null;
                        }

                        return (
                          <Button
                            key={actionIndex}
                            size="base"
                            variant={action.variant || 'secondary'}
                            onClick={() => action.onClick(row)}
                            className={action.className || ''}
                          >
                            {action.icon && <span className="mr-0">{action.icon}</span>}
                            {action.label}
                          </Button>
                        );
                      })}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;