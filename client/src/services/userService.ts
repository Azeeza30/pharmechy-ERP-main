import api from './api';
import { User } from '../types';

export const userService = {
  getAll: () => api.get<User[]>('/users'),
  getById: (id: string) => api.get<User>(`/users/${id}`),
  create: (data: Partial<User>) => api.post<User>('/users', data),
  update: (id: string, data: Partial<User>) => api.put<User>(`/users/${id}`, data),
  toggleActive: (id: string) => api.patch<User>(`/users/${id}/toggle-active`),
};
