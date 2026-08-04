import api from './api';
import { PurchaseOrder } from '../types';

export const purchaseService = {
  getAll: () => api.get<PurchaseOrder[]>('/purchases'),
  getById: (id: string) => api.get<PurchaseOrder>(`/purchases/${id}`),
  create: (data: Partial<PurchaseOrder>) => api.post<PurchaseOrder>('/purchases', data),
  update: (id: string, data: Partial<PurchaseOrder>) => api.put<PurchaseOrder>(`/purchases/${id}`, data),
  updateStatus: (id: string, status: string) => api.patch<PurchaseOrder>(`/purchases/${id}/status`, { status }),
};
