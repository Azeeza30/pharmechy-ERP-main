import React from 'react';
import { useToast } from '../../contexts/ToastContext';
import { Icons } from './Icons';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-20 right-6 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            animate-slide-in-right flex items-center p-4 rounded-xl shadow-lg border min-w-[300px]
            ${toast.type === 'success' ? 'bg-surface border-[#b8f5d0] text-on-surface' : ''}
            ${toast.type === 'error' ? 'bg-error-container border-error text-on-error-container' : ''}
            ${toast.type === 'info' ? 'bg-surface border-primary-container text-on-surface' : ''}
            ${toast.type === 'warning' ? 'bg-[#ffedb5] border-[#fdb244] text-[#5c4900]' : ''}
          `}
        >
          <div className="flex-shrink-0 mr-3">
            {toast.type === 'success' && <Icons.Check className="text-[#0a4724]" />}
            {toast.type === 'error' && <Icons.AlertTriangle className="text-error" />}
            {toast.type === 'info' && <Icons.Info className="text-primary" />}
            {toast.type === 'warning' && <Icons.AlertTriangle className="text-[#5c4900]" />}
          </div>
          <p className="flex-1 text-body-sm font-medium">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="ml-4 flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity"
          >
            <Icons.Close size={18} />
          </button>
        </div>
      ))}
    </div>
  );
};
