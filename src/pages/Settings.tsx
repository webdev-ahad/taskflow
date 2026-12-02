import { useState, useEffect } from 'react';
import { User, Palette, Bell, Sliders, Check, RotateCcw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useTaskFlow } from '../context/TaskFlowContext';
import Select from '../component/Select';
import { getInitials } from '../data/mockData';
import type { Theme } from '../types';

type SettingsTab = 'profile' | 'appearance' | 'notifications' | 'preferences';

const SETTINGS_STORAGE_KEY = 'taskflow_settings_v1';

const tabs: { id: SettingsTab; label: string; icon: typeof User }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'preferences', label: 'Preferences', icon: Sliders },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const { theme, setTheme } = useTheme();
  const { currentUser, updateProfile, resetDemoData, showToast } = useTaskFlow();

  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [role, setRole] = useState(currentUser.role);
  const [bio, setBio] = useState(currentUser.bio || '');

  useEffect(() => {
    setName(currentUser.name);
    setEmail(currentUser.email);
    setRole(currentUser.role);
    setBio(currentUser.bio || '');
  }, [currentUser]);

  const [settingsState, setSettingsState] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      notifications: {
        email: true,
        push: true,
        taskAssigned: true,
        taskCompleted: false,
        projectUpdates: true,
        weeklyDigest: true,
      },
      preferences: {
        language: 'en',
        timezone: 'UTC+5',
        dateFormat: 'MM/DD/YYYY',
        startOfWeek: 'monday',
      },
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settingsState));
    } catch {
      // ignore
    }
  }, [settingsState]);

  const toggleNotification = (key: keyof typeof settingsState.notifications) => {
    setSettingsState((prev: typeof settingsState) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      role: role.trim(),
      bio: bio.trim(),
    });
  };

  const themeOptions: { value: Theme; label: string; desc: string }[] = [
    { value: 'light', label: 'Light', desc: 'Clean light interface (default)' },
    { value: 'dark', label: 'Dark', desc: 'Easy on the eyes' },
    { value: 'system', label: 'System', desc: 'Match your OS setting' },
  ];

  return (
    <div className="animate-fade-in-up">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-[28px] font-bold text-[var(--color-text-primary)] tracking-tight leading-tight">
          Settings
        </h1>
        <p className="text-[14px] text-[var(--color-text-secondary)] mt-1">
          Manage your profile, theme, and workspace data (saved locally).
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Tab navigation */}
        <nav className="md:w-[210px] flex-shrink-0">
          <ul className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar">
            {tabs.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  onClick={() => setActiveTab(id)}
                  className={`
                    flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-xl text-[13px] font-medium whitespace-nowrap
                    transition-colors duration-200
                    ${
                      activeTab === id
                        ? 'bg-[var(--color-sidebar-active)] text-[var(--color-text-primary)] font-semibold'
                        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Tab content */}
        <div className="flex-1 max-w-2xl">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 sm:p-7">
            {/* Profile */}
            {activeTab === 'profile' && (
              <form onSubmit={handleProfileSave} className="animate-fade-in">
                <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-5">
                  Profile Information
                </h2>

                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-[var(--color-avatar-1)] flex items-center justify-center text-xl font-semibold text-white">
                    {getInitials(name || currentUser.name)}
                  </div>
                  <div>
                    <p className="text-[13.5px] font-semibold text-[var(--color-text-primary)]">
                      {name || currentUser.name}
                    </p>
                    <p className="text-[12px] text-[var(--color-text-tertiary)]">
                      Initials avatar · {role || currentUser.role}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
                        Full name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[13px] text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/10 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
                        Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[13px] text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/10 transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Role
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3 py-2 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[13px] text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/10 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Bio
                    </label>
                    <textarea
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell us about yourself..."
                      className="w-full px-3 py-2 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none resize-none focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/10 transition-colors"
                    />
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Appearance */}
            {activeTab === 'appearance' && (
              <div className="animate-fade-in">
                <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-1">
                  Appearance
                </h2>
                <p className="text-[12.5px] text-[var(--color-text-secondary)] mb-5">
                  Customize how TaskFlow looks on your device. Saved automatically.
                </p>

                <div className="space-y-3">
                  {themeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setTheme(opt.value);
                        showToast(`Theme set to ${opt.label}`, 'info');
                      }}
                      className={`
                        w-full flex items-center justify-between p-4 rounded-xl border transition-colors duration-150
                        ${
                          theme === opt.value
                            ? 'border-[var(--color-accent)] bg-[var(--color-accent-light)]'
                            : 'border-[var(--color-border)] hover:border-[var(--color-accent)]/30 hover:bg-[var(--color-surface-hover)]'
                        }
                      `}
                    >
                      <div className="text-left">
                        <p className="text-[13px] font-medium text-[var(--color-text-primary)]">
                          {opt.label}
                        </p>
                        <p className="text-[11.5px] text-[var(--color-text-secondary)]">
                          {opt.desc}
                        </p>
                      </div>
                      {theme === opt.value && (
                        <div className="w-5 h-5 rounded-full bg-[var(--color-accent)] flex items-center justify-center">
                          <Check className="w-3 h-3 text-[var(--color-text-inverse)]" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Notifications */}
            {activeTab === 'notifications' && (
              <div className="animate-fade-in">
                <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-1">
                  Notifications
                </h2>
                <p className="text-[12.5px] text-[var(--color-text-secondary)] mb-5">
                  Choose what notifications you receive.
                </p>

                <div className="space-y-1">
                  {([
                    { key: 'email' as const, label: 'Email notifications', desc: 'Receive notifications via email' },
                    { key: 'push' as const, label: 'Push notifications', desc: 'Receive browser push notifications' },
                    { key: 'taskAssigned' as const, label: 'Task assigned', desc: 'When a task is assigned to you' },
                    { key: 'taskCompleted' as const, label: 'Task completed', desc: 'When a task you are watching is completed' },
                    { key: 'projectUpdates' as const, label: 'Project updates', desc: 'Updates on projects you are part of' },
                    { key: 'weeklyDigest' as const, label: 'Weekly digest', desc: 'Weekly summary of your activity' },
                  ]).map(({ key, label, desc }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between py-3.5 border-b border-[var(--color-border-subtle)] last:border-0"
                    >
                      <div>
                        <p className="text-[13px] font-medium text-[var(--color-text-primary)]">
                          {label}
                        </p>
                        <p className="text-[11.5px] text-[var(--color-text-tertiary)]">
                          {desc}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleNotification(key)}
                        className={`
                          relative w-9 h-5 rounded-full transition-colors duration-200 flex-shrink-0
                          ${settingsState.notifications[key] ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border)]'}
                        `}
                        role="switch"
                        aria-checked={settingsState.notifications[key]}
                        aria-label={label}
                      >
                        <span
                          className={`
                            absolute top-0.5 left-0 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200
                            ${settingsState.notifications[key] ? 'translate-x-[18px]' : 'translate-x-0.5'}
                          `}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Preferences */}
            {activeTab === 'preferences' && (
              <div className="animate-fade-in">
                <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-1">
                  Preferences &amp; Data
                </h2>
                <p className="text-[12.5px] text-[var(--color-text-secondary)] mb-5">
                  Configure your regional preferences or reset demo data.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Language
                    </label>
                    <Select
                      fullWidth
                      value={settingsState.preferences.language}
                      onChange={(val) =>
                        setSettingsState((prev: typeof settingsState) => ({
                          ...prev,
                          preferences: { ...prev.preferences, language: val },
                        }))
                      }
                      ariaLabel="Language"
                      options={[
                        { value: 'en', label: 'English' },
                        { value: 'es', label: 'Español' },
                        { value: 'fr', label: 'Français' },
                        { value: 'de', label: 'Deutsch' },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Timezone
                    </label>
                    <Select
                      fullWidth
                      value={settingsState.preferences.timezone}
                      onChange={(val) =>
                        setSettingsState((prev: typeof settingsState) => ({
                          ...prev,
                          preferences: { ...prev.preferences, timezone: val },
                        }))
                      }
                      ariaLabel="Timezone"
                      options={[
                        { value: 'UTC-8', label: 'Pacific Time (UTC-8)' },
                        { value: 'UTC-5', label: 'Eastern Time (UTC-5)' },
                        { value: 'UTC+0', label: 'GMT (UTC+0)' },
                        { value: 'UTC+1', label: 'Central European (UTC+1)' },
                        { value: 'UTC+5', label: 'Pakistan (UTC+5)' },
                        { value: 'UTC+8', label: 'Singapore (UTC+8)' },
                      ]}
                    />
                  </div>

                  <div className="pt-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-medium text-[var(--color-text-primary)]">
                        Reset Demo Data
                      </p>
                      <p className="text-[11.5px] text-[var(--color-text-tertiary)]">
                        Restore the original 4 projects, 12 tasks, and 6 team members.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetDemoData}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] text-[12.5px] font-medium text-[var(--color-text-primary)] rounded-lg transition-colors self-start sm:self-auto"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Restore Demo Data
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
