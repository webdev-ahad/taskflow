import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  SlidersHorizontal,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useTaskFlow } from '../context/TaskFlowContext';
import { formatDate, getInitials, isOverdue } from '../data/mockData';

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();
  const {
    currentUser,
    tasks,
    projects,
    searchQuery,
    setSearchQuery,
    notificationTasks,
    openEditTaskModal,
  } = useTaskFlow();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
        setShowSearchDropdown(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setShowNotifications(false);
      }
      if (filterRef.current && !filterRef.current.contains(target)) {
        setShowFilterMenu(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return tasks
      .filter((t) => t.title.toLowerCase().includes(q))
      .slice(0, 6);
  }, [searchQuery, tasks]);

  const getProjectName = (projectId: string) =>
    projects.find((p) => p.id === projectId)?.name || 'Project';

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setShowSearchDropdown(false);
      navigate('/tasks');
    } else if (e.key === 'Escape') {
      setShowSearchDropdown(false);
      searchRef.current?.blur();
    }
  };

  const applyQuickFilter = (params: string) => {
    setShowFilterMenu(false);
    navigate(`/tasks${params}`);
  };

  return (
    <header className="sticky top-0 z-30 h-[64px] flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 bg-[var(--color-bg)]/85 backdrop-blur-md border-b border-[var(--color-border)]">
      {/* Left */}
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] transition-colors duration-200 flex-shrink-0"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <div ref={searchBoxRef} className="relative flex-1 max-w-[340px]">
          <div className="flex items-center gap-2 h-10 px-4 rounded-full bg-[var(--color-input-bg)] border border-[var(--color-border)] transition-colors duration-200 focus-within:border-[var(--color-accent)]">
            <Search className="w-4 h-4 text-[var(--color-text-tertiary)] flex-shrink-0" />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onFocus={() => setShowSearchDropdown(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchDropdown(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search tasks..."
              className="w-full bg-transparent text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none"
            />
            {searchQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium text-[var(--color-text-tertiary)] bg-[var(--color-surface)]">
                ⌘K
              </kbd>
            )}
          </div>

          {showSearchDropdown && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 mt-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-lg overflow-hidden z-50 animate-scale-in">
              {searchResults.length > 0 ? (
                <div className="divide-y divide-[var(--color-border-subtle)]">
                  {searchResults.map((task) => (
                    <button
                      key={task.id}
                      onClick={() => {
                        setShowSearchDropdown(false);
                        openEditTaskModal(task);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-[var(--color-surface-hover)] transition-colors duration-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-medium text-[var(--color-text-primary)] truncate">
                          {task.title}
                        </p>
                        <p className="text-[11px] text-[var(--color-text-tertiary)] truncate">
                          {getProjectName(task.projectId)} · Due {formatDate(task.dueDate)}
                        </p>
                      </div>
                      <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] capitalize flex-shrink-0">
                        {task.status.replace('-', ' ')}
                      </span>
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setShowSearchDropdown(false);
                      navigate('/tasks');
                    }}
                    className="w-full px-4 py-2.5 text-[12px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] text-center transition-colors duration-200"
                  >
                    View all matching tasks →
                  </button>
                </div>
              ) : (
                <div className="px-4 py-5 text-center text-[12.5px] text-[var(--color-text-tertiary)]">
                  No tasks matching &ldquo;{searchQuery}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>

        {/* Secondary Filter pill */}
        <div ref={filterRef} className="relative hidden sm:block">
          <button
            onClick={() => setShowFilterMenu((v) => !v)}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[var(--color-input-bg)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[13px] font-medium text-[var(--color-text-primary)] transition-colors duration-200"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" />
            <span>Filter</span>
          </button>

          {showFilterMenu && (
            <div className="absolute left-0 mt-2 w-48 bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-xl shadow-lg p-2 space-y-0.5 z-50 animate-scale-in">
              <p className="px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
                Quick Filters
              </p>
              {[
                { label: 'All Tasks', param: '' },
                { label: 'High Priority', param: '?priority=high' },
                { label: 'To Do', param: '?status=todo' },
                { label: 'In Progress', param: '?status=in-progress' },
                { label: 'In Review', param: '?status=review' },
                { label: 'Completed', param: '?status=done' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => applyQuickFilter(item.param)}
                  className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] transition-colors duration-150"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 flex-shrink-0">

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] transition-colors duration-200"
          aria-label={`Switch to ${resolvedTheme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${resolvedTheme === 'light' ? 'dark' : 'light'} mode`}
        >
          {resolvedTheme === 'light' ? (
            <Moon className="w-[18px] h-[18px]" />
          ) : (
            <Sun className="w-[18px] h-[18px]" />
          )}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setShowNotifications((v) => !v)}
            className="p-2 rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] transition-colors duration-200 relative"
            aria-label="Notifications"
            title="Due & overdue tasks"
          >
            <Bell className="w-[18px] h-[18px]" />
            {notificationTasks.length > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[var(--color-danger)] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {notificationTasks.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-lg overflow-hidden z-50 animate-scale-in">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
                <span className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                  Due Tasks ({notificationTasks.length})
                </span>
                <span className="text-[11px] text-[var(--color-text-tertiary)]">
                  Next 3 days &amp; overdue
                </span>
              </div>

              {notificationTasks.length > 0 ? (
                <div className="max-h-72 overflow-y-auto divide-y divide-[var(--color-border-subtle)]">
                  {notificationTasks.map((task) => {
                    const overdue = isOverdue(task.dueDate);
                    return (
                      <button
                        key={task.id}
                        onClick={() => {
                          setShowNotifications(false);
                          openEditTaskModal(task);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[var(--color-surface-hover)] transition-colors duration-200"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[12.5px] font-medium text-[var(--color-text-primary)] line-clamp-1">
                            {task.title}
                          </p>
                          <span
                            className={`text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${
                              overdue
                                ? 'bg-[var(--color-danger-light)] text-[var(--color-danger)]'
                                : 'bg-[var(--color-warning-light)] text-[var(--color-warning)]'
                            }`}
                          >
                            {overdue ? 'Overdue' : 'Due Soon'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-[var(--color-text-tertiary)]">
                          <span>{getProjectName(task.projectId)}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(task.dueDate)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="px-4 py-6 text-center">
                  <CheckCircle2 className="w-6 h-6 text-[var(--color-success)] mx-auto mb-1.5" />
                  <p className="text-[12.5px] text-[var(--color-text-secondary)]">
                    All caught up! No tasks due soon.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User avatar */}
        <button
          onClick={() => navigate('/settings')}
          className="flex items-center gap-2 p-1 rounded-full hover:bg-[var(--color-surface-hover)] transition-colors duration-200"
          aria-label="Profile settings"
        >
          <div className="w-8 h-8 rounded-full bg-[#0B1220] dark:bg-white flex items-center justify-center text-white dark:text-[#0B1220] text-xs font-semibold">
            {getInitials(currentUser.name)}
          </div>
        </button>
      </div>
    </header>
  );
}
