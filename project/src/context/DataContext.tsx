import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Project, Task, User, TaskStatus } from '../types';
import * as store from '../lib/store';
import { useAuth } from './AuthContext';

interface DataContextValue {
  projects: Project[];
  tasks: Task[];
  users: User[];
  refreshProjects: () => void;
  refreshTasks: () => void;
  createProject: (title: string, description: string, memberIds: string[]) => Project;
  updateProject: (id: string, data: Partial<Pick<Project, 'title' | 'description' | 'memberIds'>>) => void;
  deleteProject: (id: string) => void;
  createTask: (data: Omit<Task, 'id' | 'createdAt' | 'createdBy'>) => Task;
  updateTask: (id: string, data: Partial<Pick<Task, 'title' | 'description' | 'assignedTo' | 'status' | 'deadline'>>) => void;
  deleteTask: (id: string) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>(() => user ? store.getProjectsForUser(user.id, user.role) : []);
  const [tasks, setTasks] = useState<Task[]>(() => user ? store.getTasksForUser(user.id, user.role) : []);
  const [users] = useState<User[]>(() => store.getUsers());

  const refreshProjects = useCallback(() => {
    if (user) setProjects(store.getProjectsForUser(user.id, user.role));
  }, [user]);

  const refreshTasks = useCallback(() => {
    if (user) setTasks(store.getTasksForUser(user.id, user.role));
  }, [user]);

  const createProject = useCallback((title: string, description: string, memberIds: string[]) => {
    if (!user) throw new Error('Not authenticated');
    const p = store.createProject(title, description, memberIds, user.id);
    refreshProjects();
    return p;
  }, [user, refreshProjects]);

  const updateProject = useCallback((id: string, data: Partial<Pick<Project, 'title' | 'description' | 'memberIds'>>) => {
    store.updateProject(id, data);
    refreshProjects();
  }, [refreshProjects]);

  const deleteProject = useCallback((id: string) => {
    store.deleteProject(id);
    refreshProjects();
    refreshTasks();
  }, [refreshProjects, refreshTasks]);

  const createTask = useCallback((data: Omit<Task, 'id' | 'createdAt' | 'createdBy'>) => {
    if (!user) throw new Error('Not authenticated');
    const t = store.createTask({ ...data, createdBy: user.id });
    refreshTasks();
    return t;
  }, [user, refreshTasks]);

  const updateTask = useCallback((id: string, data: Partial<Pick<Task, 'title' | 'description' | 'assignedTo' | 'status' | 'deadline'>>) => {
    store.updateTask(id, data);
    refreshTasks();
  }, [refreshTasks]);

  const deleteTask = useCallback((id: string) => {
    store.deleteTask(id);
    refreshTasks();
  }, [refreshTasks]);

  const updateTaskStatus = useCallback((id: string, status: TaskStatus) => {
    store.updateTask(id, { status });
    refreshTasks();
  }, [refreshTasks]);

  return (
    <DataContext.Provider value={{ projects, tasks, users, refreshProjects, refreshTasks, createProject, updateProject, deleteProject, createTask, updateTask, deleteTask, updateTaskStatus }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be inside DataProvider');
  return ctx;
}
