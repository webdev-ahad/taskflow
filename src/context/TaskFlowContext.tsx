import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import type {
  Project,
  Task,
  TeamMember,
  Activity,
  User,
  TaskStatus,
  Priority,
  ProjectStatus,
} from '../types';
import {
  defaultCurrentUser,
  defaultTeamMembers,
  defaultProjects,
  defaultTasks,
  defaultActivities,
  isDueWithinDays,
  isOverdue,
} from '../data/mockData';

const STORAGE_KEYS = {
  PROJECTS: 'taskflow_projects_v1',
  TASKS: 'taskflow_tasks_v1',
  TEAM: 'taskflow_team_v1',
  ACTIVITIES: 'taskflow_activities_v1',
  USER: 'taskflow_user_v1',
} as const;

export interface ToastItem {
  id: string;
  message: string;
  variant: 'success' | 'info' | 'danger';
}

export interface TaskModalDefaults {
  projectId?: string;
  assigneeId?: string;
  status?: TaskStatus;
  dueDate?: string;
}

interface NewTaskInput {
  title: string;
  description: string;
  projectId: string;
  assigneeId: string;
  priority: Priority;
  dueDate: string;
  status: TaskStatus;
  tags?: string[];
}

interface NewProjectInput {
  name: string;
  description: string;
  dueDate: string;
  teamMembers: string[];
  priority?: Priority;
  status?: ProjectStatus;
}

interface NewMemberInput {
  name: string;
  email: string;
  role: string;
  department?: string;
}

interface TaskFlowContextValue {
  projects: Project[];
  tasks: Task[];
  teamMembers: TeamMember[];
  activities: Activity[];
  currentUser: User;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  dueSoonTasks: Task[];
  notificationTasks: Task[];
  getProjectStats: (projectId: string) => {
    total: number;
    completed: number;
    progress: number;
  };
  addTask: (input: NewTaskInput) => Task;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  moveTaskStatus: (id: string, status: TaskStatus) => void;
  addProject: (input: NewProjectInput) => Project;
  deleteProject: (id: string) => void;
  addTeamMember: (input: NewMemberInput) => TeamMember;
  assignTaskToMember: (taskId: string, memberId: string) => void;
  updateProfile: (updates: Partial<User>) => void;
  resetDemoData: () => void;

  // Modals & Toasts
  toasts: ToastItem[];
  showToast: (message: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
  taskModalState: {
    isOpen: boolean;
    editingTask: Task | null;
    defaults?: TaskModalDefaults;
  };
  openAddTaskModal: (defaults?: TaskModalDefaults) => void;
  openEditTaskModal: (task: Task) => void;
  closeTaskModal: () => void;
  isProjectModalOpen: boolean;
  openAddProjectModal: () => void;
  closeProjectModal: () => void;
  deleteConfirmTask: Task | null;
  requestDeleteTask: (task: Task) => void;
  cancelDeleteTask: () => void;
  confirmDeleteTask: () => void;
}

const TaskFlowContext = createContext<TaskFlowContextValue | undefined>(undefined);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  review: 'Review',
  done: 'Done',
};

