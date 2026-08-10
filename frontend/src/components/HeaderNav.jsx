import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Code, Bug, Bot, Network, Cpu, Check, Menu } from 'lucide-react';

export default function HeaderNav({
  activePersona,
  onSelectPersona,
  activeModel = 'meta-llama/llama-3.3-70b-instruct',
  onSelectModel,
  onToggleSidebar
}) {
  const [isPersonaOpen, setIsPersonaOpen] = useState(false);
  const [isModelOpen, setIsModelOpen] = useState(false);

  const personaRef = useRef(null);
  const modelRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (personaRef.current && !personaRef.current.contains(e.target)) {
        setIsPersonaOpen(false);
      }
      if (modelRef.current && !modelRef.current.contains(e.target)) {
        setIsModelOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const personas = [
    {
      id: 'general_assistant',
      label: 'General Assistant',
      icon: Bot,
      desc: 'All-round AI developer assistant for general tasks and clean code.'
    },
    {
      id: 'coding_tutor',
      label: 'Coding Tutor',
      icon: Code,
      desc: 'Step-by-step programming guidance, pedagogical explanations & clean patterns.'
    },
    {
      id: 'debugging_expert',
      label: 'Debugging Expert',
      icon: Bug,
      desc: 'Analyzes stack traces, isolates root causes & provides minimal fix diffs.'
    },
    {
      id: 'system_architect',
      label: 'System Architect',
      icon: Network,
      desc: 'Focuses on high-level design, database schemas, scaling, and architectural tradeoffs.'
    }
  ];

  const models = [
    { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Groq: Llama-3.3', tag: 'Llama-3.3 70B' },
    { id: 'google/gemini-2.0-flash-001', label: 'Gemini: Flash 2.0', tag: 'Gemini 2.0 Flash' },
    { id: 'mistralai/mistral-7b-instruct:free', label: 'Mistral: 7B', tag: 'Mistral 7B Free' }
  ];

  const currentPersona = personas.find(p => p.id === activePersona) || personas[0];
  const currentModel = models.find(m => m.id === activeModel) || models[0];
  const PersonaIcon = currentPersona.icon;

  return (
    <header className="h-14 border-b border-[#334155]/60 bg-[#090D16]/80 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-2 z-20 select-none min-w-0" role="banner">
      {/* Mobile Hamburger Button */}
      <button
        onClick={onToggleSidebar}
        className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#CBD5E1] hover:text-white transition-colors cursor-pointer md:hidden flex-shrink-0"
        aria-label="Open Sidebar Navigation Menu"
        title="Open Navigation Menu"
      >
        <Menu className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Scrollable Container for Dropdown Selectors */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full py-1 flex-1 justify-between sm:justify-start">
        {/* Left: Persona Switcher Dropdown */}
        <div ref={personaRef} className="relative flex-shrink-0">
          <button
            onClick={() => setIsPersonaOpen(!isPersonaOpen)}
            aria-expanded={isPersonaOpen}
            aria-haspopup="true"
            aria-label={`Current persona: ${currentPersona.label}. Click to select AI Persona`}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#1E293B]/80 hover:bg-[#1E293B] border border-[#334155] text-xs font-semibold text-white transition-all shadow-sm cursor-pointer"
          >
            <PersonaIcon className="w-4 h-4 text-[#818CF8] flex-shrink-0" aria-hidden="true" />
            <span className="max-w-[110px] sm:max-w-[180px] truncate text-xs md:text-sm">Persona: {currentPersona.label}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#94A3B8] flex-shrink-0 transition-transform ${isPersonaOpen ? 'rotate-180 text-[#818CF8]' : ''}`} aria-hidden="true" />
          </button>

          {isPersonaOpen && (
            <div className="absolute top-10 left-0 w-72 rounded-xl bg-[#111827]/95 backdrop-blur-xl border border-[#334155] shadow-2xl p-1.5 z-50 text-xs" role="menu" aria-label="AI Persona Options">
              <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider px-2.5 py-1">
                Select AI Persona
              </div>
              {personas.map(p => {
                const Icon = p.icon;
                const isSelected = p.id === activePersona;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      onSelectPersona(p.id);
                      setIsPersonaOpen(false);
                    }}
                    role="menuitem"
                    aria-selected={isSelected}
                    className={`w-full text-left p-2 rounded-lg flex items-start gap-2.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#6366F1]/20 border border-[#6366F1]/40 text-white' : 'hover:bg-[#1E293B] text-[#CBD5E1]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isSelected ? 'text-[#818CF8]' : 'text-[#94A3B8]'}`} aria-hidden="true" />
                    <div>
                      <div className="font-semibold text-white">{p.label}</div>
                      <div className="text-[10px] text-[#94A3B8] leading-tight mt-0.5">{p.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Interactive Model Selector Dropdown */}
        <div ref={modelRef} className="relative flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => setIsModelOpen(!isModelOpen)}
            aria-expanded={isModelOpen}
            aria-haspopup="true"
            aria-label={`Current active model: ${currentModel.label}. Click to select active AI Model`}
            className="bg-[#111827] hover:bg-[#1E293B] border border-[#10B981]/40 text-[#10B981] hover:text-white text-xs font-semibold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            title="Switch Active AI Engine Model"
          >
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse flex-shrink-0" aria-hidden="true" />
            <span className="max-w-[110px] sm:max-w-[180px] truncate text-xs md:text-sm">{currentModel.label} Active</span>
            <ChevronDown className={`w-3 h-3 text-[#10B981] flex-shrink-0 transition-transform ${isModelOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>

          {isModelOpen && (
            <div className="absolute top-10 right-0 w-64 rounded-xl bg-[#111827]/95 backdrop-blur-xl border border-[#334155] shadow-2xl p-1.5 z-50 text-xs" role="menu" aria-label="Active AI Model Options">
              <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider px-2.5 py-1 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                <span>Select Active AI Model</span>
              </div>
              {models.map(m => {
                const isSelected = m.id === activeModel;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      onSelectModel && onSelectModel(m.id);
                      setIsModelOpen(false);
                    }}
                    role="menuitem"
                    aria-selected={isSelected}
                    className={`w-full text-left p-2.5 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#10B981]/10 border border-[#10B981]/30 text-white font-medium' : 'hover:bg-[#1E293B] text-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-white">{m.label}</span>
                      <span className="text-[10px] font-mono text-[#94A3B8]">{m.tag}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#10B981]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
