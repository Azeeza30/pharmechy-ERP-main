import { useState, useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';
import { SlideOver } from '../components/ui/SlideOver';
import { Modal } from '../components/ui/Modal';
import { Icons } from '../components/ui/Icons';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Medicine } from '../types';
import { CATEGORIES } from '../utils/constants';
import { medicineService } from '../services/medicineService';

const fallbackMedicines: Medicine[] = [
  { id: '1', name: 'Paracetamol 500mg', sku: 'PAR-500', category: 'Analgesics', price: 4.5, cost: 2.8, stockLevel: 120, capacity: 150, expiryDate: '2026-12-20', status: 'Active', manufacturer: 'MediCore Labs' },
  { id: '2', name: 'Amoxicillin 250mg', sku: 'AMX-250', category: 'Antibiotics', price: 8.2, cost: 5.4, stockLevel: 18, capacity: 120, expiryDate: '2026-09-15', status: 'Low Stock', manufacturer: 'HealthPlus' },
  { id: '3', name: 'Insulin Glargine', sku: 'INS-100', category: 'Diabetes', price: 42.0, cost: 29.5, stockLevel: 7, capacity: 60, expiryDate: '2026-08-10', status: 'Low Stock', manufacturer: 'PharmaNova' },
];

const fallbackStats = { total: 3, lowStock: 2, expired: 0, active: 3 };

