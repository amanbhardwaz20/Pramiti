import React, { useState, useRef, useEffect } from 'react';
import { Send, Square, Paperclip, X, Image as ImageIcon, FileCode, AlertCircle, FileText } from 'lucide-react';
import { processAttachment } from '../utils/fileExtractor';
import { compressImage } from '../utils/imageCompressor';

export default function InputDock({ onSend, isStreaming, onStop, readOnlyMode = false }) {
  const [inputPrompt, setInputPrompt] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const fileInputRef = useRef(null);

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

  const handleKeyDown = (e) => {
    if (readOnlyMode) return;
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
    if ((!inputPrompt.trim() && attachments.length === 0) || isStreaming || isProcessing) return;
    onSend(inputPrompt, attachments);
    setInputPrompt('');
    setAttachments([]);
    setUploadError(null);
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
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-4 shrink-0 z-30" role="region" aria-label="Chat Input Dock">
      {/* Upload Error Alert */}
      {uploadError && (
        <div className="mb-2 p-2 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center justify-between" role="alert">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
            <span>{uploadError}</span>
          </div>
          <button onClick={() => setUploadError(null)} className="hover:text-white cursor-pointer" aria-label="Dismiss error notification">
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Main Container */}
      <div className="bg-[var(--bg-card)]/90 backdrop-blur-md border border-[var(--border-color)] shadow-2xl rounded-2xl p-3 transition-all duration-200 focus-within:border-[var(--primary-color)] focus-within:ring-2 focus-within:ring-[var(--primary-color)]/20">
        
        {/* Pre-Send Attachment Previews Row */}
        {attachments.length > 0 && (
          <div className="flex items-center gap-3 mb-3 overflow-x-auto pb-1 px-1" role="region" aria-label="Attached files preview">
            {attachments.map(att => {
              const isImage = att.type === 'image' || att.mimeType?.startsWith('image/');
              const displaySrc = att.previewUrl || att.data;

              return (
                <div key={att.id} className="relative group flex-shrink-0">
                  {isImage ? (
                    <div className="w-14 h-14 rounded-lg overflow-hidden border border-[var(--border-color)] bg-[var(--bg-root)] relative shadow-md">
                      <img
                        src={displaySrc}
                        alt={`Attachment thumbnail for ${att.name}`}
                        className="w-14 h-14 object-cover rounded-lg"
                      />
                    </div>
                  ) : (
                    <div className="h-14 px-3 bg-[var(--secondary-bg)] border border-[var(--border-color)] rounded-lg flex items-center gap-2 max-w-[160px] shadow-sm">
                      {att.type === 'code' ? (
                        <FileCode className="w-5 h-5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
                      ) : (
                        <FileText className="w-5 h-5 text-[var(--badge-text)] flex-shrink-0" aria-hidden="true" />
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
                    className="w-4 h-4 rounded-full bg-[var(--primary-color)] hover:bg-[var(--primary-hover)] text-white flex items-center justify-center absolute -top-1.5 -right-1.5 text-[10px] transition-colors cursor-pointer border border-white shadow-md"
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

        {/* Text Area */}
        <textarea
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
              : `Ask Pramiti anything... (${enterToSend ? 'Press Enter to send' : 'Press Ctrl+Enter to send'})`
          }
          className={`w-full text-sm md:text-base bg-transparent resize-none outline-none min-h-[44px] max-h-[160px] text-white placeholder-gray-400 leading-relaxed px-4 py-3 ${
            readOnlyMode ? 'opacity-60 cursor-not-allowed' : ''
          }`}
        />

        {/* Action Toolbar */}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)] mt-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => !readOnlyMode && fileInputRef.current?.click()}
              disabled={readOnlyMode || isProcessing}
              aria-label="Attach File or Image"
              className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-[var(--secondary-bg)] text-gray-300 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
              title="Attach Image, Code File, or Document"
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

            <span className="text-[11px] text-gray-400 font-mono hidden sm:inline-flex items-center gap-1 ml-1">
              <span className="text-[var(--badge-text)] font-bold" aria-hidden="true">›_</span> Press Ctrl+N for new chat
            </span>
          </div>

          {/* Dynamic Toggle Button: Send / Stop */}
          {isStreaming ? (
            <button
              onClick={onStop}
              type="button"
              aria-label="Stop text generation"
              className="bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer justify-center"
            >
              <Square className="w-4 h-4 fill-white" aria-hidden="true" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={readOnlyMode || isProcessing || (!inputPrompt.trim() && attachments.length === 0)}
              type="button"
              aria-label="Send message"
              className="bg-[var(--primary-color)] hover:bg-[var(--primary-hover)] text-[var(--primary-text)] disabled:opacity-40 font-semibold px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer justify-center"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </button>
          )}
        </div>
      </div>

      <p className="text-[10px] text-center text-gray-500 mt-1 truncate">
        Pramiti AI Assistant · Created by Aman Mishra · Auto-purged in 7 Days
      </p>
    </div>
  );
}
