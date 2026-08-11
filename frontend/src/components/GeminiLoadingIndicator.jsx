import React from 'react';
import { Sparkles } from 'lucide-react';

export default function GeminiLoadingIndicator() {
  return (
    <div className="bg-[var(--secondary-bg)] border border-[var(--border-color)] text-[var(--secondary-text)] rounded-xl px-4 py-2.5 w-fit flex items-center gap-3 shadow-sm backdrop-blur-sm transition-colors">
      <Sparkles className="w-4 h-4 text-[#818CF8] animate-pulse" />

      {/* Tingling Animated Dots */}
      <div className="flex items-center gap-1.5">
        <span
          className="w-2.5 h-2.5 rounded-full bg-[#818CF8] inline-block animate-geminiTingle"
          style={{ animationDelay: '0ms' }}
        />
        <span
          className="w-2.5 h-2.5 rounded-full bg-[#C084FC] inline-block animate-geminiTingle"
          style={{ animationDelay: '200ms' }}
        />
        <span
          className="w-2.5 h-2.5 rounded-full bg-[#EC4899] inline-block animate-geminiTingle"
          style={{ animationDelay: '400ms' }}
        />
      </div>

      <span className="text-xs font-medium tracking-wide text-[var(--secondary-text)]">
        Pramiti is thinking...
      </span>

      <style>{`
        @keyframes geminiTingle {
          0%, 100% {
            transform: scale(0.8);
            opacity: 0.3;
          }
          50% {
            transform: scale(1.35);
            opacity: 1;
          }
        }
        .animate-geminiTingle {
          animation: geminiTingle 1.2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
