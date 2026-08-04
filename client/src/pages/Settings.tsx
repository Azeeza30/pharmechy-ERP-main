import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { SlideOver } from '../components/ui/SlideOver';
import { Icons } from '../components/ui/Icons';
import { useToast } from '../contexts/ToastContext';
import { formatDateTime } from '../utils/formatters';
export default function Settings() {
  const [users, setUsers] = useState<any[]>([]);
  const [activityLog, setActivityLog] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingLog, setLoadingLog] = useState(true);
  
  const [isUserSlideOverOpen, setIsUserSlideOverOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  
  const [userForm, setUserForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'Pharmacist',
    phone: '',
    active: true
  });

  const { showToast } = useToast();

  useEffect(() => {
    fetchUsers();
    fetchActivityLog();
  }, []);

  const fetchUsers = () => {
    setLoadingUsers(true);
    setTimeout(() => {
      setUsers([
        { id: '1', name: 'Admin User', full_name: 'Admin User', email: 'admin@medicore.com', role: 'Administrator', active: true, is_active: true, phone: '+1-555-0101', lastLogin: '2023-10-05T08:30:00Z' },
        { id: '2', name: 'Jane Pharmacist', full_name: 'Jane Pharmacist', email: 'jane@medicore.com', role: 'Pharmacist', active: true, is_active: true, phone: '+1-555-0102', lastLogin: '2023-10-05T09:15:00Z' },
        { id: '3', name: 'Bob Inactive', full_name: 'Bob Inactive', email: 'bob@medicore.com', role: 'Pharmacist', active: false, is_active: false, phone: '+1-555-0103', lastLogin: '2023-09-20T14:20:00Z' },
      ]);
      setLoadingUsers(false);
    }, 500);
  };

  const fetchActivityLog = () => {
    setLoadingLog(true);
    setTimeout(() => {
      setActivityLog([
        { id: '1', date: '2023-10-05T10:30:00Z', user: 'Admin User', action: 'Created', entityType: 'Medicine', details: 'Added Paracetamol 500mg' },
        { id: '2', date: '2023-10-05T09:45:00Z', user: 'Jane Pharmacist', action: 'Updated', entityType: 'Sale', details: 'Completed Order #1002' },
        { id: '3', date: '2023-10-04T16:20:00Z', user: 'Admin User', action: 'Deleted', entityType: 'Supplier', details: 'Removed OldSupplier Inc' },
      ]);
      setLoadingLog(false);
    }, 600);
  };

  const openUserForm = (user: any = null) => {
    if (user) {
      setEditingUser(user);
      setUserForm({
        fullName: user.full_name,
        email: user.email,
        password: '', // Empty on edit
        role: user.role,
        phone: user.phone || '',
        active: user.is_active
      });
    } else {
      setEditingUser(null);
      setUserForm({ fullName: '', email: '', password: '', role: 'Pharmacist', phone: '', active: true });
    }
    setIsUserSlideOverOpen(true);
  };

  const saveUser = (e: React.FormEvent) => {
    e.preventDefault();

    const nextUser = {
      id: editingUser?.id ?? String(Date.now()),
      name: userForm.fullName,
      full_name: userForm.fullName,
      email: userForm.email,
      role: userForm.role,
      active: userForm.active,
      is_active: userForm.active,
      phone: userForm.phone,
      lastLogin: editingUser?.lastLogin ?? new Date().toISOString(),
    };

    setUsers((currentUsers) => {
      if (editingUser) {
        return currentUsers.map((user) => (user.id === editingUser.id ? nextUser : user));
      }
      return [nextUser, ...currentUsers];
    });

    showToast(editingUser ? 'User updated successfully' : 'User created successfully', 'success');
    setIsUserSlideOverOpen(false);
  };

  const toggleUserStatus = (id: string, currentStatus: boolean) => {
    setUsers((currentUsers) => currentUsers.map((user) => user.id === id ? { ...user, active: !currentStatus, is_active: !currentStatus } : user));
    showToast(`User marked as ${!currentStatus ? 'Active' : 'Inactive'}`, 'success');
  };

  const userColumns = [
    { header: 'Name', accessor: (row: any) => <span className="font-medium text-on-surface">{row.name}</span> },
    { header: 'Email', accessor: 'email' as const },
    { 
      header: 'Role', 
      accessor: (row: any) => (
        <Badge variant={row.role === 'Administrator' ? 'primary' : row.role === 'Pharmacist' ? 'secondary' : 'default'}>
          {row.role}
        </Badge>
      ) 
    },
    { 
      header: 'Status', 
      accessor: (row: any) => (
        <Badge variant={row.active ? 'success' : 'error'}>{row.active ? 'Active' : 'Inactive'}</Badge>
      ) 
    },
    { header: 'Last Login', accessor: (row: any) => row.lastLogin ? formatDateTime(row.lastLogin) : 'Never' },
    {
      header: 'Actions',
      accessor: (row: any) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => openUserForm(row)}>
            <Icons.Edit size={16} />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className={row.active ? 'text-error hover:text-error hover:bg-error-container' : 'text-success hover:text-success hover:bg-success/20'}
            onClick={() => toggleUserStatus(row.id, row.active)}
          >
            {row.active ? <Icons.Close size={16} /> : <Icons.Check size={16} />}
          </Button>
        </div>
      )
    }
  ];

  const logColumns = [
    { header: 'Date/Time', accessor: (row: any) => <span className="text-label-md">{formatDateTime(row.date)}</span> },
    { header: 'User', accessor: (row: any) => <span className="font-medium">{row.user}</span> },
    { 
      header: 'Action', 
      accessor: (row: any) => {
        const color = row.action === 'Created' ? 'text-success' : row.action === 'Deleted' ? 'text-error' : 'text-primary';
        return <span className={`font-semibold ${color}`}>{row.action}</span>;
      }
    },
    { header: 'Entity Type', accessor: (row: any) => <Badge variant="outline">{row.entityType}</Badge> },
    { header: 'Details', accessor: 'details' as const },
  ];

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h1 className="text-headline-lg font-bold text-on-surface">System Settings</h1>
        <p className="text-body-md text-on-surface-variant mt-1">Manage users, roles, and view system activity</p>
      </div>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-title-lg font-semibold text-on-surface flex items-center gap-2">
            <Icons.User size={24} className="text-primary" /> User Management
          </h2>
          <Button leftIcon={<Icons.Add size={20} />} onClick={() => openUserForm()}>Add User</Button>
        </div>
        <Card padding="none" className="overflow-hidden">
          <Table data={users} columns={userColumns} keyExtractor={item => item.id} isLoading={loadingUsers} />
        </Card>
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-title-lg font-semibold text-on-surface flex items-center gap-2">
            <Icons.Info size={24} className="text-primary" /> System Activity Log
          </h2>
          <Button variant="outline" leftIcon={<Icons.Download size={18} />} onClick={() => {
            const logText = activityLog.map((item) => `${item.date} | ${item.user} | ${item.action} | ${item.entityType} | ${item.details}`).join('\n');
            const blob = new Blob([logText], { type: 'text/plain;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'activity-log.txt';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            showToast('Activity log exported successfully', 'success');
          }}>Export Log</Button>
        </div>
        <Card padding="none" className="overflow-hidden">
          <Table data={activityLog} columns={logColumns} keyExtractor={item => item.id} isLoading={loadingLog} />
        </Card>
      </section>

      <SlideOver 
        isOpen={isUserSlideOverOpen} 
        onClose={() => setIsUserSlideOverOpen(false)}
        title={editingUser ? 'Edit User' : 'Add New User'}
      >
        <form onSubmit={saveUser} className="flex flex-col h-full">
          <div className="space-y-4 flex-1">
            <Input 
              label="Full Name" 
              required 
              value={userForm.fullName}
              onChange={e => setUserForm({...userForm, fullName: e.target.value})}
            />
            <Input 
              label="Email Address" 
              type="email" 
              required 
              value={userForm.email}
              onChange={e => setUserForm({...userForm, email: e.target.value})}
            />
            <Input 
              label={editingUser ? "Password (leave blank to keep current)" : "Password"} 
              type="password" 
              required={!editingUser}
              value={userForm.password}
              onChange={e => setUserForm({...userForm, password: e.target.value})}
            />
            <Input 
              label="Phone Number" 
              value={userForm.phone}
              onChange={e => setUserForm({...userForm, phone: e.target.value})}
            />
            <div>
              <label className="block text-label-md text-on-surface mb-1">System Role</label>
              <select 
                className="block w-full rounded-xl border border-outline-variant px-3 py-2 text-body-md bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:border-primary"
                value={userForm.role}
                onChange={e => setUserForm({...userForm, role: e.target.value})}
              >
                <option value="Administrator">Administrator</option>
                <option value="Pharmacist">Pharmacist</option>
                <option value="Supplier">Supplier Portal User</option>
              </select>
            </div>
            
            <div className="flex items-center gap-3 mt-6 p-4 bg-surface-container-low rounded-xl border border-outline-variant">
              <div className="flex-1">
                <p className="font-semibold text-on-surface">Account Status</p>
                <p className="text-body-sm text-on-surface-variant">Allow user to access the system</p>
              </div>
              <button 
                type="button"
                className={`w-12 h-6 rounded-full transition-colors relative ${userForm.active ? 'bg-primary' : 'bg-surface-variant'}`}
                onClick={() => setUserForm({...userForm, active: !userForm.active})}
              >
                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${userForm.active ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          </div>
          <div className="pt-6 mt-6 border-t border-outline-variant flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => setIsUserSlideOverOpen(false)}>Cancel</Button>
            <Button type="submit">{editingUser ? 'Update User' : 'Create User'}</Button>
          </div>
        </form>
      </SlideOver>
    </div>
  );
}
