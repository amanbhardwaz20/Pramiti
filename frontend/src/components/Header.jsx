import React, { useState, useRef, useEffect } from 'react';
import { 
  ChevronDown, Sparkles, Code, Bot, FileText, Cpu, Check, 
  Menu, UserX, Crown, Compass, Plus, SlidersHorizontal,
  User, LogOut, Shield, Settings, HelpCircle
} from 'lucide-react';
import { useChatContext } from '../context/ChatContext';

export default function Header({
  activePersona: propPersona,
  onSelectPersona: propOnSelectPersona,
  activeModel: propModel,
  onSelectModel: propOnSelectModel,
  onToggleSidebar,
  onNewThread,
  onOpenPreferences,
  onOpenAdmin,
  user,
  onLogout,
  currentView = 'chat',
  isModalOpen = false
}) {
  const chatCtx = useChatContext();

  const [personaOpen, setPersonaOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const personaRef = useRef(null);
  const modelRef = useRef(null);
  const profileRef = useRef(null);

  const showChatSelectors = currentView === 'chat' && !isModalOpen;

  const activePersona = propPersona || chatCtx.activePersona || 'female_assistant';
  const activeModel = propModel || chatCtx.activeModel || 'google/gemini-3.6-flash';

  const userEmail = user?.email || 'User';
  const userName = user?.user_metadata?.full_name || userEmail.split('@')[0] || 'Explorer';
  const isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || user?.role === 'super_admin';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        e.target.closest('[role="dialog"]') ||
        e.target.closest('.fixed.inset-0') ||
        e.target.closest('.fixed.z-\\[100\\]')
      ) {
        return;
      }
      if (personaRef.current && !personaRef.current.contains(e.target)) {
        setPersonaOpen(false);
      }
      if (modelRef.current && !modelRef.current.contains(e.target)) {
        setModelOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectPersona = (id) => {
    if (chatCtx.setActivePersona) {
      chatCtx.setActivePersona(id);
    } else {
      if (propOnSelectPersona) propOnSelectPersona(id);
      try {
        localStorage.setItem('pramiti_active_persona', id);
      } catch (e) {
        console.warn('LocalStorage persona save error:', e);
      }
    }
    setPersonaOpen(false);
  };

  const handleSelectModel = (id) => {
    if (chatCtx.setActiveModel) {
      chatCtx.setActiveModel(id, true);
    } else {
      if (propOnSelectModel) propOnSelectModel(id);
      try {
        localStorage.setItem('pramiti_active_model', id);
      } catch (e) {
        console.warn('LocalStorage model save error:', e);
      }
    }
    setPersonaOpen(false);
    setModelOpen(false);
  };

  const personas = [
    {
      id: 'female_assistant',
      label: 'Female Assistant (Pramiti)',
      icon: Sparkles,
      avatar: '🌸',
      desc: 'Warm, witty Hinglish companion.'
    },
    {
      id: 'coding_specialist',
      label: 'Coding Specialist',
      icon: Code,
      avatar: '💻',
      desc: 'Principal engineer architecture & clean code.'
    },
    {
      id: 'general_assistant',
      label: 'General Assistant',
      icon: Bot,
      avatar: '🤖',
      desc: 'Objective, clear everyday assistant.'
    },
    {
      id: 'nobody',
      label: 'Nobody',
      icon: UserX,
      avatar: '😏',
      desc: 'Dry, sarcastic Indian teenager replica.'
    },
    {
      id: 'executive_brief',
      label: 'Executive Brief',
      icon: FileText,
      avatar: '📊',
      desc: 'Fact-dense bulleted executive summaries.'
    }
  ];

  const models = [
    { id: 'google/gemini-3.6-flash', label: 'Gemini 3.6 Flash', badgeLabel: 'Gemini 3.6 Flash', tag: 'Primary Vision/Text' },
    { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Groq: Llama 3.3 70B', badgeLabel: 'Llama 3.3 70B', tag: 'Fast Sub-second' },
    { id: 'google/gemini-3.1-pro', label: 'Gemini 3.1 Pro', badgeLabel: 'Gemini 3.1 Pro', tag: 'Deep Reasoning' },
    { id: 'openrouter/auto', label: 'OpenRouter Auto', badgeLabel: 'OpenRouter Auto', tag: 'Failover' }
  ];

  const currentPersona = personas.find(p => p.id === activePersona || (p.id.startsWith('female') && (activePersona || '').startsWith('female'))) || personas[0];
  const currentModel = models.find(m => m.id === activeModel || (m.id.includes('gemini-3.6') && (activeModel || '').includes('gemini-3.6')) || (m.id.includes('llama') && (activeModel || '').includes('llama'))) || models[0];

  return (
    <header className="h-16 bg-[var(--bg-root)]/80 backdrop-blur-2xl border-b border-white/[0.08] text-[var(--text-primary)] w-full flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 shrink-0 z-30 select-none relative transition-colors duration-200" role="banner">
      {/* Left: Sessions & Prominent + New Chat Button */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-violet-500/40 text-neutral-200 hover:text-white transition-all cursor-pointer flex items-center gap-2 group shadow-sm"
          title="Open Sessions Vault (⌘K)"
        >
          <Compass className="w-4 h-4 text-violet-400 group-hover:rotate-45 transition-transform" />
          <span className="text-xs font-mono-code uppercase tracking-wider hidden md:inline">Sessions</span>
        </button>

        {onNewThread && (
          <button
            onClick={onNewThread}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-amber-500 hover:from-violet-500 hover:to-amber-400 text-white font-medium text-xs flex items-center gap-1.5 shadow-md shadow-violet-500/20 hover:shadow-violet-500/40 hover:scale-[1.02] transition-all cursor-pointer"
            title="Start New Chat (⌘N)"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="font-semibold">New Chat</span>
            <span className="text-[10px] font-mono-code bg-black/30 px-1.5 py-0.2 rounded text-violet-200 hidden sm:inline">
              ⌘N
            </span>
          </button>
        )}
      </div>

      {!showChatSelectors ? (
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <span className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-400" />
            <span className="font-mono-code">Super Admin Telemetry</span>
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {/* Persona Switcher Pill */}
          <div ref={personaRef} className="relative flex-shrink-0">
            <button
              type="button"
              onClick={() => setPersonaOpen(!personaOpen)}
              aria-expanded={personaOpen}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer text-white transition-all shadow-sm active:scale-95"
            >
              <span className="text-xs">{currentPersona.avatar}</span>
              <span className="hidden sm:inline">{currentPersona.label}</span>
              <ChevronDown className={`w-3 h-3 text-neutral-400 transition-transform duration-150 ${personaOpen ? 'rotate-180' : ''}`} />
            </button>

            {personaOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 mt-2 z-50 w-72 bg-[#0a0a0e]/95 backdrop-blur-2xl rounded-2xl p-2 shadow-2xl flex flex-col gap-1 text-xs border border-white/15 animate-blur-in">
                <div className="px-3 py-1.5 text-[10px] uppercase font-mono-code text-neutral-400 tracking-wider">
                  Select Persona
                </div>
                {personas.map(p => {
                  const isSelected = p.id === activePersona;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPersona(p.id)}
                      className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-colors cursor-pointer ${
                        isSelected ? 'bg-violet-600/20 border border-violet-500/30 text-white font-medium' : 'hover:bg-white/[0.04] text-neutral-300'
                      }`}
                    >
                      <span className="text-base flex-shrink-0">{p.avatar}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-white">{p.label}</div>
                        <div className="text-[10px] text-neutral-400 truncate">{p.desc}</div>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Model Switcher Pill */}
          <div ref={modelRef} className="relative flex-shrink-0">
            <button
              type="button"
              onClick={() => setModelOpen(!modelOpen)}
              aria-expanded={modelOpen}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-full text-xs font-medium text-neutral-300 hover:text-white transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono-code text-[11px]">{currentModel.badgeLabel}</span>
              <ChevronDown className={`w-3 h-3 text-neutral-400 transition-transform duration-150 ${modelOpen ? 'rotate-180' : ''}`} />
            </button>

            {modelOpen && (
              <div className="absolute top-full right-0 mt-2 z-50 w-72 bg-[#0a0a0e]/95 backdrop-blur-2xl rounded-2xl p-2 shadow-2xl flex flex-col gap-1 text-xs border border-white/15 animate-blur-in">
                <div className="px-3 py-1.5 text-[10px] uppercase font-mono-code text-neutral-400 tracking-wider">
                  Select Model
                </div>
                {models.map(m => {
                  const isSelected = m.id === activeModel;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectModel(m.id)}
                      className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected ? 'bg-violet-600/20 border border-violet-500/30 text-white font-medium' : 'hover:bg-white/[0.04] text-neutral-300'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold font-mono-code">{m.label}</div>
                        <div className="text-[10px] text-neutral-400">{m.tag}</div>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-violet-400" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Right: Direct Profile Capsule & Dropdown */}
      <div className="flex items-center gap-2" ref={profileRef}>
        {onOpenPreferences && (
          <button
            onClick={onOpenPreferences}
            className="p-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-neutral-300 hover:text-white transition-all cursor-pointer hidden sm:flex"
            title="Preferences & Themes"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Profile Avatar Trigger */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-violet-500/40 transition-all cursor-pointer group shadow-sm"
            title="User Profile"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center border border-white/20 shadow-md">
              {userEmail.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs font-medium text-white max-w-[100px] truncate hidden md:inline">
              {userName}
            </span>
            <ChevronDown className={`w-3 h-3 text-neutral-400 group-hover:text-white transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Profile Dropdown Popover */}
          {profileOpen && (
            <div className="absolute top-full right-0 mt-2 z-50 w-64 bg-[#0a0a0e]/95 backdrop-blur-2xl rounded-2xl p-2.5 shadow-2xl border border-white/15 animate-blur-in text-neutral-200">
              {/* User Bio Header */}
              <div className="p-2.5 border-b border-white/[0.08] mb-1.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center border border-white/20 shrink-0">
                    {userEmail.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">{userName}</div>
                    <div className="text-[10px] text-neutral-400 font-mono-code truncate" title={userEmail}>
                      {userEmail}
                    </div>
                  </div>
                </div>

                {isSuperAdmin && (
                  <div className="mt-2.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px] font-mono-code flex items-center gap-1.5 font-semibold">
                    <Crown className="w-3 h-3 text-amber-400" />
                    <span>Super Admin Access</span>
                  </div>
                )}
              </div>

              {/* Actions List */}
              <div className="space-y-0.5 text-xs">
                {isSuperAdmin && onOpenAdmin && (
                  <button
                    onClick={() => {
                      onOpenAdmin();
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-amber-500/10 text-amber-300 hover:text-amber-200 transition-colors cursor-pointer text-left font-medium"
                  >
                    <Shield className="w-3.5 h-3.5 text-amber-400" />
                    <span>Super Admin Console</span>
                  </button>
                )}

                {onOpenPreferences && (
                  <button
                    onClick={() => {
                      onOpenPreferences();
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-white/[0.06] text-neutral-300 hover:text-white transition-colors cursor-pointer text-left font-medium"
                  >
                    <Settings className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Preferences & Themes</span>
                  </button>
                )}

                {onLogout && (
                  <button
                    onClick={() => {
                      onLogout();
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-rose-500/15 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer text-left font-medium border-t border-white/[0.06] mt-1 pt-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
