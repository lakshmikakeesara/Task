import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, ArrowLeft, Calendar, Pencil, Trash2, Users, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { getProjectById } from '../lib/store';
import { TaskModal } from '../components/TaskModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { StatusBadge, OverdueBadge } from '../components/Badge';
import { isOverdue } from '../lib/store';
import { Task, TaskStatus } from '../types';

const statusCols: { key: TaskStatus; label: string; color: string }[] = [
  { key: 'todo', label: 'To Do', color: 'bg-slate-500' },
  { key: 'in_progress', label: 'In Progress', color: 'bg-sky-500' },
  { key: 'completed', label: 'Completed', color: 'bg-emerald-500' },
];

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { tasks, users, createTask, updateTask, deleteTask, updateTaskStatus } = useData();
  const isAdmin = user?.role === 'admin';

  const project = id ? getProjectById(id) : undefined;
  const projectTasks = tasks.filter(t => t.projectId === id);
  const projectMembers = users.filter(u => project?.memberIds.includes(u.id) || u.role === 'admin');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  if (!project) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Project not found.</p>
        <Link to="/projects" className="text-sky-600 text-sm mt-2 inline-block">Back to projects</Link>
      </div>
    );
  }

  function handleSave(data: Omit<Task, 'id' | 'createdAt' | 'createdBy'>) {
    if (editTask) {
      updateTask(editTask.id, data);
    } else {
      createTask(data);
    }
    setShowTaskModal(false);
    setEditTask(null);
  }

  function handleDelete() {
    if (deleteId) deleteTask(deleteId);
    setDeleteId(null);
  }

  function getUserName(uid: string) {
    return users.find(u => u.id === uid)?.name || 'Unknown';
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link to="/projects" className="mt-1 p-2 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900">{project.title}</h1>
          {project.description && <p className="text-slate-500 text-sm mt-0.5">{project.description}</p>}
          <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
            <span className="flex items-center gap-1"><Users size={14} /> {project.memberIds.length} members</span>
            <span className="flex items-center gap-1"><CheckCircle2 size={14} /> {projectTasks.filter(t => t.status === 'completed').length}/{projectTasks.length} tasks</span>
          </div>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setEditTask(null); setShowTaskModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 text-white text-sm font-medium rounded-lg hover:bg-sky-700 transition-colors shadow-sm flex-shrink-0"
          >
            <Plus size={16} /> Add Task
          </button>
        )}
      </div>

      {/* Members */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <p className="text-sm font-medium text-slate-700 mb-3">Team Members</p>
        <div className="flex flex-wrap gap-2">
          {projectMembers.map(u => (
            <div key={u.id} className="flex items-center gap-2 bg-slate-50 rounded-full px-3 py-1.5">
              <div className="w-6 h-6 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center">
                {u.name.charAt(0)}
              </div>
              <span className="text-sm text-slate-700">{u.name}</span>
              {u.role === 'admin' && <span className="text-xs text-amber-600 font-medium">(Admin)</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Kanban columns */}
      <div className="grid lg:grid-cols-3 gap-5">
        {statusCols.map(col => {
          const colTasks = projectTasks.filter(t => t.status === col.key);
          return (
            <div key={col.key} className="bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
                <div className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                <span className="font-medium text-sm text-slate-800">{col.label}</span>
                <span className="ml-auto text-xs font-semibold text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">{colTasks.length}</span>
              </div>
              <div className="p-4 space-y-3 min-h-[120px]">
                {colTasks.length === 0 && (
                  <p className="text-center text-slate-300 text-xs py-6">No tasks</p>
                )}
                {colTasks.map(task => (
                  <div key={task.id} className="bg-slate-50 rounded-xl p-4 border border-slate-100 hover:border-slate-200 transition-all">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm font-medium text-slate-800 leading-tight">{task.title}</p>
                      {isAdmin && (
                        <div className="flex gap-1 flex-shrink-0">
                          <button onClick={() => { setEditTask(task); setShowTaskModal(true); }} className="p-1 rounded text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition-colors">
                            <Pencil size={12} />
                          </button>
                          <button onClick={() => setDeleteId(task.id)} className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>

                    {task.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{task.description}</p>}

                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="w-5 h-5 rounded-full bg-sky-100 text-sky-600 text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {getUserName(task.assignedTo).charAt(0)}
                      </div>
                      <span className="text-xs text-slate-500">{getUserName(task.assignedTo)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar size={10} /> {new Date(task.deadline).toLocaleDateString()}
                      </span>
                      {isOverdue(task) && <OverdueBadge />}
                    </div>

                    {/* Status change for members */}
                    {!isAdmin && task.assignedTo === user?.id && task.status !== 'completed' && (
                      <div className="mt-3 pt-3 border-t border-slate-100">
                        <select
                          value={task.status}
                          onChange={e => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                          className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {showTaskModal && id && (
        <TaskModal
          task={editTask}
          projectId={id}
          members={projectMembers}
          onSave={handleSave}
          onClose={() => { setShowTaskModal(false); setEditTask(null); }}
        />
      )}

      {deleteId && (
        <ConfirmModal
          title="Delete Task"
          message="Are you sure you want to permanently delete this task?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
