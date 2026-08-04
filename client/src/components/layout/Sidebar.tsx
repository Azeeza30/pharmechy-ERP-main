import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Icons } from '../ui/Icons';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const role = user?.role;

  const getNavItems = () => {
    const items = [
      { name: 'Dashboard', path: '/dashboard', icon: Icons.Dashboard, roles: ['ADMIN', 'STAFF'] },
      { name: 'Medicines', path: '/medicines', icon: Icons.Medication, roles: ['ADMIN', 'STAFF'] },
      { name: 'Inventory', path: '/inventory', icon: Icons.Inventory, roles: ['ADMIN', 'STAFF'], badge: 3 },
      { name: 'Sales (POS)', path: '/sales', icon: Icons.Sales, roles: ['ADMIN', 'STAFF'] },
      { name: 'Suppliers', path: '/suppliers', icon: Icons.Suppliers, roles: ['ADMIN'] },
      { name: 'Purchases', path: '/purchases', icon: Icons.Purchases, roles: ['ADMIN'], badge: 1 },
      { name: 'Reports', path: '/reports', icon: Icons.Reports, roles: ['ADMIN'] },
      { name: 'Portal', path: '/supplier-portal', icon: Icons.Suppliers, roles: ['SUPPLIER'] },
    ];

    return items.filter(item => role && item.roles.includes(role));
  };

  return (
    <aside 
      className={`fixed inset-y-0 left-0 z-20 flex flex-col bg-surface border-r border-outline-variant transition-all duration-300 ${
        collapsed ? 'w-[72px]' : 'w-[280px]'
      }`}
    >
      <div className="flex items-center h-16 px-4 border-b border-outline-variant">
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-surface-variant text-on-surface transition-colors"
        >
          <Icons.Menu size={24} />
        </button>
        {!collapsed && (
          <div className="ml-3 font-bold text-lg text-primary truncate">
            MediCore ERP
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {getNavItems().map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-lg transition-colors group relative ${
                  isActive
                    ? 'bg-primary-container/10 text-primary border-r-4 border-primary'
                    : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
                }`
              }
            >
              <item.icon size={22} className="flex-shrink-0" />
              {!collapsed && (
                <span className="ml-3 text-body-md font-medium whitespace-nowrap">
                  {item.name}
                </span>
              )}
              {item.badge && !collapsed && (
                <span className="ml-auto bg-error text-on-error text-xs font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
              {item.badge && collapsed && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full"></span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-outline-variant space-y-2">
        {role === 'ADMIN' && (
          <button
            type="button"
            onClick={() => {
              navigate('/purchases');
              showToast('Opening purchase order workflow', 'info');
            }}
            className={`w-full flex items-center justify-center bg-primary text-on-primary py-2.5 rounded-xl hover:bg-primary-container hover:text-on-primary-container transition-colors ${collapsed ? 'px-0' : 'px-4'}`}
          >
            <Icons.Add size={20} />
            {!collapsed && <span className="ml-2 font-medium">New Order</span>}
          </button>
        )}
        
        {role === 'ADMIN' && (
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-container/10 text-primary border-r-4 border-primary'
                  : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
              }`
            }
          >
            <Icons.Settings size={22} className="flex-shrink-0" />
            {!collapsed && <span className="ml-3 font-medium">Settings</span>}
          </NavLink>
        )}
      </div>
    </aside>
  );
};
