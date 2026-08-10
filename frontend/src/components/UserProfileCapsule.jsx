import React, { useState, useRef, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import UserProfilePopover from './UserProfilePopover';

export default function UserProfileCapsule({ user, onLogout, onModalOpenChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const capsuleRef = useRef(null);

  const userEmail = user?.email || '';
  const userName = user?.user_metadata?.full_name || userEmail.split('@')[0] || 'User';
  const isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || user?.role === 'super_admin' || user?.app_metadata?.role === 'super_admin';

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
        className="w-full bg-[#090D16]/90 border border-[#334155] rounded-xl p-3 hover:border-[#6366F1]/50 transition-all flex items-center justify-between cursor-pointer group text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#6366F1] text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate group-hover:text-[#818CF8] transition-colors">
              {userName}
            </div>
            {isSuperAdmin && (
              <div className="text-[10px] text-[#818CF8] font-medium flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#818CF8]" />
                <span>● Super Admin</span>
              </div>
            )}
          </div>
        </div>
        <ChevronUp className={`w-4 h-4 text-[#CBD5E1] transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#818CF8]' : ''}`} />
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
