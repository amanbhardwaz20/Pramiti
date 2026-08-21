import React, { useState, useRef, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import UserProfilePopover from './UserProfilePopover';

export default function UserProfileCapsule({ user, onLogout, onModalOpenChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const capsuleRef = useRef(null);

  const userEmail = user?.email || '';
  const userName = user?.user_metadata?.full_name || userEmail.split('@')[0] || 'User';
  const isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || user?.role === 'super_admin' || user?.app_metadata?.role === 'super_admin' || user?.user_metadata?.role === 'super_admin';

  const initials = userName
    .split(' ')
    .map(n => n[0])
    .filter(Boolean)
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'U';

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
        className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl p-2.5 hover:bg-white/[0.08] hover:border-white/15 transition-all flex items-center justify-between cursor-pointer group text-left shadow-sm text-white"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-white text-[#050507] font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate transition-colors">
              {userName}
            </div>
            {isSuperAdmin && (
              <div className="text-[9px] font-mono-code text-amber-400 font-semibold flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                <span>● Super Admin</span>
              </div>
            )}
          </div>
        </div>
        <ChevronUp className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-white' : ''}`} />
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
