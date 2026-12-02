import { Link, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  Plus,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import StatCard from '../component/StatCard';
import ProjectCard from '../component/ProjectCard';
import { useTaskFlow } from '../context/TaskFlowContext';
import { formatRelativeTime, getInitials } from '../data/mockData';

const statusColors: Record<string, string> = {
  'To Do': 'var(--color-text-tertiary)',
  'In Progress': 'var(--color-info)',
  Review: 'var(--color-warning)',
  Done: 'var(--color-success)',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    currentUser,
    projects,
    tasks,
    teamMembers,
    activities,
    dueSoonTasks,
    openAddTaskModal,
  } = useTaskFlow();

  const totalProjects = projects.length;
  const activeTasks = tasks.filter((t) => t.status !== 'done').length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const totalMembers = teamMembers.length;
  const dueSoon = dueSoonTasks.length;

  const recentProjects = projects.slice(0, 4);

  const todoCount = tasks.filter((t) => t.status === 'todo').length;
  const inProgressCount = tasks.filter((t) => t.status === 'in-progress').length;
  const reviewCount = tasks.filter((t) => t.status === 'review').length;
  const doneCount = completedTasks;

  const chartData = [
    { name: 'To Do', value: todoCount },
    { name: 'In Progress', value: inProgressCount },
    { name: 'Review', value: reviewCount },
    { name: 'Done', value: doneCount },
  ];

  const chartColors = [
    'var(--color-text-tertiary)',
    'var(--color-info)',
    'var(--color-warning)',
    'var(--color-success)',
  ];

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-[var(--color-text-primary)] tracking-tight leading-tight">
            {greeting}, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="text-[14px] text-[var(--color-text-secondary)] mt-1">
            Here&apos;s what&apos;s on your plate today.
          </p>
        </div>
        <button
          onClick={() => openAddTaskModal()}
          className="inline-flex items-center gap-2 h-10 px-5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* 5 Clean Stat Cards (neutral icons in light grey circles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard
          icon={<FolderKanban className="w-4 h-4" />}
          value={totalProjects}
          label="Total Projects"
          sublabel={`${projects.filter((p) => p.status === 'active').length} active`}
          onClick={() => navigate('/projects')}
        />
        <StatCard
          icon={<Clock className="w-4 h-4" />}
          value={activeTasks}
          label="Active Tasks"
          sublabel={`${tasks.length} total`}
          onClick={() => navigate('/tasks')}
        />
        <StatCard
          icon={<CheckCircle2 className="w-4 h-4" />}
          value={completedTasks}
          label="Completed Tasks"
          sublabel={
            tasks.length > 0
              ? `${Math.round((completedTasks / tasks.length) * 100)}% rate`
              : '0% rate'
          }
          onClick={() => navigate('/tasks?status=done')}
        />
        <StatCard
          icon={<Users className="w-4 h-4" />}
          value={totalMembers}
          label="Team Members"
          sublabel={`${teamMembers.filter((m) => m.isOnline).length} online`}
          onClick={() => navigate('/team')}
        />
        <StatCard
          icon={<AlertTriangle className="w-4 h-4" />}
          value={dueSoon}
          label="Due Soon"
          sublabel="Next 3 days"
          onClick={() => navigate('/calendar')}
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-bold text-[var(--color-text-primary)] tracking-tight">
              Projects
            </h2>
            <Link
              to="/projects"
              className="text-[12.5px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-200"
            >
              View all →
            </Link>
          </div>
          {recentProjects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recentProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  teamMembers={teamMembers}
                  tasks={tasks}
                />
              ))}
            </div>
          ) : (
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 text-center">
              <p className="text-[14px] font-medium text-[var(--color-text-primary)] mb-1">
                No projects yet
              </p>
              <p className="text-[12.5px] text-[var(--color-text-secondary)]">
                Create a project from the Projects page to get started.
              </p>
            </div>
          )}
        </div>

        {/* Task Overview */}
        <div>
          <h2 className="text-[16px] font-bold text-[var(--color-text-primary)] tracking-tight mb-4">
            Task Overview
          </h2>
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5">
            {tasks.length > 0 ? (
              <>
                <div className="w-full h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={74}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                      >
                        {chartData.map((_entry, index) => (
                          <Cell key={index} fill={chartColors[index]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: 'var(--color-text-primary)',
                          boxShadow: '0 4px 16px rgba(11,18,32,0.08)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 mt-3">
                  {chartData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: statusColors[item.name] }}
                        />
                        <span className="text-[12.5px] text-[var(--color-text-secondary)]">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-[12.5px] font-semibold text-[var(--color-text-primary)]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="py-10 text-center">
                <p className="text-[13.5px] font-medium text-[var(--color-text-primary)] mb-1">
                  No tasks yet - Add your first task
                </p>
                <button
                  onClick={() => openAddTaskModal()}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[12.5px] font-semibold rounded-full transition-colors duration-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Task
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Activity feed */}
      <div>
        <h2 className="text-[16px] font-bold text-[var(--color-text-primary)] tracking-tight mb-4">
          Recent Activity
        </h2>
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl divide-y divide-[var(--color-border-subtle)] overflow-hidden">
          {activities.slice(0, 7).map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3.5 px-6 py-4 hover:bg-[var(--color-surface-hover)] transition-colors duration-200"
            >
              <div className="w-7 h-7 rounded-full bg-[var(--color-input-bg)] flex items-center justify-center text-[10px] font-semibold text-[var(--color-text-primary)] flex-shrink-0 mt-0.5">
                {getInitials(activity.userName)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] text-[var(--color-text-secondary)]">
                  <span className="font-semibold text-[var(--color-text-primary)]">
                    {activity.userName}
                  </span>{' '}
                  {activity.action}{' '}
                  <span className="font-medium text-[var(--color-text-primary)]">
                    {activity.target}
                  </span>
                </p>
                <p className="text-[11.5px] text-[var(--color-text-tertiary)] mt-0.5">
                  {activity.project} · {formatRelativeTime(activity.timestamp)}
                </p>
              </div>
            </div>
          ))}
          {activities.length === 0 && (
            <div className="px-6 py-8 text-center text-[12.5px] text-[var(--color-text-tertiary)]">
              No recent activity yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