export default function Medicines() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [stats, setStats] = useState({ total: 0, lowStock: 0, expired: 0, active: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'low-stock' | 'expiring' | 'active'>('all');
  const debouncedSearch = useDebounce(search, 300);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const { showToast } = useToast();

  const handleFilterMedicines = () => {
    setFilterMode((current) => {
      const nextMode = current === 'all' ? 'low-stock' : current === 'low-stock' ? 'expiring' : current === 'expiring' ? 'active' : 'all';
      showToast(`Showing ${nextMode.replace('-', ' ')} medicines`, 'info');
      return nextMode;
    });
  };

  const handleExportMedicines = () => {
    const rows = filteredMedicines.map((medicine) => [
      medicine.name,
      medicine.sku,
      medicine.category,
      medicine.price.toFixed(2),
      medicine.stockLevel,
      medicine.expiryDate,
      medicine.status,
    ].join(','));

    const csvContent = ['Name,SKU,Category,Price,Stock,Expiry,Status', ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'medicines.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Medicine export generated successfully', 'success');
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [medsRes, statsRes] = await Promise.all([
        medicineService.getAll(debouncedSearch),
        medicineService.getStats()
      ]);
      setMedicines(medsRes.data ?? []);
      setStats(statsRes.data ?? fallbackStats);
    } catch (error) {
      const filteredFallback = fallbackMedicines.filter((medicine) =>
        medicine.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        medicine.sku.toLowerCase().includes(debouncedSearch.toLowerCase())
      );
      setMedicines(filteredFallback.length > 0 ? filteredFallback : fallbackMedicines);
      setStats(fallbackStats);
      showToast('Using demo medicine data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [debouncedSearch]);

  const handleAddEdit = () => {
    setSelectedMedicine(null);
    setIsFormOpen(true);
  };

  const filteredMedicines = medicines.filter((medicine) => {
    if (filterMode === 'low-stock') return medicine.stockLevel <= 20;
    if (filterMode === 'expiring') {
      const expiryDate = new Date(medicine.expiryDate);
      const thirtyDaysAhead = new Date();
      thirtyDaysAhead.setDate(thirtyDaysAhead.getDate() + 30);
      return expiryDate <= thirtyDaysAhead;
    }
    if (filterMode === 'active') return medicine.status === 'Active';
    return true;
  });

  const handleSaveMedicine = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const sku = String(formData.get('sku') || '').trim();

    if (!name || !sku) {
      showToast('Please enter the medicine name and SKU', 'error');
      return;
    }

    const savedMedicine: Medicine = {
      ...(selectedMedicine ?? {
        id: `new-${Date.now()}`,
        stockLevel: 0,
        capacity: 100,
        expiryDate: new Date().toISOString().slice(0, 10),
        status: 'Active',
      }),
      name,
      sku,
      category: String(formData.get('category') || 'General'),
      price: Number(formData.get('price') || 0),
      cost: Number(formData.get('cost') || 0),
      manufacturer: String(formData.get('manufacturer') || 'MediCore Labs'),
    };

    setMedicines((current) => {
      if (selectedMedicine) {
        return current.map((medicine) => (medicine.id === selectedMedicine.id ? savedMedicine : medicine));
      }
      return [savedMedicine, ...current];
    });

    showToast(selectedMedicine ? 'Medicine updated successfully' : 'Medicine added successfully', 'success');
    setIsFormOpen(false);
    setSelectedMedicine(null);
  };

  const handleDelete = async () => {
    if (!selectedMedicine) return;
    try {
      await medicineService.delete(selectedMedicine.id);
      showToast('Medicine deleted successfully', 'success');
      setIsDeleteModalOpen(false);
      loadData();
    } catch (error) {
      showToast('Failed to delete medicine', 'error');
    }
  };

  return (
    <div className="p-6 space-y-6 bg-background min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-headline-lg font-bold text-on-surface">Medicines</h1>
          <p className="text-on-surface-variant text-body-md mt-1">Manage product catalog and master data.</p>
        </div>
        <Button leftIcon={<Icons.Add size={20} />} onClick={handleAddEdit} className="shadow-lg shadow-primary/20">
          Add Medicine
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <Card className="flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-primary-container text-on-primary-container rounded-xl"><Icons.Medication size={24} /></div>
          <div>
            <p className="text-label-md text-on-surface-variant">Total Items</p>
            <p className="text-headline-md font-bold text-on-surface">{stats.total}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 hover:shadow-md transition-shadow border-l-4 border-error">
          <div className="p-3 bg-error-container text-on-error-container rounded-xl"><Icons.AlertTriangle size={24} /></div>
          <div>
            <p className="text-label-md text-on-surface-variant">Low Stock</p>
            <p className="text-headline-md font-bold text-error">{stats.lowStock}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 hover:shadow-md transition-shadow border-l-4 border-[#835400]">
          <div className="p-3 bg-[#ffedb5] text-[#835400] rounded-xl"><Icons.Info size={24} /></div>
          <div>
            <p className="text-label-md text-on-surface-variant">Expired</p>
            <p className="text-headline-md font-bold text-[#835400]">{stats.expired}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-[#b8f5d0] text-[#0a4724] rounded-xl"><Icons.Check size={24} /></div>
          <div>
            <p className="text-label-md text-on-surface-variant">Active</p>
            <p className="text-headline-md font-bold text-on-surface">{stats.active}</p>
          </div>
        </Card>
      </div>

      <Card className="animate-fade-in-up">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 max-w-md">
            <Input 
              placeholder="Search by name, SKU..." 
              leftIcon={<Icons.Search size={20} />} 
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" leftIcon={<Icons.Filter size={20} />} onClick={handleFilterMedicines}>Filter: {filterMode === 'all' ? 'All' : filterMode === 'low-stock' ? 'Low Stock' : filterMode === 'expiring' ? 'Expiring' : 'Active'}</Button>
          <Button variant="outline" leftIcon={<Icons.Download size={20} />} onClick={handleExportMedicines}>Export</Button>
        </div>

        <Table
          isLoading={loading}
          data={filteredMedicines}
          keyExtractor={item => item.id}
          columns={[
            {
              header: 'Product Details',
              accessor: m => (
                <div>
                  <p className="font-semibold text-on-surface">{m.name}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">SKU: {m.sku} | {m.manufacturer}</p>
                </div>
              )
            },
            {
              header: 'Category',
              accessor: m => <Badge variant="outline">{m.category}</Badge>
            },
            {
              header: 'Price',
              accessor: m => <span className="font-medium">{formatCurrency(m.price)}</span>
            },
            {
              header: 'Stock Level',
              accessor: m => {
                const percent = Math.min((m.stockLevel / m.capacity) * 100, 100);
                const isLow = m.stockLevel <= 20;
                return (
                  <div className="w-32">
                    <div className="flex justify-between text-xs mb-1">
                      <span>{m.stockLevel} units</span>
                      <span className="text-on-surface-variant">{Math.round(percent)}%</span>
                    </div>
                    <div className="w-full bg-surface-variant rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full ${isLow ? 'bg-error' : 'bg-primary'}`} style={{ width: `${percent}%` }}></div>
                    </div>
                  </div>
                );
              }
            },
            {
              header: 'Expiry',
              accessor: m => {
                const isExpired = new Date(m.expiryDate) < new Date();
                return <Badge variant={isExpired ? 'error' : 'default'}>{formatDate(m.expiryDate)}</Badge>;
              }
            },
            {
              header: 'Status',
              accessor: m => (
                <Badge variant={m.status === 'Active' ? 'success' : m.status === 'Low Stock' ? 'warning' : 'error'}>
                  {m.status}
                </Badge>
              )
            },
            {
              header: 'Actions',
              accessor: m => (
                <div className="flex gap-2">
                  <button onClick={() => { setSelectedMedicine(m); setIsFormOpen(true); }} className="p-1.5 text-primary hover:bg-primary-container rounded transition-colors">
                    <Icons.Edit size={18} />
                  </button>
                  <button onClick={() => { setSelectedMedicine(m); setIsDeleteModalOpen(true); }} className="p-1.5 text-error hover:bg-error-container rounded transition-colors">
                    <Icons.Delete size={18} />
                  </button>
                </div>
              )
            }
          ]}
        />
      </Card>

      <SlideOver
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={selectedMedicine ? 'Edit Medicine' : 'Add New Medicine'}
      >
        <form onSubmit={handleSaveMedicine} className="space-y-4">
          <Input name="name" label="Medicine Name" defaultValue={selectedMedicine?.name} required />
          <div className="grid grid-cols-2 gap-4">
            <Input name="sku" label="SKU" defaultValue={selectedMedicine?.sku} required />
            <div className="space-y-1">
              <label className="block text-label-md text-on-surface">Category</label>
              <select name="category" className="w-full rounded-xl border border-outline-variant px-3 py-2 text-body-md bg-surface-container-lowest focus:ring-primary focus:border-primary focus:outline-none">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input name="price" label="Unit Price ($)" type="number" step="0.01" defaultValue={selectedMedicine?.price} required />
            <Input name="cost" label="Cost Price ($)" type="number" step="0.01" defaultValue={selectedMedicine?.cost} required />
          </div>
          <Input name="manufacturer" label="Manufacturer" defaultValue={selectedMedicine?.manufacturer} required />
          
          <label className="flex items-center gap-2 mt-4 cursor-pointer p-3 bg-surface-container rounded-xl border border-outline-variant hover:bg-surface-container-high transition-colors">
            <input name="requiresPrescription" type="checkbox" className="rounded text-primary focus:ring-primary w-4 h-4 border-outline-variant" />
            <div className="flex-1">
              <p className="text-label-md">Requires Prescription</p>
              <p className="text-body-sm text-on-surface-variant">Check if this medication needs a valid Rx</p>
            </div>
          </label>
          
          <div className="pt-6 border-t border-outline-variant flex justify-end gap-3 mt-6">
            <Button variant="ghost" type="button" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button type="submit">Save Medicine</Button>
          </div>
        </form>
      </SlideOver>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Medicine"
      >
        <div className="text-center py-4">
          <div className="w-12 h-12 rounded-full bg-error-container text-error flex items-center justify-center mx-auto mb-4">
            <Icons.AlertTriangle size={24} />
          </div>
          <h3 className="text-title-md font-bold mb-2">Are you sure?</h3>
          <p className="text-body-md text-on-surface-variant mb-6">
            Do you really want to delete <strong>{selectedMedicine?.name}</strong>? This action cannot be undone.
          </p>
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete Permanently</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
