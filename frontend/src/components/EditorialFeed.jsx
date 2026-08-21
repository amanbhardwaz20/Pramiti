import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Copy, Check, Terminal, Play, RotateCcw
} from 'lucide-react';
import { motion } from 'framer-motion';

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
            <button
              onClick={() => onPreview(value)}
              className="px-2.5 py-1 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 text-[11px] font-mono-code flex items-center gap-1 transition-all cursor-pointer shadow-sm"
            >
              <Play className="w-3 h-3" />
              <span>Preview</span>
            </button>
          )}

          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-all cursor-pointer"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Code Text with Monospace */}
      <pre className="p-4 text-xs sm:text-sm font-mono-code text-[var(--code-text)] overflow-x-auto leading-relaxed selection:bg-violet-500/30">
        <code>{value}</code>
      </pre>
    </div>
  );
}

// 3-Dot Blinking Gemini-Style Loading State
function BlinkingLoader() {
  return (
    <div className="flex items-center gap-1.5 py-2 px-1">
      <span className="w-2.5 h-2.5 rounded-full bg-violet-500 animate-pulse [animation-duration:900ms]" />
      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse [animation-duration:900ms] [animation-delay:200ms]" />
      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse [animation-duration:900ms] [animation-delay:400ms]" />
    </div>
  );
}

export default function EditorialFeed({
  messages = [],
  isStreaming = false,
  user,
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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex justify-end w-full"
            >
              {/* Gemini User Bubble Box */}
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

        // Check if Pramiti is waiting to stream first token
        const isAwaitingFirstToken = isStreaming && isLast && (!msg.content || msg.content.trim() === '');

        // If Pramiti has not replied yet, just show avatar and 3 blinking dots without a bubble
        if (isAwaitingFirstToken) {
          return (
            <motion.div
              key={msg.id || `msg-${index}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3 w-full my-2"
            >
              <div className="w-8 h-8 rounded-xl overflow-hidden border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-elevated)] shadow-sm flex items-center justify-center shrink-0">
                <img src="/logo.png" alt="Pramiti Avatar" className="w-full h-full object-cover rounded-[10px]" />
              </div>
              <BlinkingLoader />
            </motion.div>
          );
        }

        // Assistant Gemini Bubble Box (dynamically rendered once reply text starts)
        return (
          <motion.div
            key={msg.id || `msg-${index}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex items-start gap-3 w-full"
          >
            {/* Pramiti Logo Avatar */}
            <div className="w-8 h-8 rounded-xl overflow-hidden border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-elevated)] shadow-sm flex items-center justify-center shrink-0 mt-1">
              <img src="/logo.png" alt="Pramiti Avatar" className="w-full h-full object-cover rounded-[10px]" />
            </div>

            {/* Assistant Response Bubble Container (Like Gemini) */}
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

              {/* Generated Visual Artifact */}
              {msg.generatedImage && (
                <div className="my-3 rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-black/60 shadow-xl relative max-w-xl group">
                  <img
                    src={msg.generatedImage}
                    alt="Synthesized Visual"
                    className="w-full max-h-[440px] object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs text-white/90 font-mono-code">
                        Generated Visual
                      </span>
                      <a
                        href={msg.generatedImage}
                        download="pramiti-visual.png"
                        className="px-3 py-1 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-mono-code flex items-center gap-1"
                      >
                        Export
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Markdown Body with High-Contrast Clear Typography */}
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
                <div className="flex items-center gap-2 pt-2 select-none border-t border-[var(--border-subtle)] mt-2">
                  <button
                    onClick={() => handleCopyMessage(msg.content, index)}
                    className="px-2.5 py-1 rounded-xl bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] text-[var(--text-sub)] hover:text-[var(--text-main)] text-xs font-mono-code flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  {isLast && onRegenerate && (
                    <button
                      onClick={onRegenerate}
                      className="px-2.5 py-1 rounded-xl bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] text-[var(--text-sub)] hover:text-[var(--text-main)] text-xs font-mono-code flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Regenerate</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
