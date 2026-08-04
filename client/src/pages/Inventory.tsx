import { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Table } from '../components/ui/Table';
import { Icons } from '../components/ui/Icons';
import { useToast } from '../contexts/ToastContext';
import { formatDate } from '../utils/formatters';
import { InventoryItem, Medicine } from '../types';
import { inventoryService } from '../services/inventoryService';

const fallbackInventoryItems: (InventoryItem & { medicine: Medicine })[] = [
  { id: '1', medicineId: '1', batchNumber: 'B-1001', quantity: 120, expiryDate: '2026-12-20', location: 'Shelf A1', medicine: { id: '1', name: 'Paracetamol 500mg', sku: 'PAR-500', category: 'Analgesics', price: 4.5, cost: 2.8, stockLevel: 120, capacity: 150, expiryDate: '2026-12-20', status: 'Active', manufacturer: 'MediCore Labs' } },
  { id: '2', medicineId: '2', batchNumber: 'B-1002', quantity: 18, expiryDate: '2026-09-15', location: 'Shelf B2', medicine: { id: '2', name: 'Amoxicillin 250mg', sku: 'AMX-250', category: 'Antibiotics', price: 8.2, cost: 5.4, stockLevel: 18, capacity: 120, expiryDate: '2026-09-15', status: 'Low Stock', manufacturer: 'HealthPlus' } },
  { id: '3', medicineId: '3', batchNumber: 'B-1003', quantity: 7, expiryDate: '2026-08-10', location: 'Cold Room', medicine: { id: '3', name: 'Insulin Glargine', sku: 'INS-100', category: 'Diabetes', price: 42.0, cost: 29.5, stockLevel: 7, capacity: 60, expiryDate: '2026-08-10', status: 'Low Stock', manufacturer: 'PharmaNova' } },
];

