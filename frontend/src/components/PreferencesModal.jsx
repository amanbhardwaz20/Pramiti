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
        className="w-full max-w-2xl max-h-[90vh] bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 shadow-2xl overflow-y-auto flex flex-col text-white"
      >
        {/* Header & Close Button */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[var(--primary-hover)]" />
            <h3 className="font-bold text-lg text-white">Workspace Configuration</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-[var(--secondary-bg)] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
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
                ? 'bg-[var(--primary-color)] text-[var(--primary-text)] shadow-md'
                : 'text-gray-300 hover:text-white hover:bg-[var(--secondary-bg)]'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              activeTab === 'preferences'
                ? 'bg-[var(--primary-color)] text-[var(--primary-text)] shadow-md'
                : 'text-gray-300 hover:text-white hover:bg-[var(--secondary-bg)]'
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
                <label className="block text-gray-200 mb-2 font-medium flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[var(--primary-hover)]" />
                  <span>Default AI Model</span>
                </label>
                <select
                  value={defaultModel}
                  onChange={(e) => setDefaultModel(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[var(--bg-root)] border border-[var(--border-color)] text-white text-xs sm:text-sm focus:border-[var(--primary-color)] outline-none transition-colors"
                >
                  <option value="meta-llama/llama-3.3-70b-instruct">Groq: Llama 3.3 70B (Fast & High Intelligence)</option>
                  <option value="google/gemini-2.0-flash-001">Gemini: Flash 2.0 (Ultra Fast)</option>
                  <option value="mistralai/mistral-7b-instruct:free">Mistral: 7B Free</option>
                </select>
              </div>

              {/* Custom System Prompt Directives */}
              <div>
                <label className="block text-gray-200 mb-2 font-medium flex items-center gap-1.5">
                  <MessageSquareCode className="w-4 h-4 text-[var(--primary-hover)]" />
                  <span>Custom System Prompt Directives</span>
                </label>
                <textarea
                  rows={3}
                  value={customSystemPrompt}
                  onChange={(e) => setCustomSystemPrompt(e.target.value)}
                  placeholder="e.g. Always answer concisely in bullet points, provide clean code blocks without fluff."
                  className="w-full text-sm p-3 min-h-[88px] bg-[var(--bg-root)] border border-[var(--border-color)] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-[var(--primary-color)] font-sans resize-none"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Global custom rules prepended to AI system instructions across all sessions.
                </p>
              </div>

              {/* Data Retention Policy & Clear Cache */}
              <div className="bg-[var(--bg-root)] p-4 rounded-xl border border-[var(--border-color)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-200 font-medium">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Data Retention Policy</span>
                  </div>
                  <span className="text-[11px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                    7-Day Purge Active
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
                  <div>
                    <div className="text-white font-medium">Local History Cache</div>
                    <div className="text-[11px] text-gray-400">Clear offline stored chat threads</div>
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
              {/* 3-Theme Preference Cards */}
              <div>
                <label className="block text-gray-200 mb-2.5 font-medium flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[var(--primary-hover)]" />
                  <span>UI Theme Preference</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {Object.values(THEMES).map((t) => {
                    const isSelected = activeTheme === t.id;
                    return (
                      <div
                        key={t.id}
                        onClick={() => changeTheme(t.id)}
                        role="button"
                        tabIndex={0}
                        aria-selected={isSelected}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between select-none ${
                          isSelected
                            ? 'bg-[var(--secondary-bg)] border-[var(--primary-hover)] ring-2 ring-[var(--primary-color)]/40 shadow-lg'
                            : 'bg-[var(--bg-root)] border-[var(--border-color)] hover:border-gray-600'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-sm text-white">{t.name}</span>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-[var(--primary-hover)] animate-pulse" />
                          )}
                        </div>

                        {/* Color Swatches Preview */}
                        <div className="flex items-center gap-1.5 mb-2.5">
                          <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: t.bgRoot }} title="Background" />
                          <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: t.bgCard }} title="Surface/Card" />
                          <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: t.primary }} title="Primary Accent" />
                          <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: t.badgeText }} title="Badge Text" />
                        </div>

                        <div className="text-[11px] text-gray-400 leading-tight">
                          {t.desc}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sliding Token Window Limit Selector */}
              <div>
                <label className="block text-gray-200 mb-2 font-medium flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-[var(--primary-hover)]" />
                  <span>Sliding Token Window Limit</span>
                </label>
                <select
                  value={tokenLimit}
                  onChange={(e) => setTokenLimit(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[var(--bg-root)] border border-[var(--border-color)] text-white text-xs sm:text-sm focus:border-[var(--primary-color)] outline-none font-mono cursor-pointer"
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
                  <span className="text-sm font-medium text-white">Auto-Scroll Streaming Response</span>
                  <span className="text-xs text-gray-400">Scroll to latest token as text streams</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoScroll(!autoScroll)}
                  aria-label="Toggle Auto-Scroll Streaming Response"
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    autoScroll ? 'bg-[var(--primary-color)]' : 'bg-gray-700'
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
              <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-root)] gap-3 border border-[var(--border-color)]">
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm font-medium text-white">Enable 'Enter' Key to Send</span>
                  <span className="text-xs text-gray-400">If disabled, submit requires Ctrl + Enter</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEnterToSend(!enterToSend)}
                  aria-label="Toggle Enable Enter Key to Send"
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    enterToSend ? 'bg-[var(--primary-color)]' : 'bg-gray-700'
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
        <div className="pt-4 mt-4 border-t border-[var(--border-color)] flex flex-wrap sm:flex-nowrap items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="w-full sm:w-auto text-sm py-2.5 px-4 min-h-[44px] rounded-xl bg-[var(--secondary-bg)] hover:bg-gray-700 text-gray-200 font-semibold transition-colors cursor-pointer flex items-center justify-center border border-[var(--border-color)]"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="w-full sm:w-auto text-sm py-2.5 px-4 min-h-[44px] rounded-xl bg-[var(--primary-color)] hover:bg-[var(--primary-hover)] text-[var(--primary-text)] font-semibold flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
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
