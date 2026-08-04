import api from './api';
import { Sale } from '../types';

export const salesService = {
  getAll: () => api.get<Sale[]>('/sales'),
  getById: (id: string) => api.get<Sale>(`/sales/${id}`),
  getTodaySales: () => api.get<Sale[]>('/sales/today'),
  create: (data: any) => api.post<Sale>('/sales', data),
  getReceipt: (id: string) => api.get<Blob>(`/sales/${id}/receipt`, { responseType: 'blob' }),
};
