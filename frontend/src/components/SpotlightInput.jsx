import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUp, Paperclip, X, Square
} from 'lucide-react';
import { MOTION_EASE, SPRING_SNAPPY, buttonTap } from '../config/motion';

export const PERSONA_DETAILS = {
  female_assistant: {
    avatar: '🌸',
    label: 'Female Assistant (Pramiti)',
    aura: 'rgba(236, 72, 153, 0.16)',
    heading: (
      <>
        Suno, aaj <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-300 to-violet-300 font-sans not-italic font-bold">kya baat karni hai</span>?
      </>
    ),
    description: 'Warm, playful, and emotionally intelligent Hinglish companion. Coded by Aman Mishra.',
    starters: [
      'Aaj ka mood thoda off hai, cheer me up',
      'Help me write a witty Instagram bio',
      'Let’s brainstorm a weekend plan'
    ]
  },
  coding_specialist: {
    avatar: '💻',
    label: 'Coding Specialist',
    aura: 'rgba(59, 130, 246, 0.16)',
    heading: (
      <>
        Let's build <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 font-sans not-italic font-bold">clean systems</span> together.
      </>
    ),
    description: 'Algorithms, modular architecture, and production code. Engineered with Aman.',
    starters: [
      'Review this React component for performance',
      'Design a rate-limiter middleware in Express',
      'Build an interactive SVG loader in HTML'
    ]
  },
  general_assistant: {
    avatar: '🤖',
    label: 'General Assistant',
    aura: 'rgba(245, 158, 11, 0.16)',
    heading: (
      <>
        Where intelligence meets <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-200 font-sans not-italic font-bold">intuition</span>.
      </>
    ),
    description: 'Multilingual reasoning, factual research, and clear explanations powered by Pramiti AI.',
    starters: [
      'Explain quantum entanglement in simple terms',
      'Compare SQLite vs PostgreSQL for scale',
      'Summarize the latest trends in WebGPU'
    ]
  },
  nobody: {
    avatar: '😏',
    label: 'Nobody',
    aura: 'rgba(244, 63, 94, 0.16)',
    heading: (
      <>
        Smart enough to help. <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-red-300 to-amber-300 font-sans not-italic font-bold">Too bored to care.</span>
      </>
    ),
    description: 'Coded by Aman Mishra. He apologizes for the attitude.',
    starters: [
      'Roast my startup idea in 2 lines',
      'Why is my code always breaking on Fridays?',
      'Give me a brutally honest productivity tip'
    ]
  },
  executive_brief: {
    avatar: '📊',
    label: 'Executive Brief',
    aura: 'rgba(16, 185, 129, 0.16)',
    heading: (
      <>
        Actionable clarity for <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 font-sans not-italic font-bold">high-stakes decisions</span>.
      </>
    ),
    description: 'C-suite executive synthesis, key metrics, and zero fluff curated for rapid decisions.',
    starters: [
      'Draft a 3-bullet Q4 board update',
      'Build a risk matrix for cloud migration',
      'Outline a go-to-market launch checklist'
    ]
  }
};

