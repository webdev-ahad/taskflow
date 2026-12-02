import type React from 'react';

// ─── Enums & Literal Types ───────────────────────────────────────────

export type ProjectStatus = 'active' | 'on-hold' | 'completed' | 'archived';
export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';
export type Priority = 'low' | 'medium' | 'high';
export type Theme = 'light' | 'dark' | 'system';

// ─── Core Entities ───────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  bio?: string;
}

export interface TeamMember extends User {
  department: string;
  projects: string[];
  isOnline: boolean;
  joinedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: Priority;
  dueDate: string;
  createdAt: string;
  teamMembers: string[]; // user IDs
  tags: string[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  projectId: string;
  assigneeId: string;
  dueDate: string;
  createdAt: string;
  tags: string[];
}

export interface Activity {
  id: string;
  userId: string;
  userName: string;
  action: string;
  target: string;
  project: string;
  timestamp: string;
}

// ─── Component Props ─────────────────────────────────────────────────

export interface StatCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  sublabel?: string;
  onClick?: () => void;
  className?: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export interface ProjectCardProps {
  project: Project;
  teamMembers: TeamMember[];
  tasks: Task[];
}

export interface TaskCardProps {
  task: Task;
  project?: Project;
  assignee?: TeamMember;
  onEdit?: (task: Task) => void;
  onToggleComplete?: (taskId: string) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent, taskId: string) => void;
}
