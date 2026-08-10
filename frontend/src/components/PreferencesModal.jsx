import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Settings, Sliders, Check, Trash2, ShieldCheck, Sparkles, Cpu, MessageSquareCode } from 'lucide-react';

export default function PreferencesModal({ onClose, onSave }) {
  const [activeTab, setActiveTab] = useState('settings'); // 'settings' | 'preferences'

  // Settings Tab State
  const [defaultModel, setDefaultModel] = useState(() => {
    return localStorage.getItem('pramiti_default_model') || 'meta-llama/llama-3.3-70b-instruct';
  });

  const [customSystemPrompt, setCustomSystemPrompt] = useState(() => {
    return localStorage.getItem('pramiti_custom_system_prompt') || '';
  });

  const [cacheClearedSuccess, setCacheClearedSuccess] = useState(false);

  // Preferences Tab State
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('pramiti_theme') || 'Midnight Indigo';
  });

  const [tokenLimit, setTokenLimit] = useState(() => {
    return localStorage.getItem('pramiti_token_limit') || '6';
  });

  const [autoScroll, setAutoScroll] = useState(() => {
    const val = localStorage.getItem('pramiti_auto_scroll');
    return val !== null ? val === 'true' : true;
  });

  const [enterToSend, setEnterToSend] = useState(() => {
    const val = localStorage.getItem('pramiti_enter_to_send');
    return val !== null ? val === 'true' : true;
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    let themeKey = "midnight-indigo";
    if (theme.includes("Obsidian")) themeKey = "dark-obsidian";
    if (theme.includes("Monokai")) themeKey = "monokai-slate";
    document.documentElement.setAttribute("data-theme", themeKey);
  }, [theme]);

  const handleThemeChange = (e) => {
    const value = e.target.value;
    setTheme(value);

    let themeKey = "midnight-indigo";
    if (value.includes("Obsidian")) themeKey = "dark-obsidian";
    if (value.includes("Monokai")) themeKey = "monokai-slate";

    document.documentElement.setAttribute("data-theme", themeKey);
  };

  const handleClearCache = () => {
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('pramiti_msgs_') || key === 'pramiti_saved_threads')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
      setCacheClearedSuccess(true);
      setTimeout(() => setCacheClearedSuccess(false), 2000);
    } catch (e) {
      console.warn('Error clearing local cache:', e);
    }
  };

  const handleSave = () => {
    // Save Settings
    localStorage.setItem('pramiti_default_model', defaultModel);
    localStorage.setItem('pramiti_custom_system_prompt', customSystemPrompt);

    // Save Preferences
    let themeKey = "midnight-indigo";
    if (theme.includes("Obsidian")) themeKey = "dark-obsidian";
    if (theme.includes("Monokai")) themeKey = "monokai-slate";

    document.documentElement.setAttribute("data-theme", themeKey);
    localStorage.setItem("pramiti_theme", theme);
    localStorage.setItem("pramiti_theme_key", themeKey);
    localStorage.setItem("pramiti_token_limit", tokenLimit);
    localStorage.setItem("pramiti_auto_scroll", String(autoScroll));
    localStorage.setItem("pramiti_enter_to_send", String(enterToSend));

    if (onSave) {
      onSave({
        defaultModel,
        customSystemPrompt,
        theme,
        tokenLimit: parseInt(tokenLimit, 10),
        autoScroll,
        enterToSend
      });
    }

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose && onClose();
    }, 600);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-config-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-[#161b22] border border-gray-700/80 rounded-2xl p-6 shadow-2xl overflow-y-auto flex flex-col text-[#F8FAFC]"
      >
        {/* Header & Close Button */}
        <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#818CF8]" />
            <h3 className="font-bold text-lg text-white">Workspace Configuration</h3>
          </div>
          <button
            onClick={onClose}
            className="text-[#94A3B8] hover:text-white p-1.5 rounded-lg hover:bg-[#1E293B] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close configuration modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex items-center gap-1 bg-[#1E293B]/70 p-1 rounded-xl border border-gray-800 mb-5">
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              activeTab === 'settings'
                ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/20'
                : 'text-[#CBD5E1] hover:text-white hover:bg-[#1E293B]'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              activeTab === 'preferences'
                ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/20'
                : 'text-[#CBD5E1] hover:text-white hover:bg-[#1E293B]'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Preferences</span>
          </button>
        </div>

        {/* Tab Contents Scrollable Body */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-5 text-xs sm:text-sm">
          {/* TAB A: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              {/* Default AI Model Selector */}
              <div>
                <label className="block text-[#CBD5E1] mb-2 font-medium flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[#10B981]" />
                  <span>Default AI Model</span>
                </label>
                <select
                  value={defaultModel}
                  onChange={(e) => setDefaultModel(e.target.value)}
                  className="w-full min-w-0 text-sm py-2.5 px-4 min-h-[44px] bg-[#1E293B] border border-gray-800 rounded-xl text-white focus:outline-none focus:border-[#6366F1] font-medium cursor-pointer"
                >
                  <option value="meta-llama/llama-3.3-70b-instruct">Groq: Llama-3.3 70B (Default)</option>
                  <option value="google/gemini-1.5-pro">Gemini 1.5 Pro (Multimodal)</option>
                  <option value="openrouter/auto">OpenRouter: Auto Routing</option>
                  <option value="google/gemini-2.0-flash-001">Google: Gemini 2.0 Flash</option>
                  <option value="mistralai/mistral-7b-instruct:free">Mistral: 7B Free</option>
                </select>
              </div>

              {/* System Prompt Directives */}
              <div>
                <label className="block text-[#CBD5E1] mb-2 font-medium flex items-center gap-1.5">
                  <MessageSquareCode className="w-4 h-4 text-[#818CF8]" />
                  <span>Custom System Prompt Directives</span>
                </label>
                <textarea
                  rows={3}
                  value={customSystemPrompt}
                  onChange={(e) => setCustomSystemPrompt(e.target.value)}
                  placeholder="e.g. Always answer concisely in bullet points, provide clean code blocks without fluff."
                  className="w-full text-sm py-2.5 px-4 min-h-[88px] bg-[#1E293B] border border-gray-800 rounded-xl text-white placeholder-[#94A3B8] focus:outline-none focus:border-[#6366F1] font-sans resize-none"
                />
                <p className="text-[11px] text-[#94A3B8] mt-1">
                  Global custom rules prepended to AI system instructions across all sessions.
                </p>
              </div>

              {/* Data Retention & Storage Management */}
              <div className="bg-[#1E293B]/60 p-4 rounded-xl border border-gray-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#CBD5E1] font-medium">
                    <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                    <span>Data Retention Policy</span>
                  </div>
                  <span className="text-[11px] text-[#10B981] font-mono bg-[#10B981]/10 px-2 py-0.5 rounded border border-[#10B981]/30">
                    7-Day Purge Active
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                  <div>
                    <div className="text-white font-medium">Local History Cache</div>
                    <div className="text-[11px] text-[#94A3B8]">Clear offline stored chat threads</div>
                  </div>
                  <button
                    onClick={handleClearCache}
                    type="button"
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-medium flex items-center gap-1.5 transition-colors cursor-pointer text-sm"
                  >
                    {cacheClearedSuccess ? (
                      <>
                        <Check className="w-4 h-4 text-[#10B981]" />
                        <span className="text-[#10B981]">Cleared!</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4" />
                        <span>Clear Cache</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB B: PREFERENCES */}
          {activeTab === 'preferences' && (
            <div className="space-y-4">
              {/* Appearance Theme Selector */}
              <div>
                <label className="block text-[#CBD5E1] mb-2 font-medium flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#C084FC]" />
                  <span>Appearance Theme</span>
                </label>
                <select
                  value={theme}
                  onChange={handleThemeChange}
                  className="w-full min-w-0 text-sm py-2.5 px-4 min-h-[44px] bg-[#1E293B] border border-gray-800 rounded-xl text-white focus:outline-none focus:border-[#6366F1] font-medium cursor-pointer"
                >
                  <option value="Midnight Indigo">Midnight Indigo (#090D16 - Default)</option>
                  <option value="Dark Obsidian">Dark Obsidian (#0B0E14)</option>
                  <option value="Monokai Slate">Monokai Slate (#181A1F)</option>
                </select>
              </div>

              {/* Sliding Token Window Limit Selector */}
              <div>
                <label className="block text-[#CBD5E1] mb-2 font-medium flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-[#10B981]" />
                  <span>Sliding Token Window Limit</span>
                </label>
                <select
                  value={tokenLimit}
                  onChange={(e) => setTokenLimit(e.target.value)}
                  className="w-full min-w-0 text-sm py-2.5 px-4 min-h-[44px] bg-[#1E293B] border border-gray-800 rounded-xl text-white focus:outline-none focus:border-[#6366F1] font-mono cursor-pointer"
                >
                  <option value="4">System Prompt + Last 4 Messages</option>
                  <option value="6">System Prompt + Last 6 Messages (Default)</option>
                  <option value="10">System Prompt + Last 10 Messages</option>
                  <option value="0">Full Context (Unlimited)</option>
                </select>
                <p className="text-[11px] text-[#94A3B8] mt-1">
                  Controls sliding context window passed to Groq/Gemini to optimize token usage.
                </p>
              </div>

              {/* Auto-Scroll Behavior Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-800/40 gap-3 border border-gray-800/60">
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm font-medium text-white">Auto-Scroll Streaming Response</span>
                  <span className="text-xs text-gray-400">Scroll to latest token as text streams</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoScroll(!autoScroll)}
                  aria-label="Toggle Auto-Scroll Streaming Response"
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    autoScroll ? 'bg-indigo-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition duration-200 ease-in-out ${
                      autoScroll ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Keyboard Shortcuts Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-800/40 gap-3 border border-gray-800/60">
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm font-medium text-white">Enable 'Enter' Key to Send</span>
                  <span className="text-xs text-gray-400">If disabled, submit requires Ctrl + Enter</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEnterToSend(!enterToSend)}
                  aria-label="Toggle Enable Enter Key to Send"
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    enterToSend ? 'bg-indigo-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition duration-200 ease-in-out ${
                      enterToSend ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Action Buttons Footer */}
        <div className="pt-4 mt-4 border-t border-gray-800 flex flex-wrap sm:flex-nowrap items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="w-full sm:w-auto text-sm py-2.5 px-4 min-h-[44px] rounded-xl bg-[#1E293B] hover:bg-[#334155] text-[#CBD5E1] font-medium transition-colors cursor-pointer flex items-center justify-center"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="w-full sm:w-auto text-sm py-2.5 px-4 min-h-[44px] rounded-xl bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-[#6366F1]/20 transition-all active:scale-95 cursor-pointer"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-[#10B981]" />
                <span>Saved!</span>
              </>
            ) : (
              <span>Save Settings</span>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
