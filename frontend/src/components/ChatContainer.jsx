import React, { useRef, useEffect, useState } from 'react';
import MessageBubble from './MessageBubble';
import GeminiLoadingIndicator from './GeminiLoadingIndicator';
import { useThemeContext } from '../context/ThemeContext';
import { Sparkles, Code, Terminal, ArrowUpRight } from 'lucide-react';

export default function ChatContainer({
  messages = [],
  isStreaming = false,
  user,
  onCopyCode,
  onPreviewCode,
  onRegenerate,
  onSelectPrompt
}) {
  const { activeTheme } = useThemeContext();
  const parentRef = useRef(null);
  const [userHasScrolled, setUserHasScrolled] = useState(false);

  const safeMessages = Array.isArray(messages) ? messages : [];

  const prevMessagesLengthRef = useRef(safeMessages.length);
  useEffect(() => {
    if (safeMessages.length !== prevMessagesLengthRef.current || isStreaming) {
      setUserHasScrolled(false);
      prevMessagesLengthRef.current = safeMessages.length;
    }
  }, [safeMessages.length, isStreaming]);

  const handleScroll = () => {
    if (!parentRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = parentRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    setUserHasScrolled(distanceFromBottom > 80);
  };

  useEffect(() => {
    const isAutoScrollEnabled = localStorage.getItem('pramiti_auto_scroll') !== 'false';
    if (isAutoScrollEnabled && !userHasScrolled && parentRef.current) {
      parentRef.current.scrollTop = parentRef.current.scrollHeight;
    }
  }, [safeMessages, isStreaming, userHasScrolled]);

  const lastMessage = safeMessages[safeMessages.length - 1];
  const isWaitingInitialToken = isStreaming && lastMessage?.role === 'assistant' && !lastMessage?.content;

  const starterPrompts = [
    'Write a clean in-memory rate limiter in Express.js',
    'Hey Pramiti, what are you up to?',
    'Review my React component for performance bottlenecks'
  ];

  return (
    <div
      ref={parentRef}
      onScroll={handleScroll}
      className="flex-1 min-h-0 w-full overflow-y-auto py-6 pb-28 px-4 sm:px-6 no-scrollbar"
    >
      {/* Empty State Welcome Screen (ChatGPT / Claude 3.5 Style) */}
      {safeMessages.length === 0 && !isStreaming && (
        <div className="flex flex-col items-center justify-center my-auto py-16 text-center select-none max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg border border-white/10 mb-4 p-0.5 bg-neutral-900">
            <img src="/pramiti-logo.png" alt="Pramiti AI Logo" className="w-full h-full object-cover rounded-xl" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2">
            What can I help with today?
          </h2>

          <p className="text-xs sm:text-sm text-neutral-400 max-w-md leading-relaxed mb-8">
            Powered by Gemini, Groq, and custom dynamic personas.
          </p>

          {/* Quick Starter Chips */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2">
            {starterPrompts.map((promptText, idx) => (
              <button
                key={idx}
                onClick={() => onSelectPrompt && onSelectPrompt(promptText)}
                className="px-3.5 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 text-xs text-neutral-300 hover:text-white transition-all cursor-pointer text-left"
              >
                {promptText}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Spacious Message Feed */}
      <div className="w-full max-w-3xl mx-auto flex flex-col space-y-6">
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

        {isWaitingInitialToken && (
          <div className="pt-2 flex justify-start w-full">
            <GeminiLoadingIndicator />
          </div>
        )}

        <div className="h-6 flex-shrink-0" />
      </div>
    </div>
  );
}