import React, { useEffect } from 'react';
import { Icons } from './Icons';

interface SlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const SlideOver: React.FC<SlideOverProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-on-background/30 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-surface h-full shadow-2xl animate-slide-in-right flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface-container-low">
          <h2 className="text-headline-md">{title}</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full text-on-surface-variant hover:bg-surface-variant transition-colors"
          >
            <Icons.Close size={24} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};
