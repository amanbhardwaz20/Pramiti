import React, { useState, useRef, useEffect } from 'react';
import { Send, Square, Paperclip, X, Image as ImageIcon, FileCode, AlertCircle, FileText } from 'lucide-react';
import { processAttachment } from '../utils/fileExtractor';
import { compressImage } from '../utils/imageCompressor';

export default function InputDock({ onSend, isStreaming, onStop, readOnlyMode = false }) {
  const [inputPrompt, setInputPrompt] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [isMultiline, setIsMultiline] = useState(false);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-expand textarea height dynamically up to 30vh (max 160px) and toggle multiline styling
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollH = textareaRef.current.scrollHeight;
      const maxHeight = Math.min(160, Math.floor(window.innerHeight * 0.3));
      textareaRef.current.style.height = `${Math.min(scrollH, maxHeight)}px`;
      setIsMultiline(scrollH > 36 || (inputPrompt && inputPrompt.includes('\n')));
    }
  }, [inputPrompt]);

  // Clean up object URLs on unmount to prevent memory leaks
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

  const handleKeyDown = (e) => {
    if (readOnlyMode) return;

    // Block Enter-to-send completely if input has no valid character or attachment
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
    // Trim trailing spaces, newlines, and null characters (\0) from prompt end
    const sanitizedPrompt = (inputPrompt || '').replace(/[\s\0]+$/, '');
    
    // Block dispatch if prompt consists exclusively of whitespace and no attachments are present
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

  const enterToSend = localStorage.getItem('pramiti_enter_to_send') !== 'false';

  return (
    <div className="w-full max-w-3xl mx-auto px-2.5 sm:px-4 pt-2 sm:pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col items-center shrink-0 z-30 bg-[var(--bg-root)]/90 backdrop-blur-md sm:bg-transparent sm:backdrop-blur-none border-t border-[var(--border-color)]/30 sm:border-0" role="region" aria-label="Chat Input Dock">
      {/* Upload Error Alert */}
      {uploadError && (
        <div className="w-full mb-2 p-2 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center justify-between" role="alert">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
            <span>{uploadError}</span>
          </div>
          <button onClick={() => setUploadError(null)} className="hover:text-white cursor-pointer" aria-label="Dismiss error notification">
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Capsule Input Bar Container (Transitions from rounded-full pill to rounded-2xl card on multi-line text) */}
      <div className={`w-full bg-[#1e1f20] hover:bg-[#242526] focus-within:bg-[#242526] transition-all px-4 py-2.5 flex ${
        isMultiline ? 'rounded-2xl items-end' : 'rounded-full items-center'
      } gap-3 border border-transparent focus-within:border-zinc-700 shadow-md`}>
        
        {/* Attachment Paperclip Button (Left) */}
        <button
          type="button"
          onClick={() => !readOnlyMode && fileInputRef.current?.click()}
          disabled={readOnlyMode || isProcessing}
          aria-label="Attach File or Image"
          className="text-zinc-400 hover:text-white transition-colors p-1.5 rounded-full hover:bg-zinc-800 cursor-pointer disabled:opacity-40 flex-shrink-0 mb-0.5"
          title="Attach Image, Code File, or Document"
        >
          <Paperclip className="w-5 h-5" aria-hidden="true" />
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

        {/* Input Text Field (Center) */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={inputPrompt}
          onChange={e => !readOnlyMode && setInputPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={readOnlyMode || isProcessing}
          aria-label="Prompt message"
          placeholder={
            readOnlyMode
              ? "Read-Only Super Admin Inspection - Replying Disabled"
              : isProcessing
              ? "Compressing attachments..."
              : "Ask Pramiti anything..."
          }
          className={`flex-1 bg-transparent text-white placeholder-zinc-400 text-sm md:text-base focus:outline-none resize-none leading-relaxed py-1 min-h-[24px] max-h-[160px] overflow-y-auto ${
            readOnlyMode ? 'opacity-60 cursor-not-allowed' : ''
          }`}
        />

        {/* Send / Stop Button (Right) */}
        {isStreaming ? (
          <button
            onClick={onStop}
            type="button"
            aria-label="Stop text generation"
            className="bg-rose-600 hover:bg-rose-700 text-white font-medium text-sm px-4 py-2 rounded-full flex items-center gap-2 transition-colors cursor-pointer flex-shrink-0"
          >
            <Square className="w-4 h-4 fill-white" aria-hidden="true" />
            <span>Stop</span>
          </button>
        ) : (
          <button
            onClick={handleSend}
            disabled={readOnlyMode || isProcessing || !hasValidContent}
            type="button"
            aria-label="Send message"
            className={`bg-[#28292a] text-white font-medium text-sm px-4 py-2 rounded-full flex items-center gap-2 transition-all flex-shrink-0 ${
              readOnlyMode || isProcessing || !hasValidContent
                ? 'opacity-40 cursor-not-allowed pointer-events-none'
                : 'hover:bg-zinc-700 cursor-pointer'
            }`}
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        )}
      </div>

      {/* Pre-Send Attachment Previews Row */}
      {attachments.length > 0 && (
        <div className="w-full flex items-center gap-2 overflow-x-auto pt-2 px-1" role="region" aria-label="Attached files preview">
          {attachments.map(att => {
            const isImage = att.type === 'image' || att.mimeType?.startsWith('image/');
            const displaySrc = att.previewUrl || att.data;

            return (
              <div key={att.id} className="relative group flex-shrink-0">
                {isImage ? (
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-zinc-700 bg-zinc-900 relative shadow-md">
                    <img
                      src={displaySrc}
                      alt={`Attachment thumbnail for ${att.name}`}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                  </div>
                ) : (
                  <div className="h-12 px-2.5 bg-zinc-800 border border-zinc-700 rounded-lg flex items-center gap-2 max-w-[150px] shadow-sm">
                    {att.type === 'code' ? (
                      <FileCode className="w-4 h-4 text-emerald-400 flex-shrink-0" aria-hidden="true" />
                    ) : (
                      <FileText className="w-4 h-4 text-zinc-300 flex-shrink-0" aria-hidden="true" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-white text-xs">{att.name}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{formatFileSize(att.size)}</div>
                    </div>
                  </div>
                )}

                {/* Top-Right Remove Badge Button */}
                <button
                  onClick={() => removeAttachment(att.id)}
                  type="button"
                  className="w-4 h-4 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center absolute -top-1.5 -right-1.5 text-[10px] transition-colors cursor-pointer border border-white shadow-md"
                  title={`Remove ${att.name}`}
                  aria-label={`Remove attachment ${att.name}`}
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Subtext */}
      <p className="text-xs text-zinc-500 text-center mt-2">
        Pramiti AI Assistant · Created by Aman Mishra · Auto-purged in 7 Days
      </p>
    </div>
  );
}
