import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowUp, Sparkles, Paperclip, X, Square, Globe, Code2, 
  Terminal, ShieldCheck, Cpu, ChevronRight, Zap
} from 'lucide-react';

export default function SpotlightInput({
  onSend,
  isStreaming = false,
  onStop,
  hasMessages = false,
  onSelectPrompt,
  activePersona = 'general_assistant',
  activeModel = 'meta-llama/llama-3.3-70b-instruct'
}) {
  const [prompt, setPrompt] = useState('');
  const [attachments, setAttachments] = useState([]);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const editorialPrompts = [
    { label: 'Architectural Blueprint', query: 'Design an in-memory distributed token bucket rate limiter in Node.js' },
    { label: 'Creative Direction', query: 'Propose a luxury Awwwards-style editorial landing page layout in Three.js' },
    { label: 'Deep Technical Analysis', query: 'Review memory leak patterns in React 19 concurrent rendering pipelines' }
  ];

  return (
    <div className={`w-full transition-all duration-500 ease-out z-20 ${
      hasMessages 
        ? 'sticky bottom-0 pb-6 pt-2 bg-gradient-to-t from-[#050507] via-[#050507]/90 to-transparent' 
        : 'flex flex-col items-center justify-center my-auto py-12 px-4'
    }`}>
      <div className={`w-full mx-auto transition-all duration-500 ${
        hasMessages ? 'max-w-3xl px-4' : 'max-w-2xl'
      }`}>
        {/* Center Welcome Hero when no messages */}
        {!hasMessages && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8 select-none"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono-code text-neutral-300 uppercase tracking-widest mb-4 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
              <span>Pramiti AI</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-normal tracking-tight text-white font-serif-luxury italic leading-tight mb-3">
              What shall we <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-amber-200 to-indigo-300 font-sans not-italic font-bold">create</span> today?
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 font-sans max-w-md mx-auto leading-relaxed">
              Multi-model reasoning, multimodal vision, and 7-minute ephemeral privacy.
            </p>
          </motion.div>
        )}

        {/* The Spotlight Morphing Input Container */}
        <motion.div
          layout
          className="relative rounded-2xl sm:rounded-3xl bg-[#0c0c10]/80 backdrop-blur-2xl border border-white/12 shadow-[0_8px_32px_rgba(0,0,0,0.6)] focus-within:border-violet-500/50 focus-within:shadow-[0_0_40px_rgba(139,92,246,0.15)] transition-all overflow-hidden"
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
                className="px-4 pt-3.5 pb-1 flex flex-wrap gap-2 border-b border-white/5"
              >
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-neutral-200 max-w-[200px]"
                  >
                    {att.isImage ? (
                      <img
                        src={att.dataUrl}
                        alt={att.name}
                        className="w-5 h-5 rounded object-cover border border-white/10"
                      />
                    ) : (
                      <Paperclip className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    )}
                    <span className="truncate text-[11px] font-mono-code">{att.name}</span>
                    <button
                      onClick={() => removeAttachment(att.id)}
                      className="p-0.5 hover:bg-white/10 rounded-full text-neutral-400 hover:text-white ml-1"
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
              className="w-full bg-transparent text-sm sm:text-base text-white placeholder-neutral-500 outline-none resize-none no-scrollbar font-sans leading-relaxed tracking-normal max-h-[220px]"
            />

            {/* Bottom Actions Bar */}
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.04] mt-1">
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                  className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-all cursor-pointer flex items-center gap-1.5 text-xs"
                  title="Upload Artifacts / Images"
                >
                  <Paperclip className="w-4 h-4" />
                  <span className="hidden sm:inline font-mono-code text-[11px]">Attach</span>
                </button>

                <div className="h-3.5 w-px bg-white/10 hidden sm:block" />

                <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/[0.03] text-[10px] font-mono-code text-neutral-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>{activeModel.split('/').pop()}</span>
                </div>
              </div>

              {/* Submit / Stop Action Button */}
              <div className="flex items-center gap-2">
                {isStreaming ? (
                  <button
                    onClick={onStop}
                    className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-mono-code flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-rose-500/10"
                  >
                    <Square className="w-3.5 h-3.5 fill-rose-300" />
                    <span className="hidden sm:inline">Halt</span>
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={!prompt.trim() && attachments.length === 0}
                    className={`p-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl flex items-center gap-1.5 text-xs font-medium transition-all cursor-pointer ${
                      prompt.trim() || attachments.length > 0
                        ? 'bg-gradient-to-r from-violet-600 via-indigo-600 to-amber-500 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.02]'
                        : 'bg-white/5 text-neutral-500 cursor-not-allowed'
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

        {/* Quick Starter Prompts below input when empty */}
        {!hasMessages && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2"
          >
            {editorialPrompts.map((item, idx) => (
              <button
                key={idx}
                onClick={() => onSelectPrompt && onSelectPrompt(item.query)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/8 hover:border-violet-500/30 text-left transition-all text-neutral-300 hover:text-white cursor-pointer group flex items-center justify-between gap-3"
              >
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono-code text-violet-400 uppercase tracking-wider">
                    {item.label}
                  </span>
                  <span className="text-xs text-neutral-300 group-hover:text-white line-clamp-1">
                    {item.query}
                  </span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-violet-300 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