export default function Inventory() {
  const [activeTab, setActiveTab] = useState<'stock' | 'expiry'>('stock');
  const [items, setItems] = useState<(InventoryItem & { medicine: Medicine })[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const handleProcessDisposal = () => {
    const expired = items.filter(item => new Date(item.expiryDate) < new Date());
    if (expired.length === 0) {
      showToast('No expired batches found for disposal', 'info');
      return;
    }
    setItems(items.filter(item => new Date(item.expiryDate) >= new Date()));
    showToast('Expired batches marked for disposal', 'success');
  };

  const handleEditInventoryItem = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item) {
      showToast('Inventory item not found', 'error');
      return;
    }
    showToast(`Editing ${item.medicine.name} is available in full mode`, 'info');
  };

  const handleGenerateInventoryReport = () => {
    showToast('Inventory report generation is coming soon.', 'info');
  };

  useEffect(() => {
    inventoryService.getAll().then(res => {
      setItems((res.data ?? []) as (InventoryItem & { medicine: Medicine })[]);
      setLoading(false);
    }).catch((error) => {
      console.error(error);
      setItems(fallbackInventoryItems);
      setLoading(false);
    });
  }, []);

  const hasExpired = items.some(item => new Date(item.expiryDate) < new Date());

  return (
    <div className="p-6 space-y-6 bg-background min-h-screen">
      <div className="flex justify-between items-center animate-fade-in-up">
        <div>
          <h1 className="text-headline-lg font-bold text-on-surface">Inventory Management</h1>
          <p className="text-on-surface-variant text-body-md mt-1">Track stock levels, locations and expirations.</p>
        </div>
      </div>

      {hasExpired && (
        <div className="bg-error-container border border-error/20 rounded-xl p-4 flex items-center justify-between animate-fade-in-up shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-error rounded-full text-on-error">
              <Icons.AlertTriangle size={20} />
            </div>
            <div>
              <h3 className="text-label-md text-error font-bold">Critical Alert</h3>
              <p className="text-body-sm text-on-error-container">You have expired medications in inventory that need to be disposed.</p>
            </div>
          </div>
          <Button variant="danger" size="sm" onClick={handleProcessDisposal}>Process Disposal</Button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex-1 space-y-6">
          <div className="flex bg-surface-container-low p-1 rounded-xl w-fit border border-outline-variant shadow-sm">
            <button 
              className={`px-6 py-2 rounded-lg text-label-md font-medium transition-all duration-200 ${activeTab === 'stock' ? 'bg-surface shadow text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              onClick={() => setActiveTab('stock')}
            >
              Stock Levels
            </button>
            <button 
              className={`px-6 py-2 rounded-lg text-label-md font-medium transition-all duration-200 ${activeTab === 'expiry' ? 'bg-surface shadow text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              onClick={() => setActiveTab('expiry')}
            >
              Expiry Tracker
            </button>
          </div>

          <Card className="min-h-[500px]">
            {activeTab === 'stock' ? (
              <Table
                isLoading={loading}
                data={items}
                keyExtractor={item => item.id}
                columns={[
                  {
                    header: 'Medicine',
                    accessor: item => (
                      <div>
                        <p className="font-semibold">{item.medicine.name}</p>
                        <p className="text-xs text-on-surface-variant">Batch: {item.batchNumber}</p>
                      </div>
                    )
                  },
                  {
                    header: 'Location',
                    accessor: item => <Badge variant="default">{item.location}</Badge>
                  },
                  {
                    header: 'Quantity',
                    accessor: item => {
                      const statusColor = item.quantity === 0 ? 'text-error font-bold' : item.quantity <= 20 ? 'text-[#835400] font-bold' : 'text-[#0a4724] font-medium';
                      return <span className={statusColor}>{item.quantity} units</span>;
                    }
                  },
                  {
                    header: 'Expiry Date',
                    accessor: item => formatDate(item.expiryDate)
                  },
                  {
                    header: 'Actions',
                    accessor: item => (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Icons.Edit size={16} />}
                        onClick={() => handleEditInventoryItem(item.id)}
                      >
                        Edit
                      </Button>
                    )
                  }
                ]}
              />
            ) : (
              <div className="space-y-4">
                {['Expired', 'This Week', 'Next 30 Days'].map((group, idx) => (
                  <div key={group} className="border border-outline-variant rounded-xl overflow-hidden group hover:border-primary/50 transition-colors">
                    <div className="bg-surface-container-low px-4 py-3 flex justify-between items-center cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Badge variant={idx === 0 ? 'error' : idx === 1 ? 'warning' : 'primary'}>{group}</Badge>
                        <span className="font-semibold">Items in this timeline</span>
                      </div>
                      <Icons.ChevronRight size={20} className="text-on-surface-variant group-hover:text-primary transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="w-full lg:w-80 space-y-6">
          <Card className="bg-gradient-to-br from-primary to-primary-container text-on-primary border-none shadow-lg shadow-primary/20">
            <h3 className="text-title-md font-bold mb-6 flex items-center gap-2"><Icons.Reports size={20} /> Stock Health</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-label-md mb-2 text-on-primary/90">
                  <span>Essential Meds Coverage</span>
                  <span>92%</span>
                </div>
                <div className="w-full bg-on-primary/20 rounded-full h-2">
                  <div className="bg-on-primary h-2 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-on-primary/10 rounded-xl p-3 backdrop-blur-sm">
                  <p className="text-headline-md font-bold">12</p>
                  <p className="text-body-sm text-on-primary/80 leading-tight">Low Stock Items</p>
                </div>
                <div className="bg-on-primary/10 rounded-xl p-3 backdrop-blur-sm">
                  <p className="text-headline-md font-bold">3</p>
                  <p className="text-body-sm text-on-primary/80 leading-tight">Stockouts</p>
                </div>
              </div>
            </div>
            
            <Button
              className="w-full mt-6 bg-on-primary text-primary hover:bg-on-primary/90"
              onClick={handleGenerateInventoryReport}
            >
              Generate Report
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