export default function SpotlightInput({
  onSend,
  isStreaming = false,
  onStop,
  hasMessages = false
}) {
  const [prompt, setPrompt] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-resize textarea height smoothly
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [prompt]);

  const sanitizedPrompt = prompt.replace(/[\s\0]+$/, '');
  const canSend = sanitizedPrompt.trim().length > 0 || attachments.length > 0;

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (isStreaming) {
      onStop && onStop();
      return;
    }
    if (!canSend) return;

    onSend(sanitizedPrompt, attachments);
    setPrompt('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      const reader = new FileReader();
      const isImage = file.type.startsWith('image/');

      reader.onload = (event) => {
        setAttachments((prev) => [
          ...prev,
          {
            id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            name: file.name,
            size: (file.size / 1024).toFixed(1) + ' KB',
            type: file.type,
            isImage,
            dataUrl: event.target.result,
            file
          }
        ]);
      };

      if (isImage) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-1 sm:px-0 relative">
      {/* Ambient focus aura behind dock */}
      <motion.div
        animate={{
          opacity: isFocused || isStreaming ? 0.65 : 0.15,
          scale: isFocused ? 1.02 : 0.98,
        }}
        transition={{ duration: 0.35, ease: MOTION_EASE.premium }}
        className="absolute -inset-1 rounded-[28px] bg-gradient-to-r from-violet-600/25 via-indigo-500/20 to-amber-500/20 blur-xl pointer-events-none"
      />

      {/* Unified Input Bar */}
      <motion.div
        layout
        transition={SPRING_SNAPPY}
        className={`relative rounded-3xl bg-[var(--bg-input)] backdrop-blur-2xl border shadow-[var(--shadow-elevated)] transition-colors overflow-hidden ${
          isFocused
            ? 'border-violet-500/50'
            : 'border-[var(--border-strong)]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileUpload}
          className="hidden"
          accept="image/*,.js,.jsx,.ts,.tsx,.json,.md,.txt,.py,.css,.html"
        />

        {/* Attachment Preview Chips Bar */}
        <AnimatePresence>
          {attachments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: MOTION_EASE.premium }}
              className="px-3 sm:px-4 pt-2.5 pb-1.5 flex flex-wrap gap-2 border-b border-[var(--border-subtle)]"
            >
              {attachments.map((att) => (
                <motion.div
                  key={att.id}
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ duration: 0.18, ease: MOTION_EASE.premium }}
                  className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[var(--bg-chip)] border border-[var(--border-chip)] text-xs text-[var(--text-main)] max-w-[200px]"
                >
                  {att.isImage ? (
                    <img
                      src={att.dataUrl}
                      alt={att.name}
                      className="w-5 h-5 rounded object-cover border border-[var(--border-subtle)]"
                    />
                  ) : (
                    <Paperclip className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                  )}
                  <span className="truncate text-[11px] font-mono-code">{att.name}</span>
                  <button
                    onClick={() => removeAttachment(att.id)}
                    className="p-0.5 hover:bg-[var(--bg-chip-hover)] rounded-full text-[var(--text-muted)] hover:text-[var(--text-main)] ml-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Single Row: Attachment (Left) + Textarea (Center) + Send (Right) */}
        <div className="flex items-end gap-1.5 sm:gap-2 p-1.5 sm:p-2">
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={buttonTap}
            type="button"
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            className="p-2 sm:p-2.5 rounded-full text-[var(--text-sub)] hover:text-[var(--text-main)] hover:bg-[var(--bg-chip)] transition-colors cursor-pointer shrink-0 mb-0.5"
            title="Attach Artifacts / Images"
            aria-label="Attach File"
          >
            <Paperclip className="w-4 h-4 sm:w-5 sm:h-5 text-violet-400" />
          </motion.button>

          <textarea
            ref={textareaRef}
            value={prompt}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={hasMessages ? "Transmit message or instructions..." : "Ask anything or drop files..."}
            rows={1}
            className="flex-1 min-w-0 bg-transparent text-base text-[var(--text-main)] placeholder-[var(--text-muted)] outline-none resize-none no-scrollbar font-sans leading-relaxed tracking-normal max-h-[180px] py-1.5 sm:py-2 px-1"
          />

          {/* Circular Send / Stop Action Button */}
          <div className="shrink-0 mb-0.5">
            <AnimatePresence mode="wait">
              {isStreaming ? (
                <motion.button
                  key="stop"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  whileTap={buttonTap}
                  transition={{ duration: 0.15, ease: MOTION_EASE.premium }}
                  onClick={onStop}
                  className="p-2 sm:p-2.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-400 transition-colors cursor-pointer shadow-md flex items-center justify-center"
                  title="Stop Generating"
                >
                  <Square className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-rose-400" />
                </motion.button>
              ) : (
                <motion.button
                  key="send"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  whileHover={canSend ? { scale: 1.07 } : undefined}
                  whileTap={canSend ? buttonTap : undefined}
                  transition={{ duration: 0.15, ease: MOTION_EASE.premium }}
                  onClick={handleSubmit}
                  disabled={!canSend}
                  className={`p-2 sm:p-2.5 rounded-full flex items-center justify-center transition-colors ${
                    canSend
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/25 hover:shadow-violet-500/40 cursor-pointer'
                      : 'bg-[var(--bg-chip)] text-[var(--text-muted)] opacity-50 cursor-not-allowed'
                  }`}
                  title="Send"
                >
                  <ArrowUp className="w-4 h-4 sm:w-4 sm:h-4" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
