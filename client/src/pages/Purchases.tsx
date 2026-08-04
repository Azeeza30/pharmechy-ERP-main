import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { SlideOver } from '../components/ui/SlideOver';
import { Modal } from '../components/ui/Modal';
import { Icons } from '../components/ui/Icons';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
export default function Purchases() {
  const [orders, setOrders] = useState<any[]>([]);
  const [, setLoading] = useState(true);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  
  const [newOrder, setNewOrder] = useState({
    supplierId: '',
    expectedDate: '',
    notes: '',
    items: [{ medicineName: '', quantity: 1, unitCost: 0 }]
  });

  const { showToast } = useToast();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Mock data
      setOrders([
        { id: '1', poNumber: 'PO-1001', supplierName: 'PharmaCorp', totalAmount: 1250.00, date: '2023-10-01', itemCount: 3, status: 'Draft', items: [{ name: 'Amoxicillin', qty: 100, price: 12.5 }] },
        { id: '2', poNumber: 'PO-1002', supplierName: 'MedSupply Inc', totalAmount: 3400.50, date: '2023-10-02', itemCount: 5, status: 'Sent', items: [] },
        { id: '3', poNumber: 'PO-1003', supplierName: 'HealthPlus', totalAmount: 890.00, date: '2023-09-28', itemCount: 2, status: 'Fulfilled', items: [] },
        { id: '4', poNumber: 'PO-1004', supplierName: 'GlobalMeds', totalAmount: 450.00, date: '2023-09-25', itemCount: 1, status: 'Cancelled', items: [] },
      ]);
    } catch (error) {
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (id: string, newStatus: string) => {
    try {
      // await purchaseService.updateStatus(id, newStatus);
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
      showToast(`Order status updated to ${newStatus}`, 'success');
    } catch (error) {
      showToast('Failed to update status', 'error');
    }
  };

  const handleAddLineItem = () => {
    setNewOrder({
      ...newOrder,
      items: [...newOrder.items, { medicineName: '', quantity: 1, unitCost: 0 }]
    });
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // await purchaseService.create(newOrder);
      showToast('Purchase order created', 'success');
      setIsSlideOverOpen(false);
      fetchOrders();
    } catch (error) {
      showToast('Failed to create order', 'error');
    }
  };

  const calculateTotal = () => {
    return newOrder.items.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0);
  };

  const columns = ['Draft', 'Sent', 'Fulfilled', 'Cancelled'];
  
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Draft': return 'default';
      case 'Sent': return 'primary';
      case 'Fulfilled': return 'success';
      case 'Cancelled': return 'error';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col animate-fade-in-up">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-headline-lg font-bold text-on-surface">Purchase Orders</h1>
          <p className="text-body-md text-on-surface-variant mt-1">Manage inventory purchasing lifecycle</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" leftIcon={<Icons.Filter size={18} />} onClick={() => showToast('Purchase filters are coming soon.', 'info')}>Filter</Button>
          <Button leftIcon={<Icons.Add size={20} />} onClick={() => setIsSlideOverOpen(true)}>
            New Order
          </Button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
        {columns.map(col => {
          const colOrders = orders.filter(o => o.status === col);
          return (
            <div key={col} className="flex-1 min-w-[300px] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusColor(col) as any} className="text-sm px-3 py-1">
                    {col}
                  </Badge>
                  <span className="text-body-sm text-on-surface-variant font-medium bg-surface-variant px-2 rounded-full">
                    {colOrders.length}
                  </span>
                </div>
              </div>
              
              <div className="flex-1 space-y-3 bg-surface-container-low rounded-2xl p-3 border border-outline-variant min-h-[500px]">
                {colOrders.map(order => (
                  <Card 
                    key={order.id} 
                    padding="sm" 
                    className="cursor-pointer hover:shadow-lg transition-all border border-outline-variant hover:border-primary/50 group"
                    
                  >
                    <div onClick={() => { setSelectedOrder(order); setIsDetailModalOpen(true); }}>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-label-md font-bold text-on-surface">{order.poNumber}</span>
                        <span className="text-label-sm text-on-surface-variant">{formatDate(order.date)}</span>
                      </div>
                      <h4 className="text-body-md font-medium text-on-surface mb-3">{order.supplierName}</h4>
                      
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-body-sm text-on-surface-variant">{order.itemCount} items</span>
                        <span className="text-title-sm font-bold text-primary">{formatCurrency(order.totalAmount)}</span>
                      </div>
                    </div>
                    
                    <div className="pt-3 border-t border-outline-variant flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                      {order.status === 'Draft' && (
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'Sent'); }} className="text-primary text-xs w-full">
                          Send to Supplier <Icons.ArrowUp size={14} className="ml-1" />
                        </Button>
                      )}
                      {order.status === 'Sent' && (
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'Fulfilled'); }} className="text-success text-xs w-full">
                          Mark Fulfilled <Icons.Check size={14} className="ml-1" />
                        </Button>
                      )}
                      {(order.status === 'Draft' || order.status === 'Sent') && (
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'Cancelled'); }} className="text-error text-xs">
                          <Icons.Close size={14} />
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <SlideOver 
        isOpen={isSlideOverOpen} 
        onClose={() => setIsSlideOverOpen(false)}
        title="Create Purchase Order"
      >
        <form onSubmit={handleCreateOrder} className="flex flex-col h-full">
          <div className="space-y-6 flex-1">
            <div className="space-y-4">
              <div>
                <label className="block text-label-md text-on-surface mb-1">Supplier</label>
                <select 
                  required
                  className="block w-full rounded-xl border border-outline-variant px-3 py-2 text-body-md bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:border-primary"
                  value={newOrder.supplierId}
                  onChange={e => setNewOrder({...newOrder, supplierId: e.target.value})}
                >
                  <option value="">Select Supplier</option>
                  <option value="1">PharmaCorp</option>
                  <option value="2">MedSupply Inc</option>
                </select>
              </div>
              <Input 
                label="Expected Date" 
                type="date"
                required
                value={newOrder.expectedDate}
                onChange={e => setNewOrder({...newOrder, expectedDate: e.target.value})}
              />
              <Input 
                label="Notes" 
                value={newOrder.notes}
                onChange={e => setNewOrder({...newOrder, notes: e.target.value})}
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-title-sm font-semibold text-on-surface">Line Items</h3>
                <Button variant="ghost" size="sm" type="button" onClick={handleAddLineItem}>
                  <Icons.Add size={16} className="mr-1" /> Add Item
                </Button>
              </div>
              
              <div className="space-y-3 bg-surface-container-lowest p-4 rounded-xl border border-outline-variant">
                {newOrder.items.map((item, index) => (
                  <div key={index} className="flex gap-2 items-end">
                    <div className="flex-1">
                      <Input 
                        placeholder="Medicine Name" 
                        value={item.medicineName}
                        onChange={e => {
                          const newItems = [...newOrder.items];
                          newItems[index].medicineName = e.target.value;
                          setNewOrder({...newOrder, items: newItems});
                        }}
                      />
                    </div>
                    <div className="w-20">
                      <Input 
                        type="number" 
                        min="1"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={e => {
                          const newItems = [...newOrder.items];
                          newItems[index].quantity = parseInt(e.target.value) || 0;
                          setNewOrder({...newOrder, items: newItems});
                        }}
                      />
                    </div>
                    <div className="w-24">
                      <Input 
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Cost"
                        value={item.unitCost}
                        onChange={e => {
                          const newItems = [...newOrder.items];
                          newItems[index].unitCost = parseFloat(e.target.value) || 0;
                          setNewOrder({...newOrder, items: newItems});
                        }}
                      />
                    </div>
                    <Button variant="ghost" className="text-error mb-1 px-2" type="button" 
                      onClick={() => {
                        const newItems = newOrder.items.filter((_, i) => i !== index);
                        setNewOrder({...newOrder, items: newItems});
                      }}
                    >
                      <Icons.Delete size={18} />
                    </Button>
                  </div>
                ))}
                {newOrder.items.length === 0 && (
                  <p className="text-body-sm text-on-surface-variant text-center py-2">No items added</p>
                )}
              </div>
              
              <div className="mt-4 flex justify-between items-center bg-primary-container text-on-primary-container p-4 rounded-xl font-bold">
                <span>Total Amount:</span>
                <span className="text-title-md">{formatCurrency(calculateTotal())}</span>
              </div>
            </div>
          </div>
          <div className="pt-6 mt-6 border-t border-outline-variant flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => setIsSlideOverOpen(false)}>Cancel</Button>
            <Button type="submit">Create Order</Button>
          </div>
        </form>
      </SlideOver>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Order Details: ${selectedOrder?.poNumber}`}
        maxWidth="lg"
      >
        {selectedOrder && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 bg-surface-container-low p-4 rounded-xl">
              <div>
                <p className="text-label-sm text-on-surface-variant">Supplier</p>
                <p className="text-body-md font-medium text-on-surface">{selectedOrder.supplierName}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Date</p>
                <p className="text-body-md font-medium text-on-surface">{formatDate(selectedOrder.date)}</p>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Status</p>
                <Badge variant={getStatusColor(selectedOrder.status) as any} className="mt-1">{selectedOrder.status}</Badge>
              </div>
              <div>
                <p className="text-label-sm text-on-surface-variant">Total Amount</p>
                <p className="text-title-md font-bold text-primary">{formatCurrency(selectedOrder.totalAmount)}</p>
              </div>
            </div>
            
            <div>
              <h3 className="text-title-sm font-semibold text-on-surface mb-3">Order Items</h3>
              <div className="border border-outline-variant rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-surface-container-low border-b border-outline-variant text-label-sm text-on-surface-variant">
                    <tr>
                      <th className="p-3">Item</th>
                      <th className="p-3">Qty</th>
                      <th className="p-3">Price</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items && selectedOrder.items.length > 0 ? (
                      selectedOrder.items.map((item: any, i: number) => (
                        <tr key={i} className="border-b border-outline-variant last:border-b-0 text-body-sm">
                          <td className="p-3">{item.name}</td>
                          <td className="p-3">{item.qty}</td>
                          <td className="p-3">{formatCurrency(item.price)}</td>
                          <td className="p-3 text-right font-medium">{formatCurrency(item.qty * item.price)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="p-4 text-center text-on-surface-variant text-body-sm">
                          No item details available in this mock data.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-2">
              <Button onClick={() => setIsDetailModalOpen(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
