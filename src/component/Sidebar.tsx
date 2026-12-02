import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  FolderKanban,
  CheckSquare,
  Calendar,
  Users,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useTaskFlow } from '../context/TaskFlowContext';
import { getInitials } from '../data/mockData';

interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/tasks', icon: CheckSquare, label: 'My Tasks' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/team', icon: Users, label: 'Team' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar({
  isCollapsed,
  isMobileOpen,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) {
  const location = useLocation();
  const { resolvedTheme, setTheme } = useTheme();
  const { currentUser } = useTaskFlow();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-xs lg:hidden animate-fade-in"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50 h-dvh flex flex-col
          bg-[var(--color-sidebar-bg)] border-r border-[var(--color-border)]
          transition-transform duration-200 ease-out
          ${isCollapsed ? 'w-[72px]' : 'w-[256px]'}
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        {/* Minimalist iPhone-style Logo */}
        <div
          className={`flex items-center h-[64px] px-4 border-b border-[var(--color-border)] ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <NavLink
            to="/"
            onClick={onCloseMobile}
            className={`flex items-center gap-2.5 ${isCollapsed ? 'justify-center' : ''}`}
          >
            <div className="w-8 h-8 rounded-[9px] bg-[#0B1220] dark:border dark:border-white/15 flex items-center justify-center flex-shrink-0">
              <span className="text-[12px] font-bold tracking-tight text-white leading-none">
                TF
              </span>
            </div>
            {!isCollapsed && (
              <span className="text-[16px] font-bold text-[#0B1220] dark:text-white tracking-tight">
                TaskFlow
              </span>
            )}
          </NavLink>

          {/* Close button for mobile */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-sidebar-hover)] transition-colors duration-200"
            aria-label="Close sidebar"
          >
            <X className="w-4.5 h-4.5" />
          </button>

          {/* Collapse button for desktop */}
          {!isCollapsed && (
            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex p-1.5 rounded-full text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-sidebar-hover)] transition-colors duration-200"
              aria-label="Collapse sidebar"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 overflow-y-auto no-scrollbar">
          <ul className="space-y-1">
            {navItems.map(({ to, icon: Icon, label }) => {
              const active = isActive(to);
              return (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onCloseMobile}
                    className={`
                      flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] font-medium
                      transition-colors duration-200
                      ${isCollapsed ? 'justify-center px-0' : ''}
                      ${
                        active
                          ? 'bg-[var(--color-sidebar-active)] text-[var(--color-sidebar-text-active)] font-semibold'
                          : 'text-[var(--color-sidebar-text)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-text-primary)]'
                      }
                    `}
                    title={isCollapsed ? label : undefined}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                      {!isCollapsed && <span>{label}</span>}
                    </span>
                    {!isCollapsed && active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-sidebar-text-active)] flex-shrink-0" />
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-[var(--color-border)] p-3 space-y-2">
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[var(--color-sidebar-text)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-text-primary)] transition-colors duration-200 ${
              isCollapsed ? 'justify-center px-0' : ''
            }`}
            title={resolvedTheme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-label="Toggle dark mode"
          >
            {resolvedTheme === 'light' ? (
              <Moon className="w-[18px] h-[18px] flex-shrink-0" />
            ) : (
              <Sun className="w-[18px] h-[18px] flex-shrink-0" />
            )}
            {!isCollapsed && (
              <span>{resolvedTheme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            )}
          </button>

          {isCollapsed ? (
            <button
              onClick={onToggleCollapse}
              className="w-full flex justify-center p-2 rounded-xl text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-sidebar-hover)] transition-colors duration-200"
              aria-label="Expand sidebar"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-3 px-2.5 py-2 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-[#0B1220] dark:bg-white flex items-center justify-center text-white dark:text-[#0B1220] text-xs font-semibold flex-shrink-0">
                {getInitials(currentUser.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-[var(--color-text-primary)] truncate">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-[var(--color-text-tertiary)] truncate">
                  {currentUser.role}
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
