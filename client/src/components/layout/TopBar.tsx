import React from 'react';
import { Icons } from '../ui/Icons';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';

interface TopBarProps {
  collapsed: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({ collapsed }) => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  return (
    <header 
      className={`fixed top-0 right-0 z-10 h-16 bg-surface/90 backdrop-blur-md border-b border-outline-variant transition-all duration-300 flex items-center justify-between px-6 ${
        collapsed ? 'left-[72px]' : 'left-[280px]'
      }`}
    >
      <div className="flex items-center flex-1">
        <div className="relative w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icons.Search className="h-5 w-5 text-outline" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-outline-variant rounded-full bg-surface-container-lowest text-body-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
            placeholder="Search everything..."
          />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button
          type="button"
          onClick={() => showToast('No new notifications', 'info')}
          className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-variant rounded-full transition-colors"
        >
          <Icons.Notifications size={24} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full ring-2 ring-surface"></span>
        </button>

        <div className="flex items-center space-x-3 pl-4 border-l border-outline-variant">
          <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container font-bold">
            {user?.full_name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="hidden md:block text-sm">
            <div className="font-medium text-on-surface">{user?.full_name}</div>
            <div className="text-on-surface-variant text-xs">{user?.role}</div>
          </div>
          <button 
            onClick={logout}
            className="p-1.5 text-outline hover:text-error hover:bg-error-container rounded-full transition-colors ml-2"
            title="Log out"
          >
            <Icons.Logout size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};
