import type { User, TeamMember, Project, Task, Activity } from '../types';

// ─── Date Helpers for Realistic Demo Data ────────────────────────────

function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function offsetTimestamp(hoursAgo: number): string {
  const d = new Date(Date.now() - hoursAgo * 3600 * 1000);
  return d.toISOString();
}

// ─── Current User ────────────────────────────────────────────────────

export const defaultCurrentUser: User = {
  id: 'u1',
  name: 'Ahad Khan',
  email: 'ahad@taskflow.io',
  role: 'Product Manager',
  bio: 'Product Manager focused on shipping clean, fast team workflows.',
};

// ─── Team Members (6 members, initials only) ─────────────────────────

export const defaultTeamMembers: TeamMember[] = [
  {
    id: 'u1',
    name: 'Ahad Khan',
    email: 'ahad@taskflow.io',
    role: 'Product Manager',
    department: 'Product',
    projects: ['p1', 'p2', 'p3', 'p4'],
    isOnline: true,
    joinedAt: '2025-01-15',
  },
  {
    id: 'u2',
    name: 'Sara Chen',
    email: 'sara.chen@taskflow.io',
    role: 'Frontend Developer',
    department: 'Engineering',
    projects: ['p1', 'p2'],
    isOnline: true,
    joinedAt: '2025-02-20',
  },
  {
    id: 'u3',
    name: 'Marcus Rivera',
    email: 'marcus.r@taskflow.io',
    role: 'Backend Developer',
    department: 'Engineering',
    projects: ['p1', 'p2'],
    isOnline: false,
    joinedAt: '2025-03-10',
  },
  {
    id: 'u4',
    name: 'Priya Sharma',
    email: 'priya.s@taskflow.io',
    role: 'UI/UX Designer',
    department: 'Design',
    projects: ['p1', 'p3', 'p4'],
    isOnline: true,
    joinedAt: '2025-04-05',
  },
  {
    id: 'u5',
    name: 'James Wilson',
    email: 'james.w@taskflow.io',
    role: 'Growth Marketer',
    department: 'Marketing',
    projects: ['p3', 'p4'],
    isOnline: false,
    joinedAt: '2025-05-18',
  },
  {
    id: 'u6',
    name: 'Lena Müller',
    email: 'lena.m@taskflow.io',
    role: 'QA & Research Lead',
    department: 'Quality',
    projects: ['p2', 'p4'],
    isOnline: true,
    joinedAt: '2025-06-01',
  },
];

// ─── Demo Projects (4 projects) ──────────────────────────────────────

export const defaultProjects: Project[] = [
  {
    id: 'p1',
    name: 'Website Redesign',
    description: 'Modernize the marketing site, landing pages, and interactive product tour with refreshed brand visuals.',
    status: 'active',
    priority: 'high',
    dueDate: offsetDate(14),
    createdAt: offsetDate(-20),
    teamMembers: ['u1', 'u2', 'u3', 'u4'],
    tags: ['web', 'design'],
  },
  {
    id: 'p2',
    name: 'Mobile App Launch',
    description: 'Prepare iOS and Android builds, push notifications, and App Store assets for public v1.0 release.',
    status: 'active',
    priority: 'high',
    dueDate: offsetDate(21),
    createdAt: offsetDate(-18),
    teamMembers: ['u1', 'u2', 'u3', 'u6'],
    tags: ['mobile', 'launch'],
  },
  {
    id: 'p3',
    name: 'Marketing Campaign',
    description: 'Q4 product launch campaign across social, email sequences, and partner webinars.',
    status: 'active',
    priority: 'medium',
    dueDate: offsetDate(10),
    createdAt: offsetDate(-15),
    teamMembers: ['u1', 'u4', 'u5'],
    tags: ['marketing', 'growth'],
  },
  {
    id: 'p4',
    name: 'Product Research',
    description: 'Customer discovery interviews, usability testing, and Q1 roadmap synthesis.',
    status: 'active',
    priority: 'medium',
    dueDate: offsetDate(28),
    createdAt: offsetDate(-10),
    teamMembers: ['u1', 'u4', 'u5', 'u6'],
    tags: ['research', 'ux'],
  },
];

// ─── Demo Tasks (12 tasks across 4 projects) ─────────────────────────

