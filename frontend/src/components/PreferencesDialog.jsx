import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Trash2 } from 'lucide-react';
import { useThemeContext, THEMES } from '../context/ThemeContext';
import { Dialog, AnimatedTabs, TactileButton, EASE_OUT } from './ui/primitives';

export default function PreferencesDialog({ open, onClose }) {
  const { activeTheme, changeTheme } = useThemeContext();
  const [tab, setTab] = useState('general');

  const [tokenLimit, setTokenLimit] = useState(() => localStorage.getItem('pramiti_token_limit') || '6');
  const [customPrompt, setCustomPrompt] = useState(() => localStorage.getItem('pramiti_custom_system_prompt') || '');
  const [autoScroll, setAutoScroll] = useState(() => localStorage.getItem('pramiti_auto_scroll') !== 'false');
  const [enterToSend, setEnterToSend] = useState(() => localStorage.getItem('pramiti_enter_to_send') !== 'false');
  const [cleared, setCleared] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleClearCache = () => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('pramiti_msgs_') || k.includes('_saved_threads') || k.includes('_msgs_'))) {
        keys.push(k);
      }
    }
    keys.forEach((k) => localStorage.removeItem(k));
    setCleared(true);
    setTimeout(() => setCleared(false), 2000);
  };

  const handleSave = () => {
    localStorage.setItem('pramiti_token_limit', tokenLimit);
    localStorage.setItem('pramiti_custom_system_prompt', customPrompt);
    localStorage.setItem('pramiti_auto_scroll', String(autoScroll));
    localStorage.setItem('pramiti_enter_to_send', String(enterToSend));
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 350);
  };

  return (
    <Dialog open={open} onClose={onClose} className="max-w-md overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <h2 className="text-sm font-semibold">Preferences</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preferences"
          className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="px-5 pt-4">
        <AnimatedTabs
          layoutId="prefs-tab"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'general', label: 'Appearance' },
            { value: 'context', label: 'Context & Cache' },
          ]}
        />
      </div>

      {/* Body */}
      <div className="p-5 min-h-[260px]">
        <AnimatePresence mode="wait" initial={false}>
          {tab === 'general' ? (
            <motion.div
              key="general"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="space-y-5"
            >
              {/* Theme Picker */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--fg-secondary)]">Theme</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {Object.values(THEMES).map((t) => {
                    const selected = activeTheme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => changeTheme(t.id)}
                        className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                          selected
                            ? 'border-[var(--fg)] bg-[var(--bg-elevated)]'
                            : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium">{t.name}</span>
                          {selected && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <div className="flex items-center gap-1">
                          {t.swatch.map((hex) => (
                            <span
                              key={hex}
                              className="w-4 h-4 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
                <label className="flex items-center justify-between text-xs cursor-pointer">
                  <span>
                    <span className="block font-medium">Enter to send</span>
                    <span className="text-[11px] text-[var(--fg-muted)]">Shift + Enter inserts a newline</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={enterToSend}
                    onChange={(e) => setEnterToSend(e.target.checked)}
                    className="w-4 h-4 accent-[var(--fg)] cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between text-xs cursor-pointer">
                  <span>
                    <span className="block font-medium">Auto-scroll</span>
                    <span className="text-[11px] text-[var(--fg-muted)]">Follow streaming replies</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={autoScroll}
                    onChange={(e) => setAutoScroll(e.target.checked)}
                    className="w-4 h-4 accent-[var(--fg)] cursor-pointer"
                  />
                </label>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="context"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--fg-secondary)]">Context window</span>
                  <span className="font-mono-ui text-[11px] text-[var(--fg-muted)]">
                    {tokenLimit === 'unlimited' ? 'Unlimited' : `${tokenLimit} msgs`}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {['4', '6', '10', 'unlimited'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTokenLimit(val)}
                      className={`py-1.5 rounded-md border text-xs font-mono-ui cursor-pointer transition-colors ${
                        tokenLimit === val
                          ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] border-transparent'
                          : 'border-[var(--border)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {val === 'unlimited' ? 'All' : val}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--fg-secondary)]">
                  Custom instructions
                </label>
                <textarea
                  rows={3}
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Optional rules prepended to every chat..."
                  className="w-full p-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] focus:border-[var(--border-strong)] text-xs outline-none resize-none placeholder:text-[var(--fg-muted)]"
                />
              </div>

              <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium">Local message cache</div>
                  <div className="text-[11px] text-[var(--fg-muted)]">Server threads purge after 7 days</div>
                </div>
                <TactileButton
                  type="button"
                  onClick={handleClearCache}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] hover:border-[var(--danger)]/40 hover:text-[var(--danger)] text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {cleared ? <Check className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
                  <span>{cleared ? 'Cleared' : 'Clear'}</span>
                </TactileButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5 border-t border-[var(--border)] flex items-center justify-end gap-2">
        <TactileButton
          type="button"
          onClick={onClose}
          className="px-3.5 py-1.5 rounded-lg text-xs text-[var(--fg-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer transition-colors"
        >
          Cancel
        </TactileButton>
        <TactileButton
          type="button"
          onClick={handleSave}
          className="px-4 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-fg)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {saved && <Check className="w-3.5 h-3.5" />}
          <span>{saved ? 'Saved' : 'Save'}</span>
        </TactileButton>
      </div>
    </Dialog>
  );
}
