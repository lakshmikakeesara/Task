export type Role = 'admin' | 'member';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  memberIds: string[];
  createdBy: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assignedTo: string;
  status: TaskStatus;
  deadline: string;
  createdBy: string;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}
