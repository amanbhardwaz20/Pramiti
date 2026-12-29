import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X, Settings, Sliders, Check, Trash2, ShieldCheck, Sparkles, Cpu, MessageSquareCode } from 'lucide-react';
import { useThemeContext, THEMES } from '../context/ThemeContext';
import { scaleFade, buttonTap } from '../config/motion';

export default function PreferencesModal({ onClose, onSave }) {
  const { activeTheme, changeTheme } = useThemeContext();
  const [activeTab, setActiveTab] = useState('settings');

  const [defaultModel, setDefaultModel] = useState(() => {
    const saved = localStorage.getItem('pramiti_default_model');
    if (!saved || saved.includes('gemini-3.6') || saved.includes('gemini-3.8') || saved.includes('gemini-2.0')) return 'google/gemini-4-helium';
    if (saved.includes('gemini-3.1-pro')) return 'google/gemini-4-carbon';
    if (saved.includes('llama-3.3') || saved.includes('llama-3.1') || saved.includes('mixtral')) return 'openai/gpt-oss-120b';
    if (saved === 'openrouter/auto') return 'openrouter/free';
    return saved;
  });

  const [customSystemPrompt, setCustomSystemPrompt] = useState(() => {
    return localStorage.getItem('pramiti_custom_system_prompt') || '';
  });

  const [cacheClearedSuccess, setCacheClearedSuccess] = useState(false);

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
        if (key && (key.startsWith('pramiti_msgs_') || key.includes('_saved_threads'))) {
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
    localStorage.setItem('pramiti_default_model', defaultModel);
    localStorage.setItem('pramiti_custom_system_prompt', customSystemPrompt);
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-config-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl text-[var(--text-main)]"
    >
      <motion.div
        variants={scaleFade}
        initial="hidden"
        animate="visible"
        exit="exit"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-[var(--bg-elevated)] border border-[var(--border-strong)] rounded-3xl p-6 sm:p-8 shadow-[var(--shadow-elevated)] overflow-y-auto flex flex-col text-[var(--text-main)]"
      >
        {/* Header & Close Button */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-primary)]">
              <Settings className="w-4 h-4" />
            </div>
            <h3 id="workspace-config-title" className="font-bold text-base text-[var(--text-main)] tracking-tight">Workspace Preferences</h3>
          </div>
          <motion.button
            whileTap={buttonTap}
            onClick={onClose}
            className="text-[var(--text-muted)] hover:text-[var(--text-main)] p-1.5 rounded-xl hover:bg-[var(--bg-chip)] transition-colors cursor-pointer"
            aria-label="Close configuration modal"
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex items-center gap-1.5 bg-[var(--bg-chip)] p-1.5 rounded-2xl border border-[var(--border-subtle)] mb-6">
          <motion.button
            whileTap={buttonTap}
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'theme-btn-accent'
                : 'text-[var(--text-sub)] hover:text-[var(--text-main)] hover:bg-[var(--bg-chip-hover)]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>AI Model & Directives</span>
          </motion.button>

          <motion.button
            whileTap={buttonTap}
            onClick={() => setActiveTab('preferences')}
            className={`flex-1 py-2 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'preferences'
                ? 'theme-btn-accent'
                : 'text-[var(--text-sub)] hover:text-[var(--text-main)] hover:bg-[var(--bg-chip-hover)]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Themes & Interface</span>
          </motion.button>
        </div>

        {/* Tab Contents Scrollable Body */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-5 text-xs sm:text-sm no-scrollbar">
          {/* TAB A: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              <div>
                <label className="block text-[var(--text-sub)] mb-2 font-medium flex items-center gap-1.5 text-xs font-mono-code">
                  <Cpu className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>Default AI Model</span>
                </label>
                <select
                  value={defaultModel}
                  onChange={(e) => setDefaultModel(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-main)] text-xs font-mono-code focus:border-[var(--accent-border)] outline-none transition-colors"
                >
                  <option value="google/gemini-4-helium">Google Gemini 4 Helium (Primary Vision/Text)</option>
                  <option value="openai/gpt-oss-120b">Groq: GPT-OSS 120B (Fast Sub-second)</option>
                  <option value="google/gemini-4-carbon">Google Gemini 4 Carbon (Deep Reasoning)</option>
                  <option value="qwen/qwen3.8-27b">Groq: Qwen 3.8 27B (Multimodal Vision)</option>
                  <option value="openrouter/free">OpenRouter Free (Fallback Router)</option>
                </select>
              </div>

              <div>
                <label className="block text-[var(--text-sub)] mb-2 font-medium flex items-center gap-1.5 text-xs font-mono-code">
                  <MessageSquareCode className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>Custom System Directives</span>
                </label>
                <textarea
                  rows={3}
                  value={customSystemPrompt}
                  onChange={(e) => setCustomSystemPrompt(e.target.value)}
                  placeholder="e.g. Always answer concisely in bullet points, provide clean code blocks without fluff."
                  className="w-full text-xs p-3 min-h-[80px] bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-border)] font-sans resize-none"
                />
                <p className="text-[10px] text-[var(--text-muted)] mt-1 font-mono-code">
                  Global custom rules prepended to AI instructions across all sessions.
                </p>
              </div>

              {/* Cache Purge */}
              <div className="bg-[var(--bg-card)] p-4 rounded-2xl border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[var(--text-sub)] font-medium text-xs">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Data Retention & Ephemeral Storage</span>
                  </div>
                  <span className="text-[10px] text-emerald-500 font-mono-code bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    7-Day Auto-Purge Active
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                  <div>
                    <div className="text-[var(--text-main)] text-xs font-medium">Local History Cache</div>
                    <div className="text-[10px] text-[var(--text-muted)]">Purge offline stored chat threads</div>
                  </div>
                  <button
                    onClick={handleClearCache}
                    type="button"
                    className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 font-medium flex items-center gap-1.5 transition-colors cursor-pointer text-xs active:scale-95"
                  >
                    {cacheClearedSuccess ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Cleared!</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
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
              <div>
                <label className="block text-[var(--text-sub)] mb-2.5 font-medium flex items-center gap-1.5 text-xs font-mono-code">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>UI Theme Palette</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.values(THEMES).map((t) => {
                    const isSelected = activeTheme === t.id;
                    const dots = t.previewDots || t.colorDots || ['#ffffff', '#000000'];
                    return (
                      <motion.div
                        key={t.id}
                        whileHover={{ y: -2 }}
                        whileTap={buttonTap}
                        onClick={() => changeTheme(t.id)}
                        role="button"
                        tabIndex={0}
                        aria-selected={isSelected}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-colors flex flex-col justify-between select-none ${
                          isSelected
                            ? 'theme-pill-active ring-1 ring-[var(--accent-primary)] shadow-lg'
                            : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <span className="font-semibold text-xs text-[var(--text-main)] block">{t.name}</span>
                            <span className="text-[10px] text-[var(--text-muted)]">{t.desc}</span>
                          </div>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] animate-pulse" />
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 pt-1">
                          {dots.map((dot, idx) => (
                            <span
                              key={idx}
                              className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-sm"
                              style={{ backgroundColor: dot }}
                            />
                          ))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Context Token Limit */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[var(--text-sub)] text-xs font-medium font-mono-code">
                    Conversation Context Window
                  </label>
                  <span className="font-mono-code text-[11px] text-[var(--accent-primary)] font-semibold">
                    {tokenLimit === 'unlimited' || tokenLimit === '0'
                      ? 'Full Chat (Unlimited)'
                      : tokenLimit === '6'
                      ? '6 messages (Default)'
                      : `${tokenLimit} messages`}
                  </span>
                </div>

                {/* 4-Option Stepped Slider */}
                <input
                  type="range"
                  min="0"
                  max="3"
                  step="1"
                  value={tokenLimit === '4' ? 0 : (tokenLimit === '6' || !tokenLimit ? 1 : (tokenLimit === '10' ? 2 : 3))}
                  onChange={(e) => {
                    const idx = parseInt(e.target.value, 10);
                    const mapping = ['4', '6', '10', 'unlimited'];
                    setTokenLimit(mapping[idx] || '6');
                  }}
                  className="w-full cursor-pointer"
                  style={{ accentColor: 'var(--accent-primary)' }}
                />

                {/* 4 Clickable Quick Selectors */}
                <div className="grid grid-cols-4 gap-1.5 mt-2.5">
                  {[
                    { val: '4', label: '4 msgs', sub: 'Fast' },
                    { val: '6', label: '6 msgs', sub: 'Default' },
                    { val: '10', label: '10 msgs', sub: 'Deep' },
                    { val: 'unlimited', label: 'Full Chat', sub: 'Unlimited' }
                  ].map((opt) => {
                    const isSelected = tokenLimit === opt.val || (!tokenLimit && opt.val === '6');
                    return (
                      <motion.button
                        key={opt.val}
                        type="button"
                        whileTap={buttonTap}
                        onClick={() => setTokenLimit(opt.val)}
                        className={`p-2 rounded-xl text-center border transition-colors cursor-pointer ${
                          isSelected
                            ? 'theme-pill-active shadow-sm'
                            : 'bg-[var(--bg-chip)] border-[var(--border-subtle)] text-[var(--text-sub)] hover:text-[var(--text-main)] hover:bg-[var(--bg-chip-hover)]'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[9px] text-[var(--text-muted)] font-mono-code">{opt.sub}</div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Auto Scroll & Enter-to-Send Toggles */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <div>
                    <span className="text-xs font-semibold text-[var(--text-main)] block">Auto-scroll on Stream</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Automatically follow generative streaming tokens</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoScroll}
                    onChange={(e) => setAutoScroll(e.target.checked)}
                    className="w-4 h-4 cursor-pointer rounded"
                    style={{ accentColor: 'var(--accent-primary)' }}
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <div>
                    <span className="text-xs font-semibold text-[var(--text-main)] block">Enter to Send</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Use Shift + Enter for multi-line line breaks</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={enterToSend}
                    onChange={(e) => setEnterToSend(e.target.checked)}
                    className="w-4 h-4 cursor-pointer rounded"
                    style={{ accentColor: 'var(--accent-primary)' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-[var(--border-subtle)] pt-4 mt-6">
          <motion.button
            whileTap={buttonTap}
            onClick={onClose}
            type="button"
            className="px-4 py-2 rounded-xl bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] text-[var(--text-sub)] hover:text-[var(--text-main)] text-xs font-medium transition-colors cursor-pointer"
          >
            Cancel
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={buttonTap}
            onClick={handleSave}
            type="button"
            className="px-5 py-2 rounded-xl theme-btn-accent text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
          >
            {savedSuccess ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Saved!</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}
