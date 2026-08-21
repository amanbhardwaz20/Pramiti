import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowUp, Sparkles, Paperclip, X, Square, Globe, Code2, 
  Terminal, ShieldCheck, Cpu, ChevronRight, Zap
} from 'lucide-react';

const PERSONA_DETAILS = {
  female_assistant: {
    avatar: '🌸',
    label: 'Female Assistant (Pramiti)',
    heading: (
      <>
        What's on your mind today, <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-pink-300 to-indigo-300 font-sans not-italic font-bold">dost</span>?
      </>
    ),
    description: 'Casual Hinglish conversation, witty thoughts, and creative companionship.',
    prompts: [
      { label: 'Casual Greeting', query: 'Kaisi ho Pramiti? Aaj kya chal raha hai?' },
      { label: 'Creative Storytelling', query: 'Ek interesting story sunao Hinglish me with a twist' },
      { label: 'Witty Message', query: 'Help me draft a charming, playful message for a friend' }
    ]
  },
  coding_specialist: {
    avatar: '💻',
    label: 'Coding Specialist',
    heading: (
      <>
        What architecture are we <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 font-sans not-italic font-bold">engineering</span>?
      </>
    ),
    description: 'Distributed systems, clean modular code, algorithms, and live sandbox debugging.',
    prompts: [
      { label: 'System Design', query: 'Design an in-memory distributed token bucket rate limiter in Node.js' },
      { label: 'React Performance', query: 'Review React 19 concurrent rendering memory leak patterns' },
      { label: 'Full-Stack Component', query: 'Build an interactive SVG animated graph in React with Tailwind' }
    ]
  },
  general_assistant: {
    avatar: '🤖',
    label: 'General Assistant',
    heading: (
      <>
        What can I <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-200 font-sans not-italic font-bold">assist</span> you with today?
      </>
    ),
    description: 'Objective facts, structured research, multimodal reasoning, and deep analysis.',
    prompts: [
      { label: 'Science & Physics', query: 'Explain quantum superposition and entanglement intuitively' },
      { label: 'AI Synthesis', query: 'Summarize the key breakthroughs in open-weight LLM reasoning' },
      { label: 'Strategic Plan', query: 'Draft a comprehensive 30-day technical project kickoff roadmap' }
    ]
  },
  nobody: {
    avatar: '😏',
    label: 'Nobody',
    heading: (
      <>
        What did you <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-red-300 to-amber-300 font-sans not-italic font-bold">break</span> this time?
      </>
    ),
    description: 'Dry sarcasm, reality checks, anti-flex humbling comebacks, and brutal honesty.',
    prompts: [
      { label: 'Startup Roast', query: 'Roast my SaaS business model before real investors do' },
      { label: 'Procrastination Check', query: 'Tell me why I am procrastinating instead of finishing my work' },
      { label: 'Brutal Advice', query: 'Give me brutally honest career advice for a junior developer' }
    ]
  },
  executive_brief: {
    avatar: '📊',
    label: 'Executive Brief',
    heading: (
      <>
        What executive <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 font-sans not-italic font-bold">briefing</span> do you require?
      </>
    ),
    description: 'Fact-dense C-suite bullet points, risk matrices, and actionable decision levers.',
    prompts: [
      { label: 'Board Briefing', query: 'Synthesize a quarterly board meeting executive summary memo' },
      { label: 'Risk Matrix', query: 'Generate a comprehensive enterprise SaaS pricing risk matrix' },
      { label: 'Strategic Levers', query: 'Draft 3 actionable levers for reducing cloud infrastructure churn' }
    ]
  }
};