export function TaskFlowProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(() => {
    const loaded = loadFromStorage(STORAGE_KEYS.PROJECTS, defaultProjects);
    return loaded.filter((p) => !/asdsad/i.test(p.name) && !/asdsad/i.test(p.description));
  });
  const [tasks, setTasks] = useState<Task[]>(() => {
    const loaded = loadFromStorage(STORAGE_KEYS.TASKS, defaultTasks);
    return loaded.filter((t) => !/asdsad/i.test(t.title) && !/asdsad/i.test(t.description));
  });
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() =>
    loadFromStorage(STORAGE_KEYS.TEAM, defaultTeamMembers)
  );
  const [activities, setActivities] = useState<Activity[]>(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVITIES, defaultActivities)
  );
  const [currentUser, setCurrentUser] = useState<User>(() =>
    loadFromStorage(STORAGE_KEYS.USER, defaultCurrentUser)
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [taskModalState, setTaskModalState] = useState<{
    isOpen: boolean;
    editingTask: Task | null;
    defaults?: TaskModalDefaults;
  }>({
    isOpen: false,
    editingTask: null,
  });

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [deleteConfirmTask, setDeleteConfirmTask] = useState<Task | null>(null);

  // Sync to localStorage
  useEffect(() => saveToStorage(STORAGE_KEYS.PROJECTS, projects), [projects]);
  useEffect(() => saveToStorage(STORAGE_KEYS.TASKS, tasks), [tasks]);
  useEffect(() => saveToStorage(STORAGE_KEYS.TEAM, teamMembers), [teamMembers]);
  useEffect(() => saveToStorage(STORAGE_KEYS.ACTIVITIES, activities), [activities]);
  useEffect(() => saveToStorage(STORAGE_KEYS.USER, currentUser), [currentUser]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastItem['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3000);
    },
    [dismissToast]
  );

  const pushActivity = useCallback(
    (action: string, target: string, projectName: string) => {
      const entry: Activity = {
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        userId: currentUser.id,
        userName: currentUser.name,
        action,
        target,
        project: projectName,
        timestamp: new Date().toISOString(),
      };
      setActivities((prev) => [entry, ...prev].slice(0, 30));
    },
    [currentUser]
  );

  const getProjectName = useCallback(
    (projectId: string) =>
      projects.find((p) => p.id === projectId)?.name || 'General',
    [projects]
  );

  const getProjectStats = useCallback(
    (projectId: string) => {
      const projectTasks = tasks.filter((t) => t.projectId === projectId);
      const total = projectTasks.length;
      const completed = projectTasks.filter((t) => t.status === 'done').length;
      const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
      return { total, completed, progress };
    },
    [tasks]
  );

  const dueSoonTasks = useMemo(
    () =>
      tasks.filter(
        (t) => t.status !== 'done' && isDueWithinDays(t.dueDate, 3)
      ),
    [tasks]
  );

  const notificationTasks = useMemo(
    () =>
      tasks
        .filter(
          (t) =>
            t.status !== 'done' &&
            (isDueWithinDays(t.dueDate, 3) || isOverdue(t.dueDate))
        )
        .sort(
          (a, b) =>
            new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        ),
    [tasks]
  );

  const addTask = useCallback(
    (input: NewTaskInput): Task => {
      const newTask: Task = {
        id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: input.title.trim(),
        description: input.description.trim(),
        status: input.status,
        priority: input.priority,
        projectId: input.projectId,
        assigneeId: input.assigneeId,
        dueDate: input.dueDate,
        createdAt: new Date().toISOString().slice(0, 10),
        tags: input.tags || [],
      };
      setTasks((prev) => [newTask, ...prev]);
      pushActivity('created task', newTask.title, getProjectName(newTask.projectId));
      showToast('Task added', 'success');
      return newTask;
    },
    [getProjectName, pushActivity, showToast]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
      let updatedTitle = '';
      let projectId = '';
      let becameDone = false;

      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          if (updates.status === 'done' && t.status !== 'done') {
            becameDone = true;
          }
          const next = { ...t, ...updates };
          updatedTitle = next.title;
          projectId = next.projectId;
          return next;
        })
      );

      if (updatedTitle) {
        pushActivity(
          becameDone ? 'completed task' : 'updated task',
          updatedTitle,
          getProjectName(projectId)
        );
      }
      showToast(becameDone ? 'Task completed' : 'Task updated', 'success');
    },
    [getProjectName, pushActivity, showToast]
  );

  const deleteTask = useCallback(
    (id: string) => {
      const target = tasks.find((t) => t.id === id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      if (target) {
        pushActivity('deleted task', target.title, getProjectName(target.projectId));
      }
      showToast('Task deleted', 'danger');
    },
    [getProjectName, pushActivity, showToast, tasks]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;
      const nextStatus: TaskStatus = target.status === 'done' ? 'todo' : 'done';
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
      );
      pushActivity(
        nextStatus === 'done' ? 'completed task' : 'reopened task',
        target.title,
        getProjectName(target.projectId)
      );
      showToast(
        nextStatus === 'done' ? 'Task completed' : 'Task moved to To Do',
        nextStatus === 'done' ? 'success' : 'info'
      );
    },
    [getProjectName, pushActivity, showToast, tasks]
  );

  const moveTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      const target = tasks.find((t) => t.id === id);
      if (!target || target.status === status) return;
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
      pushActivity(
        status === 'done' ? 'completed task' : `moved to ${STATUS_LABELS[status]}`,
        target.title,
        getProjectName(target.projectId)
      );
      showToast(
        status === 'done' ? 'Task completed' : `Moved to ${STATUS_LABELS[status]}`,
        'success'
      );
    },
    [getProjectName, pushActivity, showToast, tasks]
  );

  const addProject = useCallback(
    (input: NewProjectInput): Project => {
      const newProject: Project = {
        id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: input.name.trim(),
        description: input.description.trim(),
        status: input.status || 'active',
        priority: input.priority || 'medium',
        dueDate: input.dueDate,
        createdAt: new Date().toISOString().slice(0, 10),
        teamMembers: input.teamMembers,
        tags: [],
      };
      setProjects((prev) => [newProject, ...prev]);
      setTeamMembers((prev) =>
        prev.map((m) =>
          input.teamMembers.includes(m.id)
            ? { ...m, projects: [...m.projects, newProject.id] }
            : m
        )
      );
      pushActivity('created project', newProject.name, newProject.name);
      showToast('Project created', 'success');
      return newProject;
    },
    [pushActivity, showToast]
  );

  const deleteProject = useCallback(
    (id: string) => {
      const target = projects.find((p) => p.id === id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setTasks((prev) => prev.filter((t) => t.projectId !== id));
      if (target) {
        pushActivity('deleted project', target.name, target.name);
      }
      showToast('Project deleted', 'danger');
    },
    [projects, pushActivity, showToast]
  );

  const addTeamMember = useCallback(
    (input: NewMemberInput): TeamMember => {
      const newMember: TeamMember = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: input.name.trim(),
        email: input.email.trim(),
        role: input.role.trim(),
        department: input.department || 'Product',
        projects: [],
        isOnline: true,
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      setTeamMembers((prev) => [...prev, newMember]);
      pushActivity('invited team member', newMember.name, 'Team');
      showToast('Team member added', 'success');
      return newMember;
    },
    [pushActivity, showToast]
  );

  const assignTaskToMember = useCallback(
    (taskId: string, memberId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      const member = teamMembers.find((m) => m.id === memberId);
      if (!target || !member) return;
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, assigneeId: memberId } : t))
      );
      pushActivity(
        `assigned to ${member.name}`,
        target.title,
        getProjectName(target.projectId)
      );
      showToast(`Assigned to ${member.name}`, 'success');
    },
    [getProjectName, pushActivity, showToast, tasks, teamMembers]
  );

  const updateProfile = useCallback(
    (updates: Partial<User>) => {
      setCurrentUser((prev) => ({ ...prev, ...updates }));
      setTeamMembers((prev) =>
        prev.map((m) => (m.id === currentUser.id ? { ...m, ...updates } : m))
      );
      showToast('Profile updated', 'success');
    },
    [currentUser.id, showToast]
  );

  const resetDemoData = useCallback(() => {
    setProjects(defaultProjects);
    setTasks(defaultTasks);
    setTeamMembers(defaultTeamMembers);
    setActivities(defaultActivities);
    setCurrentUser(defaultCurrentUser);
    showToast('Demo data restored', 'info');
  }, [showToast]);

  const openAddTaskModal = useCallback((defaults?: TaskModalDefaults) => {
    setTaskModalState({ isOpen: true, editingTask: null, defaults });
  }, []);

  const openEditTaskModal = useCallback((task: Task) => {
    setTaskModalState({ isOpen: true, editingTask: task });
  }, []);

  const closeTaskModal = useCallback(() => {
    setTaskModalState({ isOpen: false, editingTask: null });
  }, []);

  const openAddProjectModal = useCallback(() => setIsProjectModalOpen(true), []);
  const closeProjectModal = useCallback(() => setIsProjectModalOpen(false), []);

  const requestDeleteTask = useCallback((task: Task) => {
    setDeleteConfirmTask(task);
  }, []);

  const cancelDeleteTask = useCallback(() => {
    setDeleteConfirmTask(null);
  }, []);

  const confirmDeleteTask = useCallback(() => {
    if (deleteConfirmTask) {
      deleteTask(deleteConfirmTask.id);
      setDeleteConfirmTask(null);
      setTaskModalState((prev) =>
        prev.editingTask?.id === deleteConfirmTask.id
          ? { isOpen: false, editingTask: null }
          : prev
      );
    }
  }, [deleteConfirmTask, deleteTask]);

  return (
    <TaskFlowContext.Provider
      value={{
        projects,
        tasks,
        teamMembers,
        activities,
        currentUser,
        searchQuery,
        setSearchQuery,
        dueSoonTasks,
        notificationTasks,
        getProjectStats,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        moveTaskStatus,
        addProject,
        deleteProject,
        addTeamMember,
        assignTaskToMember,
        updateProfile,
        resetDemoData,
        toasts,
        showToast,
        dismissToast,
        taskModalState,
        openAddTaskModal,
        openEditTaskModal,
        closeTaskModal,
        isProjectModalOpen,
        openAddProjectModal,
        closeProjectModal,
        deleteConfirmTask,
        requestDeleteTask,
        cancelDeleteTask,
        confirmDeleteTask,
      }}
    >
      {children}
    </TaskFlowContext.Provider>
  );
}

export function useTaskFlow(): TaskFlowContextValue {
  const ctx = useContext(TaskFlowContext);
  if (!ctx) {
    throw new Error('useTaskFlow must be used within a TaskFlowProvider');
  }
  return ctx;
}
