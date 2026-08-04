import api from './api';
import { Medicine } from '../types';

export const medicineService = {
  getAll: (search?: string) => api.get<Medicine[]>('/medicines', { params: { search } }),
  getById: (id: string) => api.get<Medicine>(`/medicines/${id}`),
  getStats: () => api.get<any>('/medicines/stats'),
  getCategories: () => api.get<string[]>('/medicines/categories'),
  create: (data: Partial<Medicine>) => api.post<Medicine>('/medicines', data),
  update: (id: string, data: Partial<Medicine>) => api.put<Medicine>(`/medicines/${id}`, data),
  delete: (id: string) => api.delete(`/medicines/${id}`),
};