export default function SpotlightInput({
  onSend,
  isStreaming = false,
  onStop,
  hasMessages = false,
  onSelectPrompt,
  activePersona = 'female_assistant',
  activeModel = 'google/gemini-3.6-flash'
}) {
  const [prompt, setPrompt] = useState('');
  const [attachments, setAttachments] = useState([]);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const currentPersonaInfo = PERSONA_DETAILS[activePersona] || PERSONA_DETAILS['female_assistant'];

  // Auto-resize textarea height smoothly
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 220)}px`;
    }
  }, [prompt]);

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
    const trimmed = prompt.trim();
    if (!trimmed && attachments.length === 0) return;

    onSend(trimmed, attachments);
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
    <div className={`w-full transition-all duration-500 ease-out z-20 ${
      hasMessages 
        ? 'sticky bottom-0 pb-6 pt-2 bg-gradient-to-t from-[var(--bg-root)] via-[var(--bg-root)]/90 to-transparent' 
        : 'flex flex-col items-center justify-center my-auto py-12 px-4'
    }`}>
      <div className={`w-full mx-auto transition-all duration-500 ${
        hasMessages ? 'max-w-3xl px-4' : 'max-w-2xl'
      }`}>
        {/* Center Welcome Hero when no messages (Persona Specific) */}
        {!hasMessages && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8 select-none"
          >
            {/* Original Pramiti Logo + Active Persona Badge */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl overflow-hidden border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-elevated)] shadow-md flex items-center justify-center">
                <img src="/logo.png" alt="Pramiti Logo" className="w-full h-full object-cover rounded-[10px]" />
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-chip)] border border-[var(--border-subtle)] text-[11px] font-mono-code text-[var(--text-main)] backdrop-blur-md shadow-sm">
                <span>{currentPersonaInfo.avatar}</span>
                <span className="font-semibold">{currentPersonaInfo.label}</span>
              </div>
            </div>

            <h1 className="text-3xl sm:text-5xl font-normal tracking-tight text-[var(--text-main)] font-serif-luxury italic leading-tight mb-3">
              {currentPersonaInfo.heading}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-sub)] font-sans max-w-md mx-auto leading-relaxed">
              {currentPersonaInfo.description}
            </p>
          </motion.div>
        )}

        {/* The Spotlight Morphing Input Container */}
        <motion.div
          layout
          className="relative rounded-2xl sm:rounded-3xl bg-[var(--bg-input)] backdrop-blur-2xl border border-[var(--border-strong)] shadow-[var(--shadow-elevated)] focus-within:border-violet-500/50 focus-within:shadow-[0_0_40px_rgba(139,92,246,0.15)] transition-all overflow-hidden"
        >
          {/* File Upload Hidden Input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileUpload}
            className="hidden"
            accept="image/*,.js,.jsx,.ts,.tsx,.json,.md,.txt,.py,.css,.html"
          />

          {/* Attachment Chips Bar */}
          <AnimatePresence>
            {attachments.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="px-4 pt-3.5 pb-1 flex flex-wrap gap-2 border-b border-[var(--border-subtle)]"
              >
                {attachments.map((att) => (
                  <div
                    key={att.id}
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
                      className="p-0.5 hover:bg-[var(--bg-chip-hover)] rounded-full text-[var(--text-muted)] hover:text-[var(--text-main)] ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Text Input Area */}
          <div className="p-3 sm:p-4">
            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={hasMessages ? "Transmit message or instructions..." : "Ask anything, hypothesize architecture, or drop files..."}
              rows={hasMessages ? 1 : 2}
              className="w-full bg-transparent text-sm sm:text-base text-[var(--text-main)] placeholder-[var(--text-muted)] outline-none resize-none no-scrollbar font-sans leading-relaxed tracking-normal max-h-[220px]"
            />

            {/* Bottom Actions Bar */}
            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] mt-1">
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                  className="p-2 rounded-xl text-[var(--text-sub)] hover:text-[var(--text-main)] hover:bg-[var(--bg-chip)] transition-all cursor-pointer flex items-center gap-1.5 text-xs"
                  title="Upload Artifacts / Images"
                >
                  <Paperclip className="w-4 h-4" />
                  <span className="hidden sm:inline font-mono-code text-[11px]">Attach</span>
                </button>

                <div className="h-3.5 w-px bg-[var(--border-subtle)] hidden sm:block" />

                <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[var(--bg-chip)] text-[10px] font-mono-code text-[var(--text-sub)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>{activeModel.split('/').pop()}</span>
                </div>
              </div>

              {/* Submit / Stop Action Button */}
              <div className="flex items-center gap-2">
                {isStreaming ? (
                  <button
                    onClick={onStop}
                    className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-400 text-xs font-mono-code flex items-center gap-1.5 transition-all cursor-pointer shadow-lg"
                  >
                    <Square className="w-3.5 h-3.5 fill-rose-400" />
                    <span className="hidden sm:inline">Halt</span>
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={!prompt.trim() && attachments.length === 0}
                    className={`p-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl flex items-center gap-1.5 text-xs font-medium transition-all cursor-pointer ${
                      prompt.trim() || attachments.length > 0
                        ? 'bg-gradient-to-r from-violet-600 via-indigo-600 to-amber-500 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.02]'
                        : 'bg-[var(--bg-chip)] text-[var(--text-muted)] cursor-not-allowed'
                    }`}
                  >
                    <span className="hidden sm:inline">Dispatch</span>
                    <ArrowUp className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Starter Prompts below input when empty (Persona Specific) */}
        {!hasMessages && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2"
          >
            {currentPersonaInfo.prompts.map((item, idx) => (
              <button
                key={idx}
                onClick={() => onSelectPrompt && onSelectPrompt(item.query)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-[var(--bg-card)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] hover:border-violet-500/30 text-left transition-all text-[var(--text-sub)] hover:text-[var(--text-main)] cursor-pointer group flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono-code text-violet-400 uppercase tracking-wider">
                    {item.label}
                  </span>
                  <span className="text-xs text-[var(--text-sub)] group-hover:text-[var(--text-main)] line-clamp-1">
                    {item.query}
                  </span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-violet-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
