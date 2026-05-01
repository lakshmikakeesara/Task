import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, AlertCircle, ListTodo, FolderKanban, ArrowRight, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { isOverdue } from '../lib/store';
import { StatusBadge, OverdueBadge } from '../components/Badge';
import { Task } from '../types';

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) {
  return (
    <div className={`bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-center gap-4`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const { tasks, projects, users } = useData();

  const myTasks = useMemo(() =>
    user?.role === 'admin' ? tasks : tasks.filter(t => t.assignedTo === user?.id),
    [tasks, user]
  );

  const stats = useMemo(() => ({
    total: myTasks.length,
    completed: myTasks.filter(t => t.status === 'completed').length,
    pending: myTasks.filter(t => t.status !== 'completed').length,
    overdue: myTasks.filter(t => isOverdue(t)).length,
  }), [myTasks]);

  const recentTasks: Task[] = useMemo(() =>
    [...myTasks].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5),
    [myTasks]
  );

  function getAssigneeName(id: string) {
    return users.find(u => u.id === id)?.name || 'Unknown';
  }

  function getProjectTitle(id: string) {
    return projects.find(p => p.id === id)?.title || 'Unknown';
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          {user?.role === 'admin' ? 'Overview of all team tasks and projects' : 'Your assigned tasks and progress'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Tasks" value={stats.total} icon={ListTodo} color="bg-sky-500" />
        <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} color="bg-emerald-500" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} color="bg-amber-500" />
        <StatCard label="Overdue" value={stats.overdue} icon={AlertCircle} color="bg-red-500" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Tasks */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900">Recent Tasks</h2>
            <Link to="/tasks" className="text-xs text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentTasks.length === 0 && (
              <p className="text-center text-slate-400 text-sm py-12">No tasks yet</p>
            )}
            {recentTasks.map(task => (
              <div key={task.id} className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{task.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">{getProjectTitle(task.projectId)}</p>
                  {user?.role === 'admin' && (
                    <p className="text-xs text-slate-400 mt-0.5">Assigned to: {getAssigneeName(task.assignedTo)}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <StatusBadge status={task.status} />
                  {isOverdue(task) && <OverdueBadge />}
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Calendar size={10} />
                    {new Date(task.deadline).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Projects summary */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900">Projects</h2>
            <Link to="/projects" className="text-xs text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {projects.length === 0 && (
              <p className="text-center text-slate-400 text-sm py-12">No projects yet</p>
            )}
            {projects.slice(0, 5).map(project => {
              const ptasks = tasks.filter(t => t.projectId === project.id);
              const done = ptasks.filter(t => t.status === 'completed').length;
              const pct = ptasks.length ? Math.round((done / ptasks.length) * 100) : 0;
              return (
                <Link key={project.id} to={`/projects/${project.id}`} className="block px-6 py-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center flex-shrink-0">
                      <FolderKanban size={14} className="text-sky-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{project.title}</p>
                      <p className="text-xs text-slate-400">{ptasks.length} tasks</p>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div
                      className="bg-sky-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1 text-right">{pct}% complete</p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
