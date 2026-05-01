import { User, Project, Task, AuthUser, Role } from '../types';

const KEYS = {
  users: 'ttm_users',
  projects: 'ttm_projects',
  tasks: 'ttm_tasks',
  currentUser: 'ttm_current_user',
};

function read<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

function write<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// Simple hash (not cryptographic – acceptable for localStorage-only demo)
function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return 'h_' + Math.abs(hash).toString(16) + '_' + password.length;
}

function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

// ── Users ──────────────────────────────────────────────
export function getUsers(): User[] {
  return read<User>(KEYS.users);
}

export function getUserById(id: string): User | undefined {
  return getUsers().find(u => u.id === id);
}

export function createUser(name: string, email: string, password: string, role: Role = 'member'): User {
  const users = getUsers();
  if (users.find(u => u.email === email)) throw new Error('Email already registered');
  const user: User = { id: uid(), name, email, passwordHash: hashPassword(password), role, createdAt: new Date().toISOString() };
  write(KEYS.users, [...users, user]);
  return user;
}

export function loginUser(email: string, password: string): AuthUser {
  const user = getUsers().find(u => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) throw new Error('Invalid email or password');
  const authUser: AuthUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  localStorage.setItem(KEYS.currentUser, JSON.stringify(authUser));
  return authUser;
}

export function logoutUser(): void {
  localStorage.removeItem(KEYS.currentUser);
}

export function getCurrentUser(): AuthUser | null {
  try {
    return JSON.parse(localStorage.getItem(KEYS.currentUser) || 'null');
  } catch {
    return null;
  }
}

// ── Projects ───────────────────────────────────────────
export function getProjects(): Project[] {
  return read<Project>(KEYS.projects);
}

export function getProjectById(id: string): Project | undefined {
  return getProjects().find(p => p.id === id);
}

export function getProjectsForUser(userId: string, role: Role): Project[] {
  const projects = getProjects();
  if (role === 'admin') return projects;
  return projects.filter(p => p.memberIds.includes(userId));
}

export function createProject(title: string, description: string, memberIds: string[], createdBy: string): Project {
  const project: Project = { id: uid(), title, description, memberIds, createdBy, createdAt: new Date().toISOString() };
  write(KEYS.projects, [...getProjects(), project]);
  return project;
}

export function updateProject(id: string, data: Partial<Pick<Project, 'title' | 'description' | 'memberIds'>>): Project {
  const projects = getProjects().map(p => p.id === id ? { ...p, ...data } : p);
  write(KEYS.projects, projects);
  return projects.find(p => p.id === id)!;
}

export function deleteProject(id: string): void {
  write(KEYS.projects, getProjects().filter(p => p.id !== id));
  write(KEYS.tasks, getTasks().filter(t => t.projectId !== id));
}

// ── Tasks ──────────────────────────────────────────────
export function getTasks(): Task[] {
  return read<Task>(KEYS.tasks);
}

export function getTasksByProject(projectId: string): Task[] {
  return getTasks().filter(t => t.projectId === projectId);
}

export function getTasksForUser(userId: string, role: Role): Task[] {
  if (role === 'admin') return getTasks();
  return getTasks().filter(t => t.assignedTo === userId);
}

export function createTask(data: Omit<Task, 'id' | 'createdAt'>): Task {
  const task: Task = { ...data, id: uid(), createdAt: new Date().toISOString() };
  write(KEYS.tasks, [...getTasks(), task]);
  return task;
}

export function updateTask(id: string, data: Partial<Pick<Task, 'title' | 'description' | 'assignedTo' | 'status' | 'deadline'>>): Task {
  const tasks = getTasks().map(t => t.id === id ? { ...t, ...data } : t);
  write(KEYS.tasks, tasks);
  return tasks.find(t => t.id === id)!;
}

export function deleteTask(id: string): void {
  write(KEYS.tasks, getTasks().filter(t => t.id !== id));
}

export function isOverdue(task: Task): boolean {
  if (task.status === 'completed' || !task.deadline) return false;
  return new Date(task.deadline) < new Date();
}

// ── Seed demo data ─────────────────────────────────────
export function seedIfEmpty(): void {
  if (getUsers().length > 0) return;

  const admin = createUser('Alice Admin', 'admin@demo.com', 'admin123', 'admin');
  const member1 = createUser('Bob Smith', 'bob@demo.com', 'member123', 'member');
  const member2 = createUser('Carol Jones', 'carol@demo.com', 'member123', 'member');

  const p1 = createProject('Website Redesign', 'Redesign the company website with modern UI/UX', [member1.id, member2.id], admin.id);
  const p2 = createProject('Mobile App v2', 'Build the next version of the mobile application', [member1.id], admin.id);

  createTask({ projectId: p1.id, title: 'Design mockups', description: 'Create Figma mockups for all pages', assignedTo: member1.id, status: 'completed', deadline: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0], createdBy: admin.id });
  createTask({ projectId: p1.id, title: 'Implement homepage', description: 'Code the homepage based on approved mockups', assignedTo: member2.id, status: 'in_progress', deadline: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0], createdBy: admin.id });
  createTask({ projectId: p1.id, title: 'SEO optimization', description: 'Add meta tags and sitemap', assignedTo: member1.id, status: 'todo', deadline: new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0], createdBy: admin.id });
  createTask({ projectId: p2.id, title: 'Auth module', description: 'JWT login/signup screens', assignedTo: member1.id, status: 'in_progress', deadline: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0], createdBy: admin.id });
  createTask({ projectId: p2.id, title: 'Push notifications', description: 'Set up FCM integration', assignedTo: member1.id, status: 'todo', deadline: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0], createdBy: admin.id });
}
