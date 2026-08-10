import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import AdminConsole from './AdminConsole';

export default function AdminConsoleModal({ user, onClose }) {
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
      className="fixed inset-0 bg-black/85 backdrop-blur-md z-[100] flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
    >
      <div
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl h-[90vh] bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl shadow-2xl flex flex-col overflow-hidden relative text-white"
      >
        {/* Close Button Header Strip */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border-color)] bg-[var(--bg-card)] text-white">
          <div className="flex items-center gap-2">
            <img src="/pramiti-logo.png" alt="Pramiti Logo" className="w-5 h-5 rounded-lg object-cover shadow-sm border border-[var(--border-color)]" />
            <span className="text-xs font-bold text-white tracking-tight">Pramiti Super Admin Console</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--secondary-bg)] text-white transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close Admin Console"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Console Body */}
        <AdminConsole user={user} />
      </div>
    </div>,
    document.body
  );
}
