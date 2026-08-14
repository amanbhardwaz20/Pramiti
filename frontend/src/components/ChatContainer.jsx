import React, { useRef, useEffect, useState } from 'react';
import MessageBubble from './MessageBubble';
import GeminiLoadingIndicator from './GeminiLoadingIndicator';
import { useThemeContext } from '../context/ThemeContext';

export default function ChatContainer({
  messages = [],
  isStreaming = false,
  user,
  onCopyCode,
  onPreviewCode,
  onRegenerate
}) {
  const { activeTheme } = useThemeContext();
  const parentRef = useRef(null);
  const [userHasScrolled, setUserHasScrolled] = useState(false);

  const safeMessages = Array.isArray(messages) ? messages : [];

  // Reset userHasScrolled when streaming starts or new message is added
  const prevMessagesLengthRef = useRef(safeMessages.length);
  useEffect(() => {
    if (safeMessages.length !== prevMessagesLengthRef.current || isStreaming) {
      setUserHasScrolled(false);
      prevMessagesLengthRef.current = safeMessages.length;
    }
  }, [safeMessages.length, isStreaming]);

  // Handle scroll events to detect if user manually scrolled up
  const handleScroll = () => {
    if (!parentRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = parentRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    setUserHasScrolled(distanceFromBottom > 80);
  };

  // Auto-scroll to bottom as streaming tokens arrive if user hasn't manually scrolled up and setting is enabled
  useEffect(() => {
    const isAutoScrollEnabled = localStorage.getItem('pramiti_auto_scroll') !== 'false';
    if (isAutoScrollEnabled && !userHasScrolled && parentRef.current) {
      parentRef.current.scrollTop = parentRef.current.scrollHeight;
    }
  }, [safeMessages, isStreaming, userHasScrolled]);

  const lastMessage = safeMessages[safeMessages.length - 1];
  const isWaitingInitialToken = isStreaming && lastMessage?.role === 'assistant' && !lastMessage?.content;

  const isPureLight = activeTheme === 'pure-light';

  return (
    <div
      ref={parentRef}
      onScroll={handleScroll}
      className="flex-1 min-h-0 w-full overflow-y-auto space-y-4 sm:space-y-6 py-4 sm:py-6 pb-28 sm:pb-16 px-2.5 sm:px-4 scroll-smooth"
    >
      {/* Empty State Welcome Screen featuring Pramiti Logo */}
      {safeMessages.length === 0 && !isStreaming && (
        <div className="flex flex-col items-center justify-center my-auto py-12 px-4 text-center select-none animate-in fade-in duration-300">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl overflow-hidden shadow-2xl border border-[var(--border-color)] mb-6 p-1 bg-[var(--secondary-bg)] transform hover:scale-105 transition-all">
            <img src="/pramiti-logo.png" alt="Pramiti AI Logo" className="w-full h-full object-cover rounded-2xl" />
          </div>
          {isPureLight ? (
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2 text-[var(--hero-title,#0f172a)]">
              Welcome to Pramiti AI
            </h2>
          ) : (
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--hero-title,#ffffff)] tracking-tight mb-2">
              Welcome to <span className="text-[var(--primary-hover)]">Pramiti AI</span>
            </h2>
          )}
          <p className="text-xs sm:text-sm text-[var(--hero-subtitle,#475569)] max-w-md leading-relaxed">
            Your developer AI assistant created by <span className="font-semibold text-[var(--text-primary)]">Aman Mishra</span>. Ask questions, generate code, analyze architectures, or attach files to start.
          </p>
        </div>
      )}

      <div className="w-full flex flex-col space-y-6">
        {safeMessages.map((msg, index) => {
          const isLast = index === safeMessages.length - 1;

          return (
            <MessageBubble
              key={msg.id || `msg-${index}`}
              message={msg}
              isStreaming={isStreaming && isLast}
              user={user}
              onRegenerate={isLast && msg.role === 'assistant' ? onRegenerate : null}
            />
          );
        })}

        {/* Gemini-Style Loading Indicator */}
        {isWaitingInitialToken && (
          <div className="pt-2 flex justify-start w-full">
            <GeminiLoadingIndicator />
          </div>
        )}

        {/* Buffer Spacer Element */}
        <div className="h-8 flex-shrink-0" />
      </div>
    </div>
  );
}