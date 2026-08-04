import api from './api';
import { DashboardData } from '../types';

export const reportService = {
  getDashboard: () => api.get<DashboardData>('/reports/dashboard'),
  getDailySales: (startDate: string, endDate: string) => api.get<any[]>('/reports/daily-sales', { params: { startDate, endDate } }),
  getMonthlySales: () => api.get<any[]>('/reports/monthly-sales'),
  getStockReport: () => api.get<any[]>('/reports/stock'),
  getExpiredReport: () => api.get<any[]>('/reports/expired'),
  getSupplierPurchases: () => api.get<any[]>('/reports/supplier-purchases'),
  exportReport: (type: string) => api.get<Blob>(`/reports/export/${type}`, { responseType: 'blob' }),
};
