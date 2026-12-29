import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'motion/react';
import { RotateCcw, Play } from 'lucide-react';
import { PERSONA_META } from '../config/studio';
import { CopyButton, TactileButton, EASE_ENTER } from './ui/motion';

function CodeBlock({ language, value, onPreview }) {
  const canPreview = ['html', 'svg', 'xml'].includes((language || '').toLowerCase());

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--code-bg)] text-zinc-200">
      <div className="h-9 px-3.5 bg-[var(--code-bar)] border-b border-[var(--border)] flex items-center justify-between text-[11px] font-mono-ui text-[var(--fg-muted)]">
        <span>{language || 'text'}</span>
        <div className="flex items-center gap-3">
          {canPreview && onPreview && (
            <button
              type="button"
              onClick={() => onPreview(value)}
              className="inline-flex items-center gap-1 hover:text-[var(--fg)] transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3" />
              <span>Preview</span>
            </button>
          )}
          <CopyButton text={value} label className="hover:text-[var(--fg)]" />
        </div>
      </div>
      <pre className="p-4 text-[13px] leading-relaxed font-mono-ui overflow-x-auto">
        <code>{value}</code>
      </pre>
    </div>
  );
}

function TypingWave({ color }) {
  return (
    <div className="flex items-center gap-1.5 py-2">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -4, 0], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 0.95, repeat: Infinity, delay: i * 0.14, ease: 'easeInOut' }}
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
}

export default function MessageFeed({
  messages = [],
  isStreaming = false,
  activePersona = 'female_assistant',
  onRegenerate,
  onPreviewCode,
}) {
  const meta = PERSONA_META[activePersona] || PERSONA_META.female_assistant;

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-6 pt-6 pb-8 space-y-7">
      {messages.map((msg, idx) => {
        const isUser = msg.role === 'user';
        const isLast = idx === messages.length - 1;
        const waiting = !isUser && isStreaming && isLast && !(msg.content || '').trim();

        if (isUser) {
          return (
            <motion.div
              key={msg.id || idx}
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.28, ease: EASE_ENTER }}
              className="flex justify-end"
            >
              <div className="max-w-[85%] sm:max-w-[78%] rounded-2xl rounded-tr-sm px-4 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border)] text-[14px] sm:text-[15px] leading-relaxed text-[var(--fg)] whitespace-pre-wrap break-words">
                {msg.content}
                {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-[var(--border)] flex flex-wrap gap-1.5">
                    {msg.attachments.map((att, i) => (
                      <div
                        key={i}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border)] text-[11px] font-mono-ui text-[var(--fg-secondary)]"
                      >
                        {(att.data || att.dataUrl) && (att.type === 'image' || att.isImage) && (
                          <img
                            src={att.data || att.dataUrl}
                            alt={att.name}
                            className="w-4 h-4 rounded-sm object-cover"
                          />
                        )}
                        <span className="truncate max-w-[140px]">{att.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          );
        }

        return (
          <motion.div
            key={msg.id || idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_ENTER }}
            className="space-y-1.5"
          >
            <div className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">
              <motion.span
                animate={isStreaming && isLast ? { scale: [1, 1.35, 1] } : { scale: 1 }}
                transition={{ duration: 1.2, repeat: isStreaming && isLast ? Infinity : 0 }}
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: meta.accent }}
              />
              <span className="font-medium text-[var(--fg)]">{meta.name}</span>
            </div>

            <div className="pl-3.5 text-[14.5px] sm:text-[15px] leading-[1.72] text-[var(--fg)] break-words">
              {waiting ? (
                <TypingWave color={meta.accent} />
              ) : (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: (props) => <h1 className="text-xl font-semibold mt-5 mb-2 tracking-tight" {...props} />,
                    h2: (props) => <h2 className="text-lg font-semibold mt-5 mb-2 tracking-tight" {...props} />,
                    h3: (props) => <h3 className="text-base font-semibold mt-4 mb-1.5" {...props} />,
                    p: (props) => <p className="my-2" {...props} />,
                    ul: (props) => <ul className="list-disc pl-5 my-2 space-y-1" {...props} />,
                    ol: (props) => <ol className="list-decimal pl-5 my-2 space-y-1" {...props} />,
                    blockquote: (props) => (
                      <blockquote
                        className="my-3 pl-3.5 border-l-2 border-[var(--border-strong)] text-[var(--fg-secondary)] italic"
                        {...props}
                      />
                    ),
                    table: (props) => (
                      <div className="my-4 overflow-x-auto rounded-lg border border-[var(--border)]">
                        <table className="w-full text-left text-xs sm:text-sm border-collapse" {...props} />
                      </div>
                    ),
                    th: (props) => (
                      <th className="px-3 py-2 bg-[var(--bg-elevated)] font-medium border-b border-[var(--border)]" {...props} />
                    ),
                    td: (props) => (
                      <td className="px-3 py-2 border-t border-[var(--border)]" {...props} />
                    ),
                    a: (props) => (
                      <a
                        className="underline underline-offset-4 text-[var(--fg)] hover:opacity-75"
                        target="_blank"
                        rel="noreferrer"
                        {...props}
                      />
                    ),
                    code({ inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      const value = String(children).replace(/\n$/, '');
                      if (!inline && match) {
                        return <CodeBlock language={match[1]} value={value} onPreview={onPreviewCode} />;
                      }
                      return (
                        <code
                          className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border)] font-mono-ui text-[12.5px]"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              )}

              {!waiting && !(isStreaming && isLast) && msg.content && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className="mt-2.5 flex items-center gap-3 text-xs text-[var(--fg-muted)]"
                >
                  <CopyButton text={msg.content} label className="hover:text-[var(--fg)]" />
                  {isLast && onRegenerate && (
                    <TactileButton
                      type="button"
                      onClick={onRegenerate}
                      className="inline-flex items-center gap-1 hover:text-[var(--fg)] transition-colors cursor-pointer group"
                    >
                      <RotateCcw className="w-3 h-3 transition-transform duration-300 group-hover:-rotate-90" />
                      <span>Retry</span>
                    </TactileButton>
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
