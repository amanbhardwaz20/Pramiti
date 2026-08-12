import React, { useState, useRef, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import UserProfilePopover from './UserProfilePopover';

export default function UserProfileCapsule({ user, onLogout, onModalOpenChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const capsuleRef = useRef(null);

  const userEmail = user?.email || '';
  const userName = user?.user_metadata?.full_name || userEmail.split('@')[0] || 'User';
  const isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || user?.role === 'super_admin' || user?.app_metadata?.role === 'super_admin' || user?.user_metadata?.role === 'super_admin';
  const isAdmin = user?.role === 'admin' || user?.user_metadata?.role === 'admin' || user?.app_metadata?.role === 'admin';

  const initials = userName
    .split(' ')
    .map(n => n[0])
    .filter(Boolean)
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'U';

  // Click-outside listener to automatically dismiss profile popover
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        event.target.closest('[role="dialog"]') ||
        event.target.closest('.fixed.inset-0') ||
        event.target.closest('.fixed.z-\\[100\\]')
      ) {
        return;
      }
      if (capsuleRef.current && !capsuleRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={capsuleRef} className="relative w-full">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-[var(--profile-bg,var(--secondary-bg))] border border-[var(--profile-border,var(--border-color))] rounded-xl p-3 hover:border-[var(--primary-hover)] transition-all flex items-center justify-between cursor-pointer group text-left shadow-sm text-[var(--profile-name,var(--text-primary,#ffffff))]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-[var(--primary-text)] font-bold text-xs flex items-center justify-center flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[var(--profile-name,var(--text-primary,#ffffff))] truncate transition-colors">
              {userName}
            </div>
            {isSuperAdmin ? (
              <div className="text-[10px] text-[var(--profile-role,var(--text-secondary,#475569))] font-semibold flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse" />
                <span>● Super Admin</span>
              </div>
            ) : isAdmin ? (
              <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>● Admin Moderator</span>
              </div>
            ) : null}
          </div>
        </div>
        <ChevronUp className={`w-4 h-4 text-[var(--text-muted,gray-300)] transition-transform duration-200 ${isOpen ? 'rotate-180 text-[var(--primary-hover)]' : ''}`} />
      </button>

      {isOpen && (
        <UserProfilePopover
          user={user}
          onClose={() => setIsOpen(false)}
          onLogout={onLogout}
          onModalOpenChange={onModalOpenChange}
        />
      )}
    </div>
  );
}
