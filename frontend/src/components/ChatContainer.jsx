import React, { useRef, useEffect, useState } from 'react';
import MessageBubble from './MessageBubble';
import GeminiLoadingIndicator from './GeminiLoadingIndicator';

export default function ChatContainer({
  messages = [],
  isStreaming = false,
  user,
  onCopyCode,
  onPreviewCode,
  onRegenerate
}) {
  const parentRef = useRef(null);
  const [userHasScrolled, setUserHasScrolled] = useState(false);

  const safeMessages = Array.isArray(messages) ? messages : [];

  // Handle scroll events to detect if user manually scrolled up
  const handleScroll = () => {
    if (!parentRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = parentRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    setUserHasScrolled(!isAtBottom);
  };

  // Auto-scroll to bottom as streaming tokens arrive if user hasn't scrolled up
  useEffect(() => {
    if (!userHasScrolled && parentRef.current) {
      parentRef.current.scrollTo({
        top: parentRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [safeMessages, isStreaming, userHasScrolled]);

  const lastMessage = safeMessages[safeMessages.length - 1];
  const isWaitingInitialToken = isStreaming && lastMessage?.role === 'assistant' && !lastMessage?.content;

  return (
    <div
      ref={parentRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto p-4 space-y-6 max-w-4xl mx-auto w-full pb-36 flex flex-col"
    >
      {/* Empty State Welcome Screen featuring Pramiti Logo */}
      {safeMessages.length === 0 && !isStreaming && (
        <div className="flex flex-col items-center justify-center my-auto py-12 px-4 text-center select-none animate-in fade-in duration-300">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl overflow-hidden shadow-2xl shadow-indigo-500/25 border border-indigo-500/40 mb-6 p-1 bg-gradient-to-b from-indigo-500/30 via-purple-500/20 to-pink-500/30 transform hover:scale-105 transition-all">
            <img src="/pramiti-logo.png" alt="Pramiti AI Logo" className="w-full h-full object-cover rounded-2xl" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
            Welcome to <span className="bg-gradient-to-r from-[#818CF8] via-[#C084FC] to-[#EC4899] bg-clip-text text-transparent">Pramiti AI</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
            Your developer AI assistant created by <span className="text-[#818CF8] font-medium">Aman Mishra</span>. Ask questions, generate code, analyze architectures, or attach files to start.
          </p>
        </div>
      )}

      <div className="flex flex-col space-y-6 w-full">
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
      </div>

      {/* Gemini-Style Loading Indicator */}
      {isWaitingInitialToken && (
        <div className="pt-2 flex justify-start">
          <GeminiLoadingIndicator />
        </div>
      )}
    </div>
  );
}