import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Settings, Sliders, Check, Trash2, ShieldCheck, Sparkles, Cpu, MessageSquareCode } from 'lucide-react';
import { useThemeContext, THEMES } from '../context/ThemeContext';

export default function PreferencesModal({ onClose, onSave }) {
  const { activeTheme, changeTheme } = useThemeContext();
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
    localStorage.setItem("pramiti_token_limit", tokenLimit);
    localStorage.setItem("pramiti_auto_scroll", String(autoScroll));
    localStorage.setItem("pramiti_enter_to_send", String(enterToSend));

    if (onSave) {
      onSave({
        defaultModel,
        customSystemPrompt,
        activeTheme,
        tokenLimit: parseInt(tokenLimit, 10),
        autoScroll,
        enterToSend
      });
    }

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose && onClose();
    }, 400);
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
        className="w-full max-w-2xl max-h-[90vh] bg-[var(--modal-bg,#121212)] border border-[var(--border-color)] rounded-2xl p-6 shadow-2xl overflow-y-auto flex flex-col text-[var(--text-primary,#ffffff)]"
      >
        {/* Header & Close Button */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[var(--primary-hover)]" />
            <h3 className="font-bold text-lg text-[var(--modal-header,#ffffff)]">Workspace Configuration</h3>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--text-secondary)] opacity-70 hover:opacity-100 p-1.5 rounded-lg hover:bg-[var(--secondary-bg)] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close configuration modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex items-center gap-1 bg-[var(--bg-root)] p-1 rounded-xl border border-[var(--border-color)] mb-5">
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              activeTab === 'settings'
                ? 'bg-[var(--primary)] text-[var(--primary-text)] shadow-md'
                : 'text-[var(--text-secondary)] hover:bg-[var(--secondary-bg)]'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              activeTab === 'preferences'
                ? 'bg-[var(--primary)] text-[var(--primary-text)] shadow-md'
                : 'text-[var(--text-secondary)] hover:bg-[var(--secondary-bg)]'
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
                <label className="block text-[var(--modal-label,#334155)] mb-2 font-medium flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[var(--primary-hover)]" />
                  <span>Default AI Model</span>
                </label>
                <select
                  value={defaultModel}
                  onChange={(e) => setDefaultModel(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[var(--modal-input-bg,#f8fafc)] border border-[var(--modal-input-border,#e2e8f0)] text-[var(--modal-input-text,#0f172a)] text-xs sm:text-sm focus:border-[var(--primary-color)] outline-none transition-colors"
                >
                  <option value="meta-llama/llama-3.3-70b-instruct">Groq: Llama 3.3 70B (Fast & High Intelligence)</option>
                  <option value="google/gemini-3.6-flash">Gemini: 3.6 Flash (Fast Multimodal)</option>
                  <option value="google/gemini-3.1-pro">Gemini: 3.1 Pro (Deep Reasoning)</option>
                  <option value="meta-llama/llama-3.1-8b-instant">Groq: Llama 3.1 8B (Lite)</option>
                </select>
              </div>

              {/* Custom System Prompt Directives */}
              <div>
                <label className="block text-[var(--modal-label,#334155)] mb-2 font-medium flex items-center gap-1.5">
                  <MessageSquareCode className="w-4 h-4 text-[var(--primary-hover)]" />
                  <span>Custom System Prompt Directives</span>
                </label>
                <textarea
                  rows={3}
                  value={customSystemPrompt}
                  onChange={(e) => setCustomSystemPrompt(e.target.value)}
                  placeholder="e.g. Always answer concisely in bullet points, provide clean code blocks without fluff."
                  className="w-full text-sm p-3 min-h-[88px] bg-[var(--modal-input-bg,#f8fafc)] border border-[var(--modal-input-border,#e2e8f0)] rounded-xl text-[var(--modal-input-text,#0f172a)] placeholder-[var(--input-placeholder,#8e8ea0)] focus:outline-none focus:border-[var(--primary-color)] font-sans resize-none"
                />
                <p className="text-[11px] text-[var(--text-secondary)] opacity-80 mt-1">
                  Global custom rules prepended to AI system instructions across all sessions.
                </p>
              </div>

              {/* Data Retention Policy & Clear Cache */}
              <div className="bg-[var(--bg-root)] p-4 rounded-xl border border-[var(--border-color)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[var(--modal-label,#334155)] font-medium">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Data Retention Policy</span>
                  </div>
                  <span className="text-[11px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                    7-Day Purge Active
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
                  <div>
                    <div className="text-[var(--text-primary)] font-medium">Local History Cache</div>
                    <div className="text-[11px] text-[var(--text-secondary)] opacity-80">Clear offline stored chat threads</div>
                  </div>
                  <button
                    onClick={handleClearCache}
                    type="button"
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-medium flex items-center gap-1.5 transition-colors cursor-pointer text-sm"
                  >
                    {cacheClearedSuccess ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">Cleared!</span>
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
            <div className="space-y-5">
              {/* Theme Selector Cards */}
              <div>
                <label className="block text-[var(--modal-label,#334155)] mb-2.5 font-medium flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[var(--text-secondary)]" />
                  <span>UI Luxury Theme Preference</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {Object.values(THEMES).map((t) => {
                    const isSelected = activeTheme === t.id;
                    const dots = t.previewDots || t.colorDots || ['#ffffff', '#000000'];
                    return (
                      <div
                        key={t.id}
                        onClick={() => changeTheme(t.id)}
                        role="button"
                        tabIndex={0}
                        aria-selected={isSelected}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between select-none ${
                          isSelected
                            ? 'bg-[var(--secondary-bg)] border-[var(--primary)] ring-2 ring-[var(--primary)]/40 shadow-xl'
                            : 'bg-[var(--bg-root)] border-[var(--border-color)] hover:border-gray-500'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-xs sm:text-sm text-[var(--text-primary)]">{t.name}</span>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
                          )}
                        </div>

                        {/* Color Swatches Preview Dots */}
                        <div className="flex items-center gap-1.5 mb-2.5">
                          {dots.map((dotHex, idx) => (
                            <span
                              key={idx}
                              className="w-3.5 h-3.5 rounded-full border border-gray-400/40 shadow-sm"
                              style={{ backgroundColor: dotHex }}
                              title={`Preview Color ${idx + 1}: ${dotHex}`}
                            />
                          ))}
                        </div>

                        <div className="text-[10px] text-[var(--text-secondary)] opacity-80 leading-tight">
                          {t.description || t.desc}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sliding Token Window Limit Selector */}
              <div>
                <label className="block text-[var(--modal-label,#334155)] mb-2 font-medium flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-[var(--primary-hover)]" />
                  <span>Sliding Token Window Limit</span>
                </label>
                <select
                  value={tokenLimit}
                  onChange={(e) => setTokenLimit(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[var(--modal-input-bg,#f8fafc)] border border-[var(--modal-input-border,#e2e8f0)] text-[var(--modal-input-text,#0f172a)] text-xs sm:text-sm focus:border-[var(--primary-color)] outline-none font-mono cursor-pointer"
                >
                  <option value="4">System Prompt + Last 4 Messages</option>
                  <option value="6">System Prompt + Last 6 Messages (Default)</option>
                  <option value="10">System Prompt + Last 10 Messages</option>
                  <option value="0">Full Context (Unlimited)</option>
                </select>
              </div>

              {/* Auto-Scroll Behavior Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-root)] gap-3 border border-[var(--border-color)]">
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Auto-Scroll Streaming Response</span>
                  <span className="text-xs text-[var(--text-secondary)] opacity-80">Scroll to latest token as text streams</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoScroll(!autoScroll)}
                  aria-label="Toggle Auto-Scroll Streaming Response"
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    autoScroll ? 'bg-[var(--primary)]' : 'bg-zinc-700'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full transition duration-200 ease-in-out ${
                      autoScroll ? 'translate-x-5 bg-[var(--primary-text)]' : 'translate-x-0 bg-zinc-400'
                    }`}
                  />
                </button>
              </div>

              {/* Keyboard Shortcuts Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-root)] gap-3 border border-[var(--border-color)]">
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Enable 'Enter' Key to Send</span>
                  <span className="text-xs text-[var(--text-secondary)] opacity-80">If disabled, submit requires Ctrl + Enter</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEnterToSend(!enterToSend)}
                  aria-label="Toggle Enable Enter Key to Send"
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    enterToSend ? 'bg-[var(--primary)]' : 'bg-zinc-700'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full transition duration-200 ease-in-out ${
                      enterToSend ? 'translate-x-5 bg-[var(--primary-text)]' : 'translate-x-0 bg-zinc-400'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Action Buttons Footer */}
        <div className="pt-4 mt-4 border-t border-[var(--border-color)] flex flex-wrap sm:flex-nowrap items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="w-full sm:w-auto text-sm py-2.5 px-4 min-h-[44px] rounded-xl bg-[var(--button-secondary-bg,#f4f4f6)] hover:bg-gray-300 dark:hover:bg-gray-700 text-[var(--button-secondary-text,#0f172a)] font-semibold transition-colors cursor-pointer flex items-center justify-center border border-[var(--border-color)]"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="w-full sm:w-auto text-sm py-2.5 px-4 min-h-[44px] rounded-xl bg-[var(--button-primary-bg,#0f172a)] hover:opacity-90 text-[var(--button-primary-text,#ffffff)] font-bold flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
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
