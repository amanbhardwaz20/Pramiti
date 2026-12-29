import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp, Paperclip, X, Square } from 'lucide-react';
import { PERSONA_META } from '../config/studio';
import { processAttachment } from '../utils/fileExtractor';
import { SpotlightFrame, SPRING_UI, EASE_ENTER } from './ui/motion';

export default function Composer({
  onSend,
  isStreaming = false,
  onStop,
  activePersona = 'female_assistant',
}) {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [attachError, setAttachError] = useState(null);
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef(null);
  const fileRef = useRef(null);

  const meta = PERSONA_META[activePersona] || PERSONA_META.female_assistant;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [text]);

  const cleaned = text.replace(/[\s\0]+$/, '');
  const canSend = cleaned.trim().length > 0 || attachments.length > 0;

  const submit = () => {
    if (isStreaming) {
      onStop?.();
      return;
    }
    if (!canSend) return;
    onSend(cleaned, attachments);
    setText('');
    setAttachments([]);
    setAttachError(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    const enterToSend = localStorage.getItem('pramiti_enter_to_send') !== 'false';
    if (enterToSend && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    setAttachError(null);
    for (const file of files) {
      try {
        const processed = await processAttachment(file);
        setAttachments((prev) => [
          ...prev,
          { ...processed, id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` },
        ]);
      } catch (err) {
        setAttachError(err.message);
      }
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-6 safe-bottom pt-2">
      <AnimatePresence>
        {attachError && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="mb-2 px-3 py-1.5 rounded-lg bg-[var(--danger-bg)] text-[var(--danger)] text-xs"
          >
            {attachError}
          </motion.div>
        )}
      </AnimatePresence>

      <SpotlightFrame
        accent={`${meta.accent}12`}
        className={`rounded-2xl border bg-[var(--bg-surface)] transition-colors duration-200 ${
          focused ? 'border-[var(--border-strong)]' : 'border-[var(--border)]'
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          multiple
          onChange={handleFiles}
          className="hidden"
          accept="image/*,.js,.jsx,.ts,.tsx,.py,.html,.css,.json,.md,.txt,.csv,.sql,.pdf"
        />

        <AnimatePresence>
          {attachments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: EASE_ENTER }}
              className="px-3 pt-2.5 flex flex-wrap gap-1.5 overflow-hidden"
            >
              {attachments.map((att) => (
                <motion.div
                  key={att.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={SPRING_UI}
                  className="inline-flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border)] text-[11px] max-w-[180px]"
                >
                  {att.type === 'image' && att.data && (
                    <img
                      src={att.data}
                      alt={att.name}
                      className="w-4 h-4 rounded-sm object-cover shrink-0"
                    />
                  )}
                  <span className="truncate font-mono-ui">{att.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))}
                    className="p-0.5 text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
                    aria-label="Remove attachment"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-end gap-2 p-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => fileRef.current?.click()}
            aria-label="Attach file"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer shrink-0"
          >
            <Paperclip className="w-4 h-4" />
          </motion.button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={meta.placeholder}
            className="flex-1 min-w-0 bg-transparent text-[14px] leading-relaxed text-[var(--fg)] placeholder:text-[var(--fg-muted)] outline-none resize-none max-h-[180px] py-1 no-scrollbar"
          />

          <AnimatePresence mode="wait" initial={false}>
            {isStreaming ? (
              <motion.button
                key="stop"
                type="button"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                whileTap={{ scale: 0.9 }}
                transition={SPRING_UI}
                onClick={onStop}
                aria-label="Stop generating"
                className="w-8 h-8 rounded-lg bg-[var(--danger-bg)] text-[var(--danger)] flex items-center justify-center cursor-pointer shrink-0"
              >
                <Square className="w-3 h-3 fill-current" />
              </motion.button>
            ) : (
              <motion.button
                key="send"
                type="button"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                whileHover={canSend ? { scale: 1.06 } : undefined}
                whileTap={canSend ? { scale: 0.92 } : undefined}
                transition={SPRING_UI}
                onClick={submit}
                disabled={!canSend}
                aria-label="Send message"
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                  canSend
                    ? 'bg-[var(--btn-bg)] hover:bg-[var(--btn-hover)] text-[var(--btn-fg)] cursor-pointer'
                    : 'bg-[var(--bg-elevated)] text-[var(--fg-muted)] cursor-not-allowed'
                }`}
              >
                <ArrowUp className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </SpotlightFrame>

      <div className="mt-1.5 px-1 flex items-center justify-between text-[11px] text-[var(--fg-muted)]">
        <span className="truncate">Shift + Enter for new line</span>
        <span className="font-mono-ui shrink-0 hidden sm:inline">⌘K commands · ⌘N new</span>
      </div>
    </div>
  );
}
