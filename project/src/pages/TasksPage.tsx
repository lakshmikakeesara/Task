import { useState, useMemo } from 'react';
import { Calendar, AlertCircle, Search, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { isOverdue } from '../lib/store';
import { StatusBadge, OverdueBadge } from '../components/Badge';
import { TaskStatus } from '../types';

type FilterStatus = 'all' | TaskStatus | 'overdue';

export function TasksPage() {
  const { user } = useAuth();
  const { tasks, projects, users, updateTaskStatus } = useData();
  const isAdmin = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

  function getUserName(id: string) {
    return users.find(u => u.id === id)?.name || 'Unknown';
  }

  function getProjectTitle(id: string) {
    return projects.find(p => p.id === id)?.title || 'Unknown';
  }

  const filtered = useMemo(() => {
    let list = isAdmin ? tasks : tasks.filter(t => t.assignedTo === user?.id);

    if (filterStatus === 'overdue') {
      list = list.filter(t => isOverdue(t));
    } else if (filterStatus !== 'all') {
      list = list.filter(t => t.status === filterStatus);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        getProjectTitle(t.projectId).toLowerCase().includes(q)
      );
    }

    return [...list].sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [tasks, isAdmin, user, filterStatus, search, projects]);

  const filterOptions: { value: FilterStatus; label: string }[] = [
    { value: 'all', label: 'All Tasks' },
    { value: 'todo', label: 'To Do' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'overdue', label: 'Overdue' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {isAdmin ? 'All Tasks' : 'My Tasks'}
        </h1>
        <p className="text-slate-500 text-sm mt-0.5">{filtered.length} task{filtered.length !== 1 ? 's' : ''} found</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white"
          />
        </div>
        <div className="relative">
          <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as FilterStatus)}
            className="pl-8 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white appearance-none cursor-pointer"
          >
            {filterOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <AlertCircle size={36} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No tasks found</p>
            <p className="text-slate-300 text-sm mt-1">Try changing the filters</p>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Task</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Project</th>
                  {isAdmin && <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Assigned To</th>}
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Deadline</th>
                  {!isAdmin && <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Update</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(task => (
                  <tr key={task.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-800">{task.title}</p>
                      {task.description && <p className="text-xs text-slate-400 mt-0.5 max-w-xs truncate">{task.description}</p>}
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-slate-600">{getProjectTitle(task.projectId)}</span>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-sky-100 text-sky-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {getUserName(task.assignedTo).charAt(0)}
                          </div>
                          <span className="text-sm text-slate-600">{getUserName(task.assignedTo)}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={task.status} />
                        {isOverdue(task) && <OverdueBadge />}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-sm flex items-center gap-1 ${isOverdue(task) ? 'text-red-600 font-medium' : 'text-slate-500'}`}>
                        <Calendar size={12} />
                        {new Date(task.deadline).toLocaleDateString()}
                      </span>
                    </td>
                    {!isAdmin && (
                      <td className="px-4 py-4">
                        <select
                          value={task.status}
                          onChange={e => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                          className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 cursor-pointer"
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
