import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Copy, Check, Terminal, Play, RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MOTION_EASE, MOTION_DURATION, buttonTap } from '../config/motion';

// Code Block with macOS Window Bar & 1-Click Copy / Sandbox Runner
function EditorialCodeBlock({ language, value, onPreview }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isPreviewable = ['html', 'jsx', 'javascript', 'js', 'react', 'svg'].includes(language?.toLowerCase());

  return (
    <div className="my-4 rounded-2xl bg-[var(--code-bg)] border border-[var(--border-strong)] shadow-lg overflow-hidden group">
      {/* macOS Terminal Window Bar */}
      <div className="px-4 py-2 bg-black/25 border-b border-white/5 flex items-center justify-between select-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
          </div>
          <span className="text-[11px] font-mono-code text-neutral-400 pl-2 font-medium">
            {language || 'code'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isPreviewable && onPreview && (
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={buttonTap}
              onClick={() => onPreview(value)}
              className="px-2.5 py-1 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 text-[11px] font-mono-code flex items-center gap-1 transition-colors cursor-pointer shadow-sm"
            >
              <Play className="w-3 h-3" />
              <span>Preview</span>
            </motion.button>
          )}

          <motion.button
            whileTap={buttonTap}
            onClick={handleCopy}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            title="Copy Code"
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.span
                  key="check"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.15, ease: MOTION_EASE.pop }}
                  className="block"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="block"
                >
                  <Copy className="w-3.5 h-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Code Text with Monospace */}
      <pre className="p-4 text-xs sm:text-sm font-mono-code text-[var(--code-text)] overflow-x-auto leading-relaxed selection:bg-violet-500/30">
        <code>{value}</code>
      </pre>
    </div>
  );
}

// Fluid Wave 3-Dot Loader
function BlinkingLoader() {
  const dots = [
    'bg-violet-500',
    'bg-indigo-400',
    'bg-amber-400',
  ];
  return (
    <div className="flex items-center gap-1.5 py-2 px-1">
      {dots.map((color, idx) => (
        <motion.span
          key={idx}
          animate={{ y: [0, -5, 0], opacity: [0.45, 1, 0.45] }}
          transition={{
            duration: 0.85,
            repeat: Infinity,
            delay: idx * 0.14,
            ease: 'easeInOut',
          }}
          className={`w-2.5 h-2.5 rounded-full ${color}`}
        />
      ))}
    </div>
  );
}

