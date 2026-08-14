import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Code, Sparkles, Bot, FileText, Cpu, Check, Menu, UserX } from 'lucide-react';
import { useChatContext } from '../context/ChatContext';

export default function Header({
  activePersona: propPersona,
  onSelectPersona: propOnSelectPersona,
  activeModel: propModel,
  onSelectModel: propOnSelectModel,
  onToggleSidebar,
  currentView = 'chat',
  isModalOpen = false
}) {
  const chatCtx = useChatContext();

  const [personaOpen, setPersonaOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);

  const personaRef = useRef(null);
  const modelRef = useRef(null);

  const showChatSelectors = currentView === 'chat' && !isModalOpen;

  const activePersona = propPersona || chatCtx.activePersona || 'general_assistant';
  const activeModel = propModel || chatCtx.activeModel || 'meta-llama/llama-3.3-70b-instruct';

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
      id: 'general_assistant',
      label: 'General Assistant (Default)',
      icon: Bot,
      desc: 'All-round AI developer assistant for general tasks and clean code.'
    },
    {
      id: 'coding_specialist',
      label: 'Coding Specialist',
      icon: Code,
      desc: 'Deep technical code generation, architecture analysis & refactoring.'
    },
    {
      id: 'female_assistant',
      label: 'Female Assistant',
      icon: Sparkles,
      desc: 'Warm, witty, playful, and emotionally intelligent companion.'
    },
    {
      id: 'nobody',
      label: 'Nobody',
      icon: UserX,
      desc: 'Dry, sarcastic, casual, and highly authentic replica of target dataset.'
    },
    {
      id: 'executive_brief',
      label: 'Executive Brief',
      icon: FileText,
      desc: 'Bullet-pointed summary format focusing strictly on facts, metrics & takeaways.'
    }
  ];

  const models = [
    { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Groq: Llama-3.3 70B', badgeLabel: 'Groq Llama-3.3', tag: 'Groq Llama-3.3' },
    { id: 'google/gemini-3.6-flash', label: 'Gemini: 3.6 Flash (Fast Multimodal)', badgeLabel: 'Gemini 3.6 Flash', tag: 'Gemini 3.6 Flash' },
    { id: 'google/gemini-3.1-pro', label: 'Gemini: 3.1 Pro (Deep Reasoning)', badgeLabel: 'Gemini 3.1 Pro', tag: 'Gemini 3.1 Pro' },
    { id: 'openrouter/auto', label: 'OpenRouter: Auto Routing', badgeLabel: 'OpenRouter Auto', tag: 'OpenRouter Auto' },
    { id: 'meta-llama/llama-3.1-8b-instant', label: 'Groq: Llama 3.1 8B (Lite)', badgeLabel: 'Llama 3.1 8B', tag: 'Llama 3.1 8B' }
  ];

  const currentPersona = personas.find(p => p.id === activePersona || (p.id.startsWith('general') && (activePersona || '').startsWith('general'))) || personas[0];
  const currentModel = models.find(m => m.id === activeModel || (m.id.includes('gemini') && (activeModel || '').includes('gemini')) || (m.id.includes('llama') && (activeModel || '').includes('llama'))) || models[0];
  const PersonaIcon = currentPersona.icon;

  const displayBadgeText = currentModel.badgeLabel || currentModel.tag || currentModel.label;

  return (
    <header className="h-14 border-b border-[var(--border-color)] bg-[var(--bg-card)]/90 backdrop-blur-md text-white shadow-md w-full flex items-center justify-between gap-2 px-2.5 sm:px-4 shrink-0 z-30 select-none relative overflow-visible" role="banner">
      {/* Mobile Hamburger Button */}
      <button
        onClick={onToggleSidebar}
        className="p-1.5 rounded-lg hover:bg-[var(--secondary-bg)] text-white transition-colors cursor-pointer md:hidden flex-shrink-0"
        aria-label="Open Sidebar Navigation Menu"
        title="Open Navigation Menu"
      >
        <Menu className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Container for Dropdown Selectors or Primary Title/Breadcrumb */}
      {!showChatSelectors ? (
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-white">
          <span className="px-3 py-1.5 rounded-xl bg-[var(--badge-bg)] text-[var(--badge-text)] border border-[var(--badge-border)] flex items-center gap-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-[var(--primary-hover)] animate-pulse" />
            <span>Pramiti Admin System</span>
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 sm:gap-2 max-w-full py-1 flex-1 justify-between sm:justify-start shrink-0 overflow-visible">
          {/* Left: Persona Switcher Dropdown Wrapper */}
          <div ref={personaRef} className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setPersonaOpen(!personaOpen)}
            aria-expanded={personaOpen}
            aria-haspopup="true"
            aria-label={`Current persona: ${currentPersona.label}. Click to select AI Persona`}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 bg-[var(--badge-bg)] hover:bg-[var(--secondary-bg)] border border-[var(--badge-border)] rounded-xl text-xs whitespace-nowrap shrink-0 cursor-pointer text-[var(--badge-text)] transition-all shadow-sm font-medium"
          >
            <PersonaIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--badge-text)] flex-shrink-0" aria-hidden="true" />
            <span className="text-[11px] sm:text-xs font-medium max-w-[85px] xs:max-w-[130px] sm:max-w-none truncate">{currentPersona.label}</span>
            <ChevronDown className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--badge-text)] flex-shrink-0 transition-transform ${personaOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>

          {personaOpen && (
            <div className="absolute top-full left-0 mt-2 z-50 w-[calc(100vw-1.5rem)] sm:w-64 max-w-xs bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-2 shadow-2xl flex flex-col gap-1 text-xs" role="menu" aria-label="AI Persona Options">
              <div className="text-[10px] font-bold text-[var(--badge-text)] uppercase tracking-wider px-2.5 py-1">
                Select AI Persona
              </div>
              {personas.map(p => {
                const Icon = p.icon;
                const isSelected = p.id === activePersona;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPersona(p.id)}
                    role="menuitem"
                    aria-selected={isSelected}
                    className={`w-full text-left p-2 rounded-lg flex items-start gap-2.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[var(--primary)] text-[var(--primary-text)] font-semibold' : 'hover:bg-[var(--secondary-bg)] text-[var(--secondary-text)]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isSelected ? 'text-[var(--primary-text)]' : 'text-[var(--badge-text)]'}`} aria-hidden="true" />
                    <div>
                      <div className="font-semibold">{p.label}</div>
                      <div className="text-[10px] opacity-80 leading-tight mt-0.5">{p.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Interactive Model Selector Dropdown Wrapper */}
        <div ref={modelRef} className="relative flex items-center gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={() => setModelOpen(!modelOpen)}
            aria-expanded={modelOpen}
            aria-haspopup="true"
            aria-label={`Current active model: ${currentModel.label}. Click to select active AI Model`}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 bg-[var(--badge-bg)] hover:bg-[var(--secondary-bg)] border border-[var(--badge-border)] rounded-xl text-xs whitespace-nowrap shrink-0 cursor-pointer text-[var(--badge-text)] transition-all shadow-sm font-medium"
            title="Switch Active AI Engine Model"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--primary-hover)] animate-pulse flex-shrink-0" aria-hidden="true" />
            <span className="text-[11px] sm:text-xs font-medium max-w-[95px] xs:max-w-[140px] sm:max-w-none truncate">{displayBadgeText}</span>
            <ChevronDown className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--badge-text)] flex-shrink-0 transition-transform ${modelOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>

          {modelOpen && (
            <div className="absolute top-full right-0 mt-2 z-50 w-[calc(100vw-1.5rem)] sm:w-64 max-w-xs bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-2 shadow-2xl flex flex-col gap-1 text-xs" role="menu" aria-label="Active AI Model Options">
              <div className="text-[10px] font-bold text-[var(--badge-text)] uppercase tracking-wider px-2.5 py-1 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[var(--badge-text)]" aria-hidden="true" />
                <span>Select Active AI Model</span>
              </div>
              {models.map(m => {
                const isSelected = m.id === activeModel;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectModel(m.id)}
                    role="menuitem"
                    aria-selected={isSelected}
                    className={`w-full text-left p-2.5 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected ? 'bg-[var(--primary)] text-[var(--primary-text)] font-semibold' : 'hover:bg-[var(--secondary-bg)] text-[var(--secondary-text)]'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold">{m.label}</span>
                      <span className="text-[10px] font-mono opacity-80">{m.tag}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[var(--primary-text)]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      )}
    </header>
  );
}
