import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Copy, Check, Sparkles, Terminal, Play, RotateCcw, 
  Clock, ShieldAlert, Cpu, Share2, Layers, ExternalLink,
  User
} from 'lucide-react';
import { motion } from 'framer-motion';

// Code Block with macOS Styling & 1-Click Copy / Sandbox Runner
function EditorialCodeBlock({ language, value, onPreview }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isPreviewable = ['html', 'jsx', 'javascript', 'js', 'react', 'svg'].includes(language?.toLowerCase());

  return (
    <div className="my-5 rounded-2xl bg-[var(--code-bg)] border border-[var(--border-strong)] shadow-xl overflow-hidden group">
      {/* macOS Terminal Window Bar */}
      <div className="px-4 py-2.5 bg-black/25 border-b border-white/5 flex items-center justify-between select-none">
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
    <div className="flex items-center gap-2 py-3 px-1">
      <span className="w-2.5 h-2.5 rounded-full bg-violet-500 animate-pulse [animation-duration:1s]" />
      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse [animation-duration:1s] [animation-delay:200ms]" />
      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse [animation-duration:1s] [animation-delay:400ms]" />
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
    <div className="w-full space-y-8 pb-16">
      {messages.map((msg, index) => {
        const isUser = msg.role === 'user';
        const isLast = index === messages.length - 1;

        if (isUser) {
          return (
            <motion.div
              key={msg.id || `msg-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex justify-end w-full"
            >
              {/* Gemini-Style User Bubble Pill */}
              <div className="max-w-[85%] sm:max-w-2xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] rounded-3xl rounded-tr-sm px-5 py-3.5 shadow-md text-[var(--text-main)]">
                <p className="text-sm sm:text-base font-normal leading-relaxed whitespace-pre-wrap font-sans">
                  {msg.content}
                </p>

                {/* Attached Media / Files */}
                {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)]">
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

        // Assistant Gemini-Style Stream Box
        const showLoader = isStreaming && isLast && (!msg.content || msg.content.trim() === '');

        return (
          <motion.div
            key={msg.id || `msg-${index}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="flex items-start gap-3 sm:gap-4 w-full"
          >
            {/* Pramiti Logo Avatar */}
            <div className="w-8 h-8 rounded-xl overflow-hidden border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-elevated)] shadow-sm flex items-center justify-center shrink-0 mt-1">
              <img src="/logo.png" alt="Pramiti Avatar" className="w-full h-full object-cover rounded-[10px]" />
            </div>

            {/* Assistant Content Container */}
            <div className="flex-1 min-w-0 space-y-2">
              {/* Header: Persona Badge & Ephemeral indicator */}
              <div className="flex items-center justify-between select-none">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[var(--text-main)] font-mono-code">
                    Pramiti
                  </span>
                  {msg.persona && (
                    <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-[var(--bg-chip)] border border-[var(--border-chip)] text-amber-500 font-medium capitalize">
                      {msg.persona.replace('_', ' ')}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-[10px] font-mono-code text-[var(--text-muted)]">
                  <Clock className="w-3 h-3 text-violet-400" />
                  <span className="hidden sm:inline">Ephemeral Protection</span>
                </div>
              </div>

              {/* 3-Dot Blinking Gemini-Style Loader if empty stream */}
              {showLoader ? (
                <BlinkingLoader />
              ) : (
                <>
                  {/* Generated Visual Artifact */}
                  {msg.generatedImage && (
                    <div className="my-4 rounded-3xl overflow-hidden border border-[var(--border-strong)] bg-black/60 shadow-2xl relative max-w-xl group">
                      <img
                        src={msg.generatedImage}
                        alt="Synthesized Visual"
                        className="w-full max-h-[460px] object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs text-white/90 font-mono-code">
                            Generated Visual (7-Min In-Memory Cache)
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

                  {/* Markdown Body */}
                  <div className="prose prose-invert max-w-none text-[var(--text-main)] text-sm sm:text-base leading-relaxed tracking-normal font-sans space-y-3">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        h1: ({ node, ...props }) => (
                          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-main)] tracking-tight mt-5 mb-2.5" {...props} />
                        ),
                        h2: ({ node, ...props }) => (
                          <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-main)] tracking-tight mt-4 mb-2 pb-1 border-b border-[var(--border-subtle)]" {...props} />
                        ),
                        h3: ({ node, ...props }) => (
                          <h3 className="text-sm sm:text-base font-semibold text-violet-400 tracking-normal mt-3 mb-1.5" {...props} />
                        ),
                        p: ({ node, ...props }) => (
                          <p className="text-[var(--text-sub)] leading-relaxed my-2" {...props} />
                        ),
                        strong: ({ node, ...props }) => (
                          <strong className="font-semibold text-[var(--text-main)]" {...props} />
                        ),
                        blockquote: ({ node, ...props }) => (
                          <blockquote className="border-l-2 border-amber-400/80 pl-4 my-3 font-serif-luxury italic text-amber-500 text-base" {...props} />
                        ),
                        ul: ({ node, ...props }) => (
                          <ul className="list-disc list-outside pl-5 space-y-1 my-2.5 text-[var(--text-sub)]" {...props} />
                        ),
                        ol: ({ node, ...props }) => (
                          <ol className="list-decimal list-outside pl-5 space-y-1 my-2.5 text-[var(--text-sub)]" {...props} />
                        ),
                        li: ({ node, ...props }) => (
                          <li className="leading-relaxed text-[var(--text-sub)]" {...props} />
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
                            <code className="px-1.5 py-0.5 rounded-md bg-[var(--bg-chip)] text-violet-400 font-mono-code text-[12px] border border-[var(--border-subtle)]" {...props}>
                              {children}
                            </code>
                          );
                        }
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </>
              )}

              {/* Footer Actions */}
              {!isStreaming && msg.content && (
                <div className="flex items-center gap-2 pt-2 select-none">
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
                        <span>Copy Text</span>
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