export default function EditorialFeed({
  messages = [],
  isStreaming = false,
  onRegenerate,
  onPreviewCode
}) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleCopyMessage = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="w-full space-y-6 pb-16">
      {messages.map((msg, index) => {
        const isUser = msg.role === 'user';
        const isLast = index === messages.length - 1;

        if (isUser) {
          return (
            <motion.div
              key={msg.id || `msg-${index}`}
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: MOTION_DURATION.standard, ease: MOTION_EASE.premium }}
              className="flex justify-end w-full"
            >
              {/* User Bubble Box */}
              <div className="max-w-[85%] sm:max-w-2xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] rounded-3xl rounded-tr-sm px-5 py-3.5 shadow-sm text-[var(--text-main)]">
                <p className="text-sm sm:text-base font-normal leading-relaxed whitespace-pre-wrap font-sans">
                  {msg.content}
                </p>

                {/* Attached Media / Files */}
                {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)]">
                    {msg.attachments.map((att, aIdx) => (
                      <div
                        key={aIdx}
                        className="flex items-center gap-2 px-3 py-1 rounded-xl bg-[var(--bg-chip)] border border-[var(--border-chip)] text-xs text-[var(--text-main)]"
                      >
                        {att.isImage ? (
                          <img src={att.dataUrl} alt={att.name} className="w-6 h-6 rounded object-cover" />
                        ) : (
                          <Terminal className="w-3.5 h-3.5 text-violet-400" />
                        )}
                        <span className="font-mono-code text-[11px]">{att.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          );
        }

        const isAwaitingFirstToken = isStreaming && isLast && (!msg.content || msg.content.trim() === '');

        if (isAwaitingFirstToken) {
          return (
            <motion.div
              key={msg.id || `msg-${index}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: MOTION_EASE.premium }}
              className="flex items-center gap-3 w-full my-2"
            >
              <div className="w-8 h-8 rounded-xl overflow-hidden border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-elevated)] shadow-sm flex items-center justify-center shrink-0">
                <img src="/logo.png" alt="Pramiti Avatar" className="w-full h-full object-cover rounded-[10px]" />
              </div>
              <BlinkingLoader />
            </motion.div>
          );
        }

        return (
          <motion.div
            key={msg.id || `msg-${index}`}
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: MOTION_DURATION.standard, ease: MOTION_EASE.premium }}
            className="flex items-start gap-3 w-full"
          >
            {/* Pramiti Logo Avatar */}
            <div className="w-8 h-8 rounded-xl overflow-hidden border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-elevated)] shadow-sm flex items-center justify-center shrink-0 mt-1">
              <img src="/logo.png" alt="Pramiti Avatar" className="w-full h-full object-cover rounded-[10px]" />
            </div>

            {/* Assistant Response Container */}
            <div className="flex-1 max-w-[92%] sm:max-w-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl rounded-tl-sm p-4 sm:p-5 shadow-sm space-y-2">
              {/* Header: Persona Badge */}
              <div className="flex items-center gap-2 select-none mb-1">
                <span className="text-xs font-bold text-[var(--text-main)] font-mono-code">
                  Pramiti
                </span>
                {msg.persona && (
                  <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-[var(--bg-chip)] border border-[var(--border-chip)] text-amber-500 font-medium capitalize">
                    {msg.persona.replace('_', ' ')}
                  </span>
                )}
              </div>

              {/* Markdown Body */}
              <div className="prose prose-invert max-w-none text-[var(--text-main)] text-[15px] sm:text-base leading-[1.75] tracking-normal font-sans space-y-2.5">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ node, ...props }) => (
                      <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-main)] tracking-tight mt-5 mb-2.5 font-sans" {...props} />
                    ),
                    h2: ({ node, ...props }) => (
                      <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-main)] tracking-tight mt-4 mb-2 pb-1 border-b border-[var(--border-subtle)] font-sans" {...props} />
                    ),
                    h3: ({ node, ...props }) => (
                      <h3 className="text-base font-semibold text-violet-400 tracking-normal mt-3 mb-1.5 font-sans" {...props} />
                    ),
                    p: ({ node, ...props }) => (
                      <p className="text-[var(--text-main)] font-normal leading-[1.75] my-2" {...props} />
                    ),
                    strong: ({ node, ...props }) => (
                      <strong className="font-bold text-[var(--text-main)]" {...props} />
                    ),
                    blockquote: ({ node, ...props }) => (
                      <blockquote className="border-l-3 border-violet-400 bg-[var(--bg-chip)]/40 rounded-r-xl py-2 px-3.5 my-3 text-[var(--text-main)] italic text-sm sm:text-base" {...props} />
                    ),
                    ul: ({ node, ...props }) => (
                      <ul className="list-disc list-outside pl-5 space-y-1 my-2 text-[var(--text-main)]" {...props} />
                    ),
                    ol: ({ node, ...props }) => (
                      <ol className="list-decimal list-outside pl-5 space-y-1 my-2 text-[var(--text-main)]" {...props} />
                    ),
                    li: ({ node, ...props }) => (
                      <li className="leading-[1.7] text-[var(--text-main)]" {...props} />
                    ),
                    table: ({ node, ...props }) => (
                      <div className="overflow-x-auto my-3 rounded-xl border border-[var(--border-subtle)]">
                        <table className="w-full text-left text-xs sm:text-sm border-collapse" {...props} />
                      </div>
                    ),
                    thead: ({ node, ...props }) => (
                      <thead className="bg-[var(--bg-elevated)] text-[var(--text-main)] font-semibold border-b border-[var(--border-subtle)]" {...props} />
                    ),
                    th: ({ node, ...props }) => (
                      <th className="px-3 py-2 text-[var(--text-main)] font-bold" {...props} />
                    ),
                    td: ({ node, ...props }) => (
                      <td className="px-3 py-2 text-[var(--text-main)] border-t border-[var(--border-subtle)]" {...props} />
                    ),
                    code({ node, inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      const codeString = String(children).replace(/\n$/, '');

                      if (!inline && match) {
                        return (
                          <EditorialCodeBlock
                            language={match[1]}
                            value={codeString}
                            onPreview={onPreviewCode}
                          />
                        );
                      }
                      return (
                        <code className="px-1.5 py-0.5 rounded-md bg-[var(--bg-chip)] text-violet-300 dark:text-violet-300 font-mono-code text-[12px] font-semibold border border-[var(--border-chip)]" {...props}>
                          {children}
                        </code>
                      );
                    }
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>

              {/* Footer Actions */}
              {!isStreaming && msg.content && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-center gap-2 pt-2 select-none border-t border-[var(--border-subtle)] mt-2"
                >
                  <motion.button
                    whileTap={buttonTap}
                    onClick={() => handleCopyMessage(msg.content, index)}
                    className="px-2.5 py-1 rounded-xl bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] text-[var(--text-sub)] hover:text-[var(--text-main)] text-xs font-mono-code flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </motion.button>

                  {isLast && onRegenerate && (
                    <motion.button
                      whileTap={buttonTap}
                      onClick={onRegenerate}
                      className="px-2.5 py-1 rounded-xl bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] text-[var(--text-sub)] hover:text-[var(--text-main)] text-xs font-mono-code flex items-center gap-1.5 transition-colors cursor-pointer group"
                    >
                      <RotateCcw className="w-3 h-3 transition-transform duration-300 group-hover:-rotate-90" />
                      <span>Regenerate</span>
                    </motion.button>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
