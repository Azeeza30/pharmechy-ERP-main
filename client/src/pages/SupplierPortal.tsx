import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Icons } from '../components/ui/Icons';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import api from '../services/api';

const fallbackOrders = [
  { id: '1', poNumber: 'PO-1001', date: '2026-08-02T10:00:00Z', itemCount: 3, totalAmount: 1250, status: 'SENT', items: [
      { name: 'Amoxicillin 250mg', qty: 2, price: 8.2 },
      { name: 'Paracetamol 500mg', qty: 1, price: 4.5 },
    ]
  },
  { id: '2', poNumber: 'PO-1002', date: '2026-08-01T14:20:00Z', itemCount: 2, totalAmount: 890, status: 'FULFILLED', items: [
      { name: 'Vitamin D3', qty: 3, price: 12.0 },
      { name: 'Insulin Glargine', qty: 1, price: 42.0 },
    ]
  },
];

export default function SupplierPortal() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const { showToast } = useToast();

  const [companyName, setCompanyName] = useState('Supplier Portal');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [profileRes, ordersRes] = await Promise.all([
          api.get('/supplier-portal/profile'),
          api.get('/supplier-portal/orders')
        ]);
        setCompanyName(profileRes.data.company_name || 'Supplier Portal');
        
        // Ensure properties map correctly
        const formattedOrders = ordersRes.data.map((o: any) => ({
          ...o,
          poNumber: o.po_number,
          date: o.created_at,
          totalAmount: o.total_amount,
          itemCount: o.itemCount || 0
        }));
        setOrders(formattedOrders);
      } catch (error) {
        setCompanyName('Demo Supplier Portal');
        setOrders(fallbackOrders);
        showToast('Using demo supplier data', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchOrderDetails = async (order: any) => {
    try {
      const res = await api.get(`/supplier-portal/orders/${order.id}`);
      setSelectedOrder({
        ...order,
        items: res.data.items.map((i: any) => ({
          name: i.name,
          qty: i.quantity,
          price: i.unit_price || 0, // Fallback if missing
        }))
      });
      setIsDetailModalOpen(true);
    } catch (error) {
      const fallbackItems = order.items ?? [
        { name: 'Amoxicillin 250mg', qty: 2, price: 8.2 },
        { name: 'Paracetamol 500mg', qty: 1, price: 4.5 },
      ];
      setSelectedOrder({
        ...order,
        items: fallbackItems
      });
      setIsDetailModalOpen(true);
      showToast('Showing demo order details', 'info');
    }
  };

  const markAsFulfilled = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await api.patch(`/supplier-portal/orders/${id}/status`, { status: 'FULFILLED' });
      setOrders(orders.map(o => o.id === id ? { ...o, status: 'FULFILLED' } : o));
      if (selectedOrder?.id === id) {
        setSelectedOrder({ ...selectedOrder, status: 'FULFILLED' });
      }
      showToast('Order marked as fulfilled', 'success');
    } catch (error) {
      showToast('Failed to update order status', 'error');
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'SENT') return <Badge variant="warning">Pending Fulfillment</Badge>;
    if (status === 'FULFILLED') return <Badge variant="success">Fulfilled</Badge>;
    return <Badge>{status}</Badge>;
  };

  const columns = [
    { header: 'PO Number', accessor: (row: any) => <span className="font-semibold">{row.poNumber}</span> },
    { header: 'Date', accessor: (row: any) => formatDate(row.date) },
    { header: 'Items', accessor: 'itemCount' as const },
    { header: 'Total Amount', accessor: (row: any) => <span className="font-bold text-primary">{formatCurrency(row.totalAmount)}</span> },
    { header: 'Status', accessor: (row: any) => getStatusBadge(row.status) },
    { 
      header: 'Actions', 
      accessor: (row: any) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => fetchOrderDetails(row)}>
            View Details
          </Button>
          {row.status === 'SENT' && (
            <Button size="sm" onClick={(e) => markAsFulfilled(e, row.id)} className="bg-success text-white hover:bg-[#0ea5e9]">
              Mark Fulfilled
            </Button>
          )}
        </div>
      )
    },
  ];

  const pendingCount = orders.filter(o => o.status === 'SENT').length;
  const fulfilledCount = orders.filter(o => o.status === 'FULFILLED').length;

  return (
    <div className="space-y-6 animate-fade-in-up max-w-6xl mx-auto pt-4">
      <div className="flex items-center justify-between bg-primary-container p-6 rounded-2xl border border-primary/20">
        <div>
          <Badge variant="primary" className="mb-2">Supplier Portal</Badge>
          <h1 className="text-headline-lg font-bold text-on-primary-container">{companyName}</h1>
          <p className="text-body-lg text-on-primary-container/80 mt-1">Welcome back. Manage your purchase orders and deliveries.</p>
        </div>
        <div className="hidden md:flex bg-surface rounded-xl p-4 shadow-sm gap-6">
          <div className="text-center">
            <p className="text-label-md text-on-surface-variant">Pending Orders</p>
            <p className="text-headline-md font-bold text-warning">{pendingCount}</p>
          </div>
          <div className="w-px bg-outline-variant"></div>
          <div className="text-center">
            <p className="text-label-md text-on-surface-variant">Fulfilled</p>
            <p className="text-headline-md font-bold text-success">{fulfilledCount}</p>
          </div>
        </div>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="p-5 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
          <h2 className="text-title-lg font-semibold text-on-surface flex items-center gap-2">
            <Icons.Purchases size={20} className="text-primary" /> Purchase Orders
          </h2>
        </div>
        <Table
          data={orders}
          columns={columns}
          keyExtractor={(item) => item.id}
          isLoading={loading}
        />
      </Card>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Order Details: ${selectedOrder?.poNumber}`}
        maxWidth="lg"
      >
        {selectedOrder && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-surface-container-low p-4 rounded-xl border border-outline-variant">
              <div>
                <p className="text-label-md text-on-surface-variant">Order Date</p>
                <p className="text-body-lg font-medium text-on-surface">{formatDate(selectedOrder.date)}</p>
              </div>
              <div className="text-right">
                <p className="text-label-md text-on-surface-variant">Status</p>
                {getStatusBadge(selectedOrder.status)}
              </div>
            </div>
            
            <div>
              <h3 className="text-title-md font-semibold text-on-surface mb-3">Requested Items</h3>
              <div className="border border-outline-variant rounded-xl overflow-hidden bg-surface">
                <table className="w-full text-left">
                  <thead className="bg-surface-container-low border-b border-outline-variant text-label-sm text-on-surface-variant">
                    <tr>
                      <th className="p-4">Medicine Name</th>
                      <th className="p-4">Quantity Requested</th>
                      <th className="p-4">Unit Price</th>
                      <th className="p-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items && selectedOrder.items.length > 0 ? (
                      selectedOrder.items.map((item: any, i: number) => (
                        <tr key={i} className="border-b border-outline-variant last:border-b-0 text-body-md">
                          <td className="p-4 font-medium">{item.name}</td>
                          <td className="p-4">{item.qty} units</td>
                          <td className="p-4">{formatCurrency(item.price)}</td>
                          <td className="p-4 text-right font-bold text-on-surface">{formatCurrency(item.qty * item.price)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-on-surface-variant">
                          <Icons.Info size={24} className="mx-auto mb-2 opacity-50" />
                          No item details available in this preview.
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot className="bg-surface-container-lowest border-t border-outline-variant">
                    <tr>
                      <td colSpan={3} className="p-4 text-right font-medium text-on-surface-variant">Total Order Amount:</td>
                      <td className="p-4 text-right text-title-md font-bold text-primary">{formatCurrency(selectedOrder.totalAmount)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant">
              <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>Close Window</Button>
              {selectedOrder.status === 'SENT' && (
                <Button 
                  className="bg-success text-white hover:bg-[#0ea5e9] border-none"
                  leftIcon={<Icons.Check size={18} />}
                  onClick={(e) => {
                    markAsFulfilled(e as any, selectedOrder.id);
                  }}
                >
                  Confirm Fulfillment
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
