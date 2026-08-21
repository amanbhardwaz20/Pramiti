import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { User, Settings, Shield, HelpCircle, LogOut, X } from 'lucide-react';
import { supabase } from '../config/supabaseClient';
import PreferencesModal from './PreferencesModal';

export default function UserProfilePopover({ user, onClose, onLogout, onModalOpenChange }) {
  const [activeModal, setActiveModalState] = useState(null);

  const setActiveModal = (modal) => {
    setActiveModalState(modal);
    if (onModalOpenChange) {
      onModalOpenChange(modal !== null);
    }
  };

  const userEmail = user?.email || 'amankumarmishra341@gmail.com';
  const userName = user?.user_metadata?.full_name || userEmail.split('@')[0] || 'Aman Mishra';
  
  const isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || 
                       user?.app_metadata?.role === 'super_admin' || 
                       user?.user_metadata?.role === 'super_admin' ||
                       user?.role === 'super_admin';

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('Sign out error:', e);
    }
    onLogout && onLogout();
  };

  const handleCloseModal = () => {
    setActiveModal(null);
  };

  return (
    <>
      {/* Popover Dropdown Container */}
      <div className="absolute bottom-[110%] left-0 right-0 w-full z-50 bg-[#0E0E12]/95 border border-white/10 rounded-2xl p-2.5 shadow-2xl text-neutral-200 backdrop-blur-2xl animate-mask-reveal">
        <div className="px-2 py-1.5 border-b border-white/[0.08] mb-2 min-w-0">
          <div className="text-xs font-bold text-white truncate">{userName}</div>
          <div className="text-[10px] text-neutral-400 font-mono-code truncate block" title={userEmail}>{userEmail}</div>
        </div>

        <div className="space-y-0.5 text-xs">
          <button
            onClick={() => setActiveModal('settings')}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-white/[0.06] text-neutral-300 hover:text-white transition-colors cursor-pointer text-left font-medium min-w-0"
          >
            <Settings className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span className="truncate">Settings & Preferences</span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => {
                if (onModalOpenChange) onModalOpenChange('admin');
                onClose && onClose();
              }}
              className="w-full flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white transition-colors border border-white/[0.08] cursor-pointer min-w-0 font-medium"
            >
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-semibold text-xs truncate">Admin Console</span>
              </div>
              <span className="text-[9px] font-mono-code font-bold px-1.5 py-0.5 rounded bg-white text-[#050507] shrink-0 whitespace-nowrap">
                Super Admin
              </span>
            </button>
          )}

          <button
            onClick={() => setActiveModal('help')}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-white/[0.06] text-neutral-300 hover:text-white transition-colors cursor-pointer text-left font-medium min-w-0"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">Help & Shortcuts</span>
          </button>
        </div>

        <div className="border-t border-white/[0.08] mt-1.5 pt-1.5">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 transition-colors text-xs font-semibold cursor-pointer text-left min-w-0"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Log out</span>
          </button>
        </div>
      </div>

      {/* Settings Modal Portal */}
      {activeModal === 'settings' && (
        <PreferencesModal
          onClose={handleCloseModal}
          onSave={() => handleCloseModal()}
        />
      )}

      {/* Help & Keyboard Shortcuts Modal Portal */}
      {activeModal === 'help' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-mask-reveal"
          onClick={handleCloseModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#0E0E12] border border-white/10 rounded-2xl p-6 shadow-2xl text-white backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm text-white">Keyboard Shortcuts & Commands</h3>
              </div>
              <button onClick={handleCloseModal} className="text-neutral-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                <span className="text-neutral-300">New Chat Thread</span>
                <kbd className="px-2 py-0.5 rounded bg-white/[0.08] font-mono-code text-[11px] text-white border border-white/10">Ctrl + N</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                <span className="text-neutral-300">Send Prompt</span>
                <kbd className="px-2 py-0.5 rounded bg-white/[0.08] font-mono-code text-[11px] text-white border border-white/10">Enter</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                <span className="text-neutral-300">New Line in Prompt</span>
                <kbd className="px-2 py-0.5 rounded bg-white/[0.08] font-mono-code text-[11px] text-white border border-white/10">Shift + Enter</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                <span className="text-neutral-300">Multi-Model Failover</span>
                <span className="text-emerald-400 font-mono-code text-[11px]">Automatic (15s)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
