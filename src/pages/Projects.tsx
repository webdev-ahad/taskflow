import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, ArrowUpDown, Plus } from 'lucide-react';
import ProjectCard from '../component/ProjectCard';
import Select from '../component/Select';
import { useTaskFlow } from '../context/TaskFlowContext';
import type { ProjectStatus } from '../types';

export default function Projects() {
  const { projects, tasks, teamMembers, getProjectStats, openAddProjectModal } =
    useTaskFlow();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'dueDate' | 'progress'>('name');

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter((p) => p.status === statusFilter);
    }

    result.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'dueDate')
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      return getProjectStats(b.id).progress - getProjectStats(a.id).progress;
    });

    return result;
  }, [projects, search, statusFilter, sortBy, getProjectStats]);

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-[var(--color-text-primary)] tracking-tight leading-tight">
            Projects
          </h1>
          <p className="text-[14px] text-[var(--color-text-secondary)] mt-1">
            {projects.length} total project{projects.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={openAddProjectModal}
          className="inline-flex items-center gap-2 h-10 px-5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-border)] flex-1 max-w-sm focus-within:border-[var(--color-accent)] transition-colors duration-200">
          <Search className="w-4 h-4 text-[var(--color-text-tertiary)]" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Select
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as ProjectStatus | 'all')}
            icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
            ariaLabel="Filter by status"
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'active', label: 'Active' },
              { value: 'on-hold', label: 'On Hold' },
              { value: 'completed', label: 'Completed' },
              { value: 'archived', label: 'Archived' },
            ]}
          />

          <Select
            value={sortBy}
            onChange={(v) => setSortBy(v as 'name' | 'dueDate' | 'progress')}
            icon={<ArrowUpDown className="w-3.5 h-3.5" />}
            ariaLabel="Sort projects"
            options={[
              { value: 'name', label: 'Sort: Name' },
              { value: 'dueDate', label: 'Sort: Due Date' },
              { value: 'progress', label: 'Sort: Progress' },
            ]}
          />
        </div>
      </div>

      {/* Project Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              teamMembers={teamMembers}
              tasks={tasks}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5">
          <div className="w-12 h-12 rounded-full bg-[var(--color-input-bg)] flex items-center justify-center mb-3">
            <Search className="w-5 h-5 text-[var(--color-text-tertiary)]" />
          </div>
          <p className="text-[14px] font-medium text-[var(--color-text-primary)] mb-1">
            No projects found
          </p>
          <p className="text-[12.5px] text-[var(--color-text-secondary)] mb-4">
            Try adjusting your search or create a new project.
          </p>
          <button
            onClick={openAddProjectModal}
            className="inline-flex items-center gap-1.5 h-10 px-5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            Add Project
          </button>
        </div>
      )}
    </div>
  );
}
