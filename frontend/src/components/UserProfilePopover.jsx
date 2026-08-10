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
      <div className="absolute bottom-[110%] left-0 w-64 max-w-[240px] z-50 bg-white border border-[#D82B6B]/30 rounded-2xl p-3 shadow-2xl text-[#1F2937]">
        <div className="px-1 py-1 border-b border-[#FDE8E8] mb-2 min-w-0">
          <div className="text-sm font-semibold text-[#1F2937] truncate max-w-[170px]">{userName}</div>
          <div className="text-xs text-gray-500 truncate max-w-[170px]">{userEmail}</div>
        </div>

        <div className="space-y-0.5 text-xs">
          <button
            onClick={() => setActiveModal('profile')}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#FFF5F5] text-[#1F2937] hover:text-[#9E0047] transition-colors cursor-pointer"
          >
            <User className="w-4 h-4 text-[#9E0047]" />
            <span>Profile & Account</span>
          </button>

          <button
            onClick={() => setActiveModal('settings')}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#FFF5F5] text-[#1F2937] hover:text-[#9E0047] transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-[#D82B6B]" />
            <span>Settings & Preferences</span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => {
                if (onModalOpenChange) onModalOpenChange('admin');
                onClose && onClose();
              }}
              className="w-full flex items-center justify-between gap-1.5 px-3 py-2 rounded-lg bg-[#FDE8E8] hover:bg-[#FCD5D5] text-[#9E0047] transition-colors border border-[#D82B6B]/30 cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Shield className="w-4 h-4 text-[#9E0047] shrink-0" />
                <span className="font-semibold truncate">Admin Console</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#9E0047] text-white border border-[#9E0047] shrink-0">
                Super Admin
              </span>
            </button>
          )}

          <button
            onClick={() => setActiveModal('help')}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#FFF5F5] text-[#1F2937] hover:text-[#9E0047] transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-amber-500" />
            <span>Help & Keyboard Shortcuts</span>
          </button>
        </div>

        <div className="border-t border-[#FDE8E8] mt-1.5 pt-1.5">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-rose-50 text-rose-600 transition-colors text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log out</span>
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

      {/* Other Info Modals */}
      {activeModal && activeModal !== 'admin' && activeModal !== 'settings' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
          className="fixed inset-0 bg-[#090D16]/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#111827] border border-[#334155] shadow-2xl p-6 relative text-[#F8FAFC]"
          >
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-[#94A3B8] hover:text-white p-1 rounded-lg hover:bg-[#1E293B] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile Modal */}
            {activeModal === 'profile' && (
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-[#6366F1] flex items-center justify-center text-white font-bold text-lg shadow-md shadow-[#6366F1]/30">
                    {userName.split(' ').map(n => n[0]).filter(Boolean).join('').substring(0, 2).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">{userName}</h3>
                    <p className="text-xs text-[#94A3B8]">{userEmail}</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs bg-[#1E293B] p-4 rounded-xl border border-[#334155]">
                  {isSuperAdmin && (
                    <div className="flex justify-between py-1 border-b border-[#334155]">
                      <span className="text-[#94A3B8]">Account Plan</span>
                      <span className="text-indigo-400 font-medium">Super Admin</span>
                    </div>
                  )}
                  <div className="flex justify-between py-1 border-b border-[#334155]">
                    <span className="text-[#94A3B8]">Provider Priority</span>
                    <span className="font-mono text-[#CBD5E1]">Groq ➔ Gemini ➔ OpenRouter</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#94A3B8]">Data Policy</span>
                    <span className="text-[#CBD5E1]">7-Day Auto Purge Active</span>
                  </div>
                </div>
              </div>
            )}

            {/* Help Modal */}
            {activeModal === 'help' && (
              <div>
                <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-400" /> Shortcuts & Guidance
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-[#1E293B] p-2.5 rounded-lg border border-[#334155]">
                    <span>New Chat Thread</span>
                    <kbd className="px-2 py-0.5 rounded bg-[#111827] border border-[#334155] text-[#CBD5E1] font-mono text-[10px]">
                      Ctrl + N
                    </kbd>
                  </div>
                  <div className="flex justify-between items-center bg-[#1E293B] p-2.5 rounded-lg border border-[#334155]">
                    <span>Send Message</span>
                    <kbd className="px-2 py-0.5 rounded bg-[#111827] border border-[#334155] text-[#CBD5E1] font-mono text-[10px]">
                      Enter
                    </kbd>
                  </div>
                  <div className="flex justify-between items-center bg-[#1E293B] p-2.5 rounded-lg border border-[#334155]">
                    <span>New Line in Prompt</span>
                    <kbd className="px-2 py-0.5 rounded bg-[#111827] border border-[#334155] text-[#CBD5E1] font-mono text-[10px]">
                      Shift + Enter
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
