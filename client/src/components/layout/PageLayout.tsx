import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export const PageLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <TopBar collapsed={collapsed} />
      
      <main 
        className={`pt-16 transition-all duration-300 ${
          collapsed ? 'ml-[72px]' : 'ml-[280px]'
        }`}
      >
        <div className="p-gutter min-h-[calc(100vh-64px)]">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
