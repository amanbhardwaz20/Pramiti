import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, Square, Paperclip, X, Image as ImageIcon, FileCode, AlertCircle, FileText, Sparkles } from 'lucide-react';
import { processAttachment } from '../utils/fileExtractor';
import { compressImage } from '../utils/imageCompressor';

export default function InputDock({ onSend, isStreaming, onStop, readOnlyMode = false }) {
  const [inputPrompt, setInputPrompt] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  // Dynamic Multi-Line Auto-Expansion up to 30vh (max 160px)
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollH = textareaRef.current.scrollHeight;
      const maxHeight = Math.min(160, Math.floor(window.innerHeight * 0.3));
      textareaRef.current.style.height = `${Math.min(scrollH, maxHeight)}px`;
    }
  }, [inputPrompt]);

  // Clean up object URLs on unmount to prevent memory leaks (7-minute ephemeral memory)
  useEffect(() => {
    return () => {
      attachments.forEach(att => {
        if (att.previewUrl && typeof att.previewUrl === 'string' && att.previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(att.previewUrl);
        }
      });
    };
  }, [attachments]);

  const sanitizedInputPrompt = (inputPrompt || '').replace(/[\s\0]+$/, '');
  const hasValidContent = sanitizedInputPrompt.trim().length > 0 || attachments.length > 0;
  const isMultiLine = inputPrompt.includes('\n') || (textareaRef.current && textareaRef.current.scrollHeight > 36);

  const handleKeyDown = (e) => {
    if (readOnlyMode) return;

    if (e.key === 'Enter' && !hasValidContent) {
      e.preventDefault();
      return;
    }

    const enterToSend = localStorage.getItem('pramiti_enter_to_send') !== 'false';
    if (enterToSend) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    } else {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleSend();
      }
    }
  };

  const handleSend = () => {
    const sanitizedPrompt = (inputPrompt || '').replace(/[\s\0]+$/, '');
    if ((!sanitizedPrompt.trim() && attachments.length === 0) || isStreaming || isProcessing) return;

    onSend(sanitizedPrompt, attachments);
    setInputPrompt('');
    setAttachments([]);
    setUploadError(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsProcessing(true);
    setUploadError(null);

    for (const file of files) {
      try {
        const isImage = file.type.startsWith('image/');
        let previewUrl = null;
        let compressedBase64 = null;

        if (isImage) {
          compressedBase64 = await compressImage(file, 800, 800, 0.7);
          previewUrl = typeof compressedBase64 === 'string' ? compressedBase64 : URL.createObjectURL(file);
        }

        const processed = await processAttachment(file);

        setAttachments(prev => [
          ...prev,
          {
            id: `att-${Date.now()}-${Math.random()}`,
            file,
            name: file.name,
            previewUrl: previewUrl || processed.data,
            size: file.size,
            ...processed,
            data: compressedBase64 || processed.data
          }
        ]);
      } catch (err) {
        console.warn('File processing error:', err.message);
        setUploadError(err.message);
      }
    }
    setIsProcessing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id) => {
    setAttachments(prev => {
      const target = prev.find(a => a.id === id);
      if (target?.previewUrl && typeof target.previewUrl === 'string' && target.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter(a => a.id !== id);
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4 pt-2 flex flex-col items-center shrink-0 z-30" role="region" aria-label="Chat Input Dock">
      {/* Upload Error Notification */}
      {uploadError && (
        <div className="w-full mb-2 p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center justify-between" role="alert">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" aria-hidden="true" />
            <span>{uploadError}</span>
          </div>
          <button onClick={() => setUploadError(null)} className="hover:text-white cursor-pointer p-1" aria-label="Dismiss error">
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Pre-Send Attachment Preview Chips */}
      {attachments.length > 0 && (
        <div className="w-full flex items-center gap-2 overflow-x-auto pb-2 px-1 no-scrollbar" role="region" aria-label="Attached files preview">
          {attachments.map(att => {
            const isImage = att.type === 'image' || att.mimeType?.startsWith('image/');
            const displaySrc = att.previewUrl || att.data;

            return (
              <div key={att.id} className="relative group flex-shrink-0">
                {isImage ? (
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/20 bg-neutral-900 relative shadow-md">
                    <img
                      src={displaySrc}
                      alt={`Attachment thumbnail for ${att.name}`}
                      className="w-12 h-12 object-cover rounded-xl"
                    />
                  </div>
                ) : (
                  <div className="h-10 px-3 bg-[#18181f] border border-white/10 rounded-xl flex items-center gap-2 max-w-[160px] shadow-md">
                    {att.type === 'code' ? (
                      <FileCode className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" aria-hidden="true" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-neutral-300 flex-shrink-0" aria-hidden="true" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-white text-xs">{att.name}</div>
                      <div className="text-[9px] text-neutral-400 font-mono-code">{formatFileSize(att.size)}</div>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => removeAttachment(att.id)}
                  type="button"
                  className="w-4 h-4 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center absolute -top-1 -right-1 text-[10px] transition-colors cursor-pointer border border-white shadow-sm"
                  title={`Remove ${att.name}`}
                  aria-label={`Remove attachment ${att.name}`}
                >
                  <X className="w-2.5 h-2.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Dynamic Morphing Pill & Card Input Container */}
      <div
        className={`w-full bg-[#18181f]/90 hover:bg-[#1d1d24] focus-within:bg-[#1d1d24] transition-all duration-200 px-3.5 py-2.5 border border-white/10 focus-within:border-violet-500/40 shadow-2xl backdrop-blur-xl flex items-center gap-2.5 ${
          isMultiLine || attachments.length > 0 ? 'rounded-2xl items-end' : 'rounded-full'
        }`}
      >
        {/* Attachment Trigger Button */}
        <button
          type="button"
          onClick={() => !readOnlyMode && fileInputRef.current?.click()}
          disabled={readOnlyMode || isProcessing}
          aria-label="Attach File or Image"
          className="text-neutral-400 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/[0.08] cursor-pointer disabled:opacity-40 flex-shrink-0 active:scale-95"
          title="Attach File or Image"
        >
          <Paperclip className="w-4 h-4" aria-hidden="true" />
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          multiple
          accept="image/*,.js,.jsx,.ts,.tsx,.py,.html,.css,.json,.md,.txt,.csv,.sql,.pdf"
          className="hidden"
          aria-hidden="true"
        />

        {/* Dynamic Textarea */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={inputPrompt}
          onChange={e => !readOnlyMode && setInputPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={readOnlyMode || isProcessing}
          aria-label="Message Pramiti"
          placeholder={
            readOnlyMode
              ? "Read-Only Super Admin Inspection"
              : isProcessing
              ? "Compressing attachments..."
              : "Message Pramiti..."
          }
          className={`flex-1 bg-transparent text-white placeholder-neutral-500 text-sm focus:outline-none resize-none leading-relaxed py-1 min-h-[24px] max-h-[160px] overflow-y-auto no-scrollbar font-sans-modern ${
            readOnlyMode ? 'opacity-60 cursor-not-allowed' : ''
          }`}
        />

        {/* Send / Stop Action Button */}
        {isStreaming ? (
          <button
            onClick={onStop}
            type="button"
            aria-label="Stop generation"
            className="bg-rose-500 hover:bg-rose-600 text-white p-2 rounded-full flex items-center justify-center transition-all cursor-pointer flex-shrink-0 shadow-md active:scale-95"
          >
            <Square className="w-3.5 h-3.5 fill-white" aria-hidden="true" />
          </button>
        ) : (
          <button
            onClick={handleSend}
            disabled={readOnlyMode || isProcessing || !hasValidContent}
            type="button"
            aria-label="Send message"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
              readOnlyMode || isProcessing || !hasValidContent
                ? 'bg-white/10 text-neutral-500 cursor-not-allowed pointer-events-none'
                : 'bg-white hover:bg-neutral-200 text-[#0a0a0c] cursor-pointer active:scale-95 shadow-md shadow-white/10'
            }`}
          >
            <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="text-[11px] text-neutral-400 text-center mt-2 font-mono-code">
        Pramiti can make mistakes. Verify critical facts and code output.
      </p>
    </div>
  );
}
