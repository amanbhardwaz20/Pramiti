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
      className="flex-1 overflow-y-auto p-4 space-y-6 max-w-4xl mx-auto w-full pb-36"
    >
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