export interface User {
  id: string;
  full_name: string;
  email: string;
  role: 'ADMIN' | 'STAFF' | 'SUPPLIER';
  is_active: boolean;
  phone?: string;
  last_login?: string;
}

export interface Medicine {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stockLevel: number;
  capacity: number;
  expiryDate: string;
  status: 'Active' | 'Low Stock' | 'Out of Stock' | 'Discontinued';
  manufacturer: string;
}

export interface InventoryItem {
  id: string;
  medicineId: string;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
  location: string;
}

export interface Alert {
  id: string;
  type: 'Low Stock' | 'Expiring Soon' | 'System';
  message: string;
  date: string;
  isRead: boolean;
}

export interface SaleItem {
  medicineId: string;
  quantity: number;
  price: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'Cash' | 'Card' | 'Insurance';
  customerName?: string;
  date: string;
  status: 'Completed' | 'Refunded';
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive';
}

export interface PurchaseOrderItem {
  medicineId: string;
  quantity: number;
  unitPrice: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  items: PurchaseOrderItem[];
  totalAmount: number;
  status: 'Draft' | 'Sent' | 'Fulfilled' | 'Cancelled';
  date: string;
  expectedDeliveryDate?: string;
}

export interface DashboardData {
  todaySalesTotal: number;
  todaySalesCount: number;
  totalStockValue: number;
  lowStockCount: number;
  expiringSoonCount: number;
  recentActivity: { id: string; action: string; user: string; date: string; status: string }[];
  salesTrend: { date: string; sales: number }[];
  categoryBreakdown: { category: string; value: number }[];
  alerts: Alert[];
}
