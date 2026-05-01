import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban, Pencil, Trash2, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { ProjectModal } from '../components/ProjectModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { Project } from '../types';

export function ProjectsPage() {
  const { user } = useAuth();
  const { projects, tasks, users, createProject, updateProject, deleteProject } = useData();
  const isAdmin = user?.role === 'admin';

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function handleSave(title: string, description: string, memberIds: string[]) {
    if (editProject) {
      updateProject(editProject.id, { title, description, memberIds });
    } else {
      createProject(title, description, memberIds);
    }
    setShowProjectModal(false);
    setEditProject(null);
  }

  function handleEdit(p: Project) {
    setEditProject(p);
    setShowProjectModal(true);
  }

  function handleDelete() {
    if (deleteId) deleteProject(deleteId);
    setDeleteId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-slate-500 text-sm mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setEditProject(null); setShowProjectModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 text-white text-sm font-medium rounded-lg hover:bg-sky-700 transition-colors shadow-sm"
          >
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
          <FolderKanban size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No projects yet</p>
          {isAdmin && <p className="text-slate-400 text-sm mt-1">Create your first project to get started</p>}
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {projects.map(project => {
          const ptasks = tasks.filter(t => t.projectId === project.id);
          const done = ptasks.filter(t => t.status === 'completed').length;
          const pct = ptasks.length ? Math.round((done / ptasks.length) * 100) : 0;
          const memberUsers = users.filter(u => project.memberIds.includes(u.id));

          return (
            <div key={project.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col">
              <div className="p-6 flex-1">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center flex-shrink-0">
                    <FolderKanban size={18} className="text-sky-600" />
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(project)} className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setDeleteId(project.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="font-semibold text-slate-900 mb-1">{project.title}</h3>
                <p className="text-sm text-slate-500 line-clamp-2 mb-4">{project.description || 'No description'}</p>

                <div className="flex items-center gap-2 mb-4">
                  <Users size={14} className="text-slate-400" />
                  <div className="flex -space-x-2">
                    {memberUsers.slice(0, 4).map(u => (
                      <div key={u.id} title={u.name} className="w-6 h-6 rounded-full bg-sky-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                        {u.name.charAt(0)}
                      </div>
                    ))}
                    {memberUsers.length > 4 && (
                      <div className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-slate-500 text-xs font-bold">
                        +{memberUsers.length - 4}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">{memberUsers.length} member{memberUsers.length !== 1 ? 's' : ''}</span>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                    <span className="flex items-center gap-1"><CheckCircle2 size={12} /> {done}/{ptasks.length} tasks</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div className="bg-sky-500 h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-slate-100">
                <Link
                  to={`/projects/${project.id}`}
                  className="flex items-center justify-center gap-2 w-full text-sm font-medium text-sky-600 hover:text-sky-700 transition-colors"
                >
                  View Details <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {showProjectModal && (
        <ProjectModal
          project={editProject}
          users={users}
          onSave={handleSave}
          onClose={() => { setShowProjectModal(false); setEditProject(null); }}
        />
      )}

      {deleteId && (
        <ConfirmModal
          title="Delete Project"
          message="Are you sure? This will permanently delete the project and all its tasks."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
