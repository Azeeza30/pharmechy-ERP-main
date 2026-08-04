import api from './api';
import { InventoryItem, Alert } from '../types';

export const inventoryService = {
  getAll: () => api.get<InventoryItem[]>('/inventory'),
  getExpiryTracker: () => api.get<InventoryItem[]>('/inventory/expiry-tracker'),
  getAlerts: () => api.get<Alert[]>('/inventory/alerts'),
  update: (id: string, data: Partial<InventoryItem>) => api.put<InventoryItem>(`/inventory/${id}`, data),
  markAlertRead: (id: string) => api.put<Alert>(`/inventory/alerts/${id}/read`),
  disposeBatch: (id: string) => api.post(`/inventory/batch/${id}/dispose`),
};
