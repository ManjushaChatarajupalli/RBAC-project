// ============================================================
// components/layout/AppLayout.jsx — Main Layout Wrapper
// ============================================================
// Combines Navbar + Sidebar + main content area.
// All authenticated pages are wrapped in this layout.
// ============================================================

import React, { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const AppLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <Navbar onToggleSidebar={() => setSidebarOpen(prev => !prev)} />
      <main className="main-content">
        <div className="page-content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AppLayout;