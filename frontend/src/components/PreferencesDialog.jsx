import React, { useState } from 'react';
import { X, Check, Trash2 } from 'lucide-react';
import { Dialog, TactileButton } from './ui/motion';

export default function PreferencesDialog({ open, onClose }) {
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
    }, 320);
  };

  return (
    <Dialog open={open} onClose={onClose} className="max-w-md overflow-hidden">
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

      <div className="p-5 space-y-5">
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
                    ? 'bg-[var(--btn-bg)] text-[var(--btn-fg)] border-transparent'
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

        <div className="space-y-3 pt-2 border-t border-[var(--border)]">
          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span>
              <span className="block font-medium">Enter to send</span>
              <span className="text-[11px] text-[var(--fg-muted)]">Shift + Enter inserts a newline</span>
            </span>
            <input
              type="checkbox"
              checked={enterToSend}
              onChange={(e) => setEnterToSend(e.target.checked)}
              className="w-4 h-4 accent-white cursor-pointer"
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
              className="w-4 h-4 accent-white cursor-pointer"
            />
          </label>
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
      </div>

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
          className="px-4 py-1.5 rounded-lg bg-[var(--btn-bg)] hover:bg-[var(--btn-hover)] text-[var(--btn-fg)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {saved && <Check className="w-3.5 h-3.5" />}
          <span>{saved ? 'Saved' : 'Save'}</span>
        </TactileButton>
      </div>
    </Dialog>
  );
}
