import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../component/Sidebar';
import Navbar from '../component/Navbar';

export default function DashboardLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[var(--color-bg)]">
      <Sidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main content area */}
      <div
        className={`transition-[margin] duration-200 ease-out ${
          isCollapsed ? 'lg:ml-[72px]' : 'lg:ml-[256px]'
        }`}
      >
        <Navbar onMenuClick={() => setIsMobileOpen(true)} />

        <main className="p-5 sm:p-7 lg:p-9 pb-14">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
