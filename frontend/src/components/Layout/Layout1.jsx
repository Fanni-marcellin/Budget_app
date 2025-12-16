// components/Layout/Layout.jsx - Version Sans Scroll Horizontal
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Sidebar fixe */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Contenu principal - CORRECTION ICI */}
      <div
        className="flex-1 flex flex-col overflow-hidden"
        style={{
          marginLeft: isSidebarCollapsed ? '80px' : '264px',
          width: isSidebarCollapsed ? 'calc(100vw - 80px)' : 'calc(100vw - 264px)'
        }}
      >
        {/* Navbar fixe */}
        <div className="flex-shrink-0">
          <Navbar isCollapsed={isSidebarCollapsed} />
        </div>

        {/* Zone de contenu avec scroll vertical uniquement */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-6">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <div className="flex-shrink-0">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default Layout;