import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { User, Settings, Shield, HelpCircle, LogOut, X } from 'lucide-react';
import { supabase } from '../config/supabaseClient';
import AdminConsoleModal from './admin/AdminConsoleModal';
import PreferencesModal from './PreferencesModal';

export default function UserProfilePopover({ user, onClose, onLogout, onModalOpenChange }) {
  const [activeModal, setActiveModalState] = useState(null); // 'profile' | 'settings' | 'admin' | 'help'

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
      <div className="absolute bottom-[110%] left-0 right-0 w-full z-50 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-3 shadow-2xl text-[var(--secondary-text)]">
        <div className="px-1 py-1 border-b border-[var(--border-color)] mb-2 min-w-0">
          <div className="text-sm font-bold text-[var(--secondary-text)] truncate">{userName}</div>
          <div className="text-[11px] text-[var(--secondary-text)] opacity-70 truncate block" title={userEmail}>{userEmail}</div>
        </div>

        <div className="space-y-0.5 text-xs">
          <button
            onClick={() => setActiveModal('profile')}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--secondary-bg)] text-[var(--secondary-text)] transition-colors cursor-pointer text-left font-medium min-w-0"
          >
            <User className="w-3.5 h-3.5 text-[var(--badge-text)] shrink-0" />
            <span className="truncate">Profile & Account</span>
          </button>

          <button
            onClick={() => setActiveModal('settings')}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--secondary-bg)] text-[var(--secondary-text)] transition-colors cursor-pointer text-left font-medium min-w-0"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--badge-text)] shrink-0" />
            <span className="truncate">Settings & Preferences</span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => {
                if (onModalOpenChange) onModalOpenChange('admin');
                onClose && onClose();
              }}
              className="w-full flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--badge-bg)] hover:bg-[var(--secondary-bg)] text-[var(--badge-text)] transition-colors border border-[var(--border-color)] cursor-pointer min-w-0 font-medium"
            >
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Shield className="w-3.5 h-3.5 text-[var(--badge-text)] shrink-0" />
                <span className="font-semibold text-xs truncate">Admin Console</span>
              </div>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--primary)] text-[var(--primary-text)] border border-[var(--primary-hover)] shrink-0 whitespace-nowrap">
                Super Admin
              </span>
            </button>
          )}

          <button
            onClick={() => setActiveModal('help')}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--secondary-bg)] text-[var(--secondary-text)] transition-colors cursor-pointer text-left font-medium min-w-0"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">Help & Keyboard Shortcuts</span>
          </button>
        </div>

        <div className="border-t border-[var(--border-color)] mt-1.5 pt-1.5">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 transition-colors text-xs font-semibold cursor-pointer text-left min-w-0"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Log out</span>
          </button>
        </div>
      </div>

      {/* Admin Console Modal Overlay */}
      {activeModal === 'admin' && (
        <AdminConsoleModal user={user} onClose={handleCloseModal} />
      )}

      {/* Interactive Preferences Modal Overlay */}
      {activeModal === 'settings' && (
        <PreferencesModal onClose={handleCloseModal} />
      )}

      {/* Other Info Modals (Profile & Help / Shortcuts) */}
      {activeModal && activeModal !== 'admin' && activeModal !== 'settings' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-2xl p-6 relative text-white"
          >
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-[var(--secondary-bg)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile & Account Modal */}
            {activeModal === 'profile' && (
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-[var(--primary)] text-[var(--primary-text)] flex items-center justify-center font-bold text-lg shadow-md">
                    {userName.split(' ').map(n => n[0]).filter(Boolean).join('').substring(0, 2).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">{userName}</h3>
                    <p className="text-xs text-gray-400">{userEmail}</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs bg-[var(--secondary-bg)] p-4 rounded-xl border border-[var(--border-color)] text-[var(--secondary-text)]">
                  {isSuperAdmin && (
                    <div className="flex justify-between py-1 border-b border-[var(--border-color)]">
                      <span className="opacity-70">Account Plan</span>
                      <span className="text-[var(--badge-text)] font-semibold">Super Admin</span>
                    </div>
                  )}
                  <div className="flex justify-between py-1 border-b border-[var(--border-color)]">
                    <span className="opacity-70">Provider Priority</span>
                    <span className="font-mono text-white font-medium">Groq ➔ Gemini ➔ OpenRouter</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="opacity-70">Data Policy</span>
                    <span className="text-white font-medium">7-Day Auto Purge Active</span>
                  </div>
                </div>
              </div>
            )}

            {/* Help & Keyboard Shortcuts Modal */}
            {activeModal === 'help' && (
              <div>
                <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-gray-300" /> Shortcuts & Guidance
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-[var(--secondary-bg)] p-2.5 rounded-lg border border-[var(--border-color)] text-[var(--secondary-text)]">
                    <span>New Chat Thread</span>
                    <kbd className="px-2 py-0.5 rounded bg-[var(--bg-root)] border border-[var(--border-color)] text-[var(--badge-text)] font-mono text-[10px] shadow-sm">
                      Ctrl + N
                    </kbd>
                  </div>
                  <div className="flex justify-between items-center bg-[var(--secondary-bg)] p-2.5 rounded-lg border border-[var(--border-color)] text-[var(--secondary-text)]">
                    <span>Send Message</span>
                    <kbd className="px-2 py-0.5 rounded bg-[var(--bg-root)] border border-[var(--border-color)] text-[var(--badge-text)] font-mono text-[10px] shadow-sm">
                      Enter
                    </kbd>
                  </div>
                  <div className="flex justify-between items-center bg-[var(--secondary-bg)] p-2.5 rounded-lg border border-[var(--border-color)] text-[var(--secondary-text)]">
                    <span>New Line in Prompt</span>
                    <kbd className="px-2 py-0.5 rounded bg-[var(--bg-root)] border border-[var(--border-color)] text-[var(--badge-text)] font-mono text-[10px] shadow-sm">
                      Shift + Enter
                    </kbd>
                  </div>
                  <div className="flex justify-between items-center bg-[var(--secondary-bg)] p-2.5 rounded-lg border border-indigo-500/30 text-[var(--secondary-text)]">
                    <span className="flex items-center gap-1.5 text-indigo-300 font-medium">Generate AI Image</span>
                    <kbd className="px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-mono text-[10px] shadow-sm font-bold">
                      /image &lt;prompt&gt;
                    </kbd>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