export const defaultTasks: Task[] = [
  // Website Redesign (3 tasks)
  {
    id: 't1',
    title: 'Design hero section & pricing grid',
    description: 'Create responsive Figma frames and component specs for the new landing page hero and pricing tiers.',
    status: 'done',
    priority: 'high',
    projectId: 'p1',
    assigneeId: 'u4',
    dueDate: offsetDate(-2),
    createdAt: offsetDate(-12),
    tags: ['design', 'ui'],
  },
  {
    id: 't2',
    title: 'Build responsive navbar & footer',
    description: 'Implement accessible mobile drawer navigation and multi-column footer with dark mode support.',
    status: 'in-progress',
    priority: 'high',
    projectId: 'p1',
    assigneeId: 'u2',
    dueDate: offsetDate(1),
    createdAt: offsetDate(-8),
    tags: ['frontend', 'components'],
  },
  {
    id: 't3',
    title: 'Optimize Core Web Vitals & images',
    description: 'Convert hero illustrations to WebP, lazy-load below-the-fold sections, and verify LCP under 1.8s.',
    status: 'todo',
    priority: 'medium',
    projectId: 'p1',
    assigneeId: 'u3',
    dueDate: offsetDate(6),
    createdAt: offsetDate(-5),
    tags: ['performance'],
  },

  // Mobile App Launch (3 tasks)
  {
    id: 't4',
    title: 'Configure push notification service',
    description: 'Wire up notification delivery triggers for task assignments and upcoming due date reminders.',
    status: 'review',
    priority: 'high',
    projectId: 'p2',
    assigneeId: 'u3',
    dueDate: offsetDate(2),
    createdAt: offsetDate(-10),
    tags: ['mobile', 'notifications'],
  },
  {
    id: 't5',
    title: 'Run end-to-end QA regression suite',
    description: 'Verify onboarding, offline persistence, and gesture interactions on iOS and Android devices.',
    status: 'in-progress',
    priority: 'high',
    projectId: 'p2',
    assigneeId: 'u6',
    dueDate: offsetDate(3),
    createdAt: offsetDate(-7),
    tags: ['qa', 'testing'],
  },
  {
    id: 't6',
    title: 'Prepare App Store screenshots & copy',
    description: 'Export localized device mockups and finalize release notes for App Store Connect and Play Console.',
    status: 'todo',
    priority: 'low',
    projectId: 'p2',
    assigneeId: 'u2',
    dueDate: offsetDate(9),
    createdAt: offsetDate(-4),
    tags: ['launch', 'assets'],
  },

  // Marketing Campaign (3 tasks)
  {
    id: 't7',
    title: 'Draft launch announcement email series',
    description: 'Write 3-part onboarding and feature highlight emails for early-access waitlist subscribers.',
    status: 'done',
    priority: 'medium',
    projectId: 'p3',
    assigneeId: 'u5',
    dueDate: offsetDate(-1),
    createdAt: offsetDate(-11),
    tags: ['email', 'copy'],
  },
  {
    id: 't8',
    title: 'Create social media promo cards',
    description: 'Design square and landscape social graphics highlighting Kanban, Calendar, and Team views.',
    status: 'review',
    priority: 'medium',
    projectId: 'p3',
    assigneeId: 'u4',
    dueDate: offsetDate(2),
    createdAt: offsetDate(-6),
    tags: ['social', 'design'],
  },
  {
    id: 't9',
    title: 'Schedule partner webinar & landing page',
    description: 'Coordinate speaker calendar, registration form, and automated calendar invites.',
    status: 'todo',
    priority: 'low',
    projectId: 'p3',
    assigneeId: 'u1',
    dueDate: offsetDate(8),
    createdAt: offsetDate(-3),
    tags: ['webinar', 'events'],
  },

  // Product Research (3 tasks)
  {
    id: 't10',
    title: 'Conduct 8 user discovery interviews',
    description: 'Interview team leads on weekly planning habits and pain points with existing task trackers.',
    status: 'done',
    priority: 'high',
    projectId: 'p4',
    assigneeId: 'u1',
    dueDate: offsetDate(-3),
    createdAt: offsetDate(-14),
    tags: ['interviews', 'research'],
  },
  {
    id: 't11',
    title: 'Synthesize usability test findings',
    description: 'Tag session recordings and summarize top 5 friction points in task creation and filtering.',
    status: 'in-progress',
    priority: 'medium',
    projectId: 'p4',
    assigneeId: 'u6',
    dueDate: offsetDate(1),
    createdAt: offsetDate(-5),
    tags: ['usability', 'insights'],
  },
  {
    id: 't12',
    title: 'Build Q1 feature prioritization matrix',
    description: 'Score candidate features by customer impact and engineering effort for roadmap review.',
    status: 'todo',
    priority: 'low',
    projectId: 'p4',
    assigneeId: 'u5',
    dueDate: offsetDate(12),
    createdAt: offsetDate(-2),
    tags: ['roadmap', 'strategy'],
  },
];

// ─── Demo Activities ─────────────────────────────────────────────────

export const defaultActivities: Activity[] = [
  {
    id: 'a1',
    userId: 'u4',
    userName: 'Priya Sharma',
    action: 'completed task',
    target: 'Design hero section & pricing grid',
    project: 'Website Redesign',
    timestamp: offsetTimestamp(2),
  },
  {
    id: 'a2',
    userId: 'u3',
    userName: 'Marcus Rivera',
    action: 'moved to Review',
    target: 'Configure push notification service',
    project: 'Mobile App Launch',
    timestamp: offsetTimestamp(5),
  },
  {
    id: 'a3',
    userId: 'u5',
    userName: 'James Wilson',
    action: 'completed task',
    target: 'Draft launch announcement email series',
    project: 'Marketing Campaign',
    timestamp: offsetTimestamp(12),
  },
  {
    id: 'a4',
    userId: 'u1',
    userName: 'Ahad Khan',
    action: 'completed task',
    target: 'Conduct 8 user discovery interviews',
    project: 'Product Research',
    timestamp: offsetTimestamp(24),
  },
];

// ─── Formatting & Utility Helpers ────────────────────────────────────

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function getAvatarColor(id: string): string {
  const colors = [
    'bg-[var(--color-avatar-1)]',
    'bg-[var(--color-avatar-2)]',
    'bg-[var(--color-avatar-3)]',
    'bg-[var(--color-avatar-4)]',
    'bg-[var(--color-avatar-5)]',
    'bg-[var(--color-avatar-6)]',
  ];
  const idx = parseInt(id.replace(/\D/g, ''), 10) || 0;
  return colors[Math.abs(idx - 1) % colors.length];
}

export function formatRelativeTime(timestamp: string): string {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return 'No date';
  // Parse YYYY-MM-DD in local time to avoid off-by-one timezone shifts
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const d = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function parseLocalDate(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  return new Date(dateStr);
}

export function isDueWithinDays(dateStr: string, days: number): boolean {
  if (!dateStr) return false;
  const due = parseLocalDate(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const limit = new Date(today);
  limit.setDate(today.getDate() + days);
  limit.setHours(23, 59, 59, 999);
  return due >= today && due <= limit;
}

export function isOverdue(dateStr: string): boolean {
  if (!dateStr) return false;
  const due = parseLocalDate(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}
