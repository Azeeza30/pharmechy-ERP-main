import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { SlideOver } from '../components/ui/SlideOver';
import { Table } from '../components/ui/Table';
import { Icons } from '../components/ui/Icons';
import { useToast } from '../contexts/ToastContext';
export default function Suppliers() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    status: 'Active'
  });
  
  const { showToast } = useToast();

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => {
    fetchSuppliers();
  }, [debouncedSearch]);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      // Mock fetch
      const data = [
        { id: '1', name: 'PharmaCorp', contactName: 'John Doe', email: 'john@pharmacorp.com', phone: '123-456-7890', address: '123 Main St', city: 'New York', status: 'Active', totalOrders: 42 },
        { id: '2', name: 'MedSupply Inc', contactName: 'Jane Smith', email: 'jane@medsupply.com', phone: '987-654-3210', address: '456 Oak Ave', city: 'Boston', status: 'Inactive', totalOrders: 15 },
      ];
      setSuppliers(data.filter(s => s.name.toLowerCase().includes(debouncedSearch.toLowerCase())));
    } catch (error) {
      showToast('Failed to fetch suppliers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSlideOver = (supplier: any = null) => {
    if (supplier) {
      setSelectedSupplier(supplier);
      setFormData({
        name: supplier.name,
        contactName: supplier.contactName,
        email: supplier.email,
        phone: supplier.phone,
        address: supplier.address || '',
        city: supplier.city || '',
        status: supplier.status,
      });
    } else {
      setSelectedSupplier(null);
      setFormData({ name: '', contactName: '', email: '', phone: '', address: '', city: '', status: 'Active' });
    }
    setIsSlideOverOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // await supplierService.save(formData);
      showToast(selectedSupplier ? 'Supplier updated successfully' : 'Supplier added successfully', 'success');
      setIsSlideOverOpen(false);
      fetchSuppliers();
    } catch (error) {
      showToast('Failed to save supplier', 'error');
    }
  };

  const handleDeleteClick = (supplier: any) => {
    setSelectedSupplier(supplier);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      // await supplierService.delete(selectedSupplier.id);
      showToast('Supplier deleted successfully', 'success');
      setIsDeleteModalOpen(false);
      fetchSuppliers();
    } catch (error) {
      showToast('Failed to delete supplier', 'error');
    }
  };

  const columns = [
    { header: 'Company Name', accessor: 'name' as const },
    { header: 'Contact Person', accessor: 'contactName' as const },
    { header: 'Email', accessor: 'email' as const },
    { header: 'Phone', accessor: 'phone' as const },
    { 
      header: 'Status', 
      accessor: (row: any) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'error'}>
          {row.status}
        </Badge>
      )
    },
    { header: 'Total Orders', accessor: 'totalOrders' as const },
    {
      header: 'Actions',
      accessor: (row: any) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleOpenSlideOver(row)}>
            <Icons.Edit size={16} />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(row)} className="text-error hover:text-error hover:bg-error-container">
            <Icons.Delete size={16} />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-headline-lg font-bold text-on-surface">Supplier Management</h1>
          <p className="text-body-md text-on-surface-variant mt-1">Manage your pharmacy's suppliers and vendors</p>
        </div>
        <Button leftIcon={<Icons.Add size={20} />} onClick={() => handleOpenSlideOver()}>
          Add Supplier
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-primary-container/20 border border-primary/10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary rounded-xl text-on-primary">
              <Icons.Suppliers size={24} />
            </div>
            <div>
              <p className="text-label-md text-on-surface-variant">Total Suppliers</p>
              <h3 className="text-headline-md font-bold text-on-surface">{suppliers.length}</h3>
            </div>
          </div>
        </Card>
        <Card className="bg-success/10 border border-success/20">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#10b981] rounded-xl text-white">
              <Icons.Check size={24} />
            </div>
            <div>
              <p className="text-label-md text-on-surface-variant">Active</p>
              <h3 className="text-headline-md font-bold text-on-surface">{suppliers.filter(s => s.status === 'Active').length}</h3>
            </div>
          </div>
        </Card>
        <Card className="bg-error-container/30 border border-error/10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-error rounded-xl text-on-error">
              <Icons.Close size={24} />
            </div>
            <div>
              <p className="text-label-md text-on-surface-variant">Inactive</p>
              <h3 className="text-headline-md font-bold text-on-surface">{suppliers.filter(s => s.status === 'Inactive').length}</h3>
            </div>
          </div>
        </Card>
        <Card className="bg-secondary-container/30 border border-secondary/10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-secondary rounded-xl text-on-secondary">
              <Icons.Purchases size={24} />
            </div>
            <div>
              <p className="text-label-md text-on-surface-variant">Total Orders</p>
              <h3 className="text-headline-md font-bold text-on-surface">
                {suppliers.reduce((acc, curr) => acc + (curr.totalOrders || 0), 0)}
              </h3>
            </div>
          </div>
        </Card>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="p-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
          <div className="w-full max-w-md">
            <Input 
              placeholder="Search suppliers..." 
              leftIcon={<Icons.Search size={20} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <Table
          data={suppliers}
          columns={columns}
          keyExtractor={(item) => item.id}
          isLoading={loading}
        />
      </Card>

      <SlideOver 
        isOpen={isSlideOverOpen} 
        onClose={() => setIsSlideOverOpen(false)}
        title={selectedSupplier ? 'Edit Supplier' : 'Add New Supplier'}
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="space-y-4 flex-1">
            <Input 
              label="Company Name" 
              required 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
            <Input 
              label="Contact Person" 
              required 
              value={formData.contactName}
              onChange={(e) => setFormData({...formData, contactName: e.target.value})}
            />
            <Input 
              label="Email" 
              type="email" 
              required 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
            <Input 
              label="Phone" 
              required 
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
            <Input 
              label="Address" 
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
            />
            <Input 
              label="City" 
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
            />
            <div>
              <label className="block text-label-md text-on-surface mb-1">Status</label>
              <select 
                className="block w-full rounded-xl border border-outline-variant px-3 py-2 text-body-md bg-surface-container-lowest transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="pt-6 mt-6 border-t border-outline-variant flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => setIsSlideOverOpen(false)}>Cancel</Button>
            <Button type="submit">Save Supplier</Button>
          </div>
        </form>
      </SlideOver>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 text-error">
            <div className="p-3 bg-error-container rounded-full">
              <Icons.AlertTriangle size={24} />
            </div>
            <p className="text-body-lg font-medium text-on-surface">
              Are you sure you want to delete {selectedSupplier?.name}?
            </p>
          </div>
          <p className="text-body-md text-on-surface-variant">
            This action cannot be undone. This will permanently remove the supplier and all associated data.
          </p>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleConfirmDelete}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
