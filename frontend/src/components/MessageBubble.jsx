import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Play, ThumbsUp, ThumbsDown, RotateCcw, FileText, FileCode } from 'lucide-react';
import { isPreviewable } from '../utils/codeExtractor';
import PreviewSandbox from './PreviewSandbox';

export default function MessageBubble({ message, isStreaming, user, onRegenerate }) {
  const isAssistant = message.role === 'assistant';
  const [copiedText, setCopiedText] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState(null);
  const [previewData, setPreviewData] = useState(null); // { code, language }
  const [feedback, setFeedback] = useState(null); // 'like' | 'dislike'

  const handleCopyText = () => {
    if (!message.content) return;
    navigator.clipboard.writeText(message.content);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleCopyCode = (code, codeId) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(codeId);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const attachments = Array.isArray(message.attachments) ? message.attachments : [];

  // Clean raw prompt text to remove any leftover bracket strings like "[Attached Image: filename.png]"
  const cleanPromptContent = (text) => {
    if (!text) return '';
    return text.replace(/\n\n\[Attached Image:[^\]]+\]/g, '').replace(/\[Attached Image:[^\]]+\]/g, '').trim();
  };

  return (
    <div className="w-full flex flex-col gap-4 py-3 px-4 max-w-4xl mx-auto clear-both relative">
      {isAssistant ? (
        <div className="flex items-start gap-3 w-full justify-start relative my-2">
          {/* Assistant AI Avatar */}
          <img
            src="/pramiti-logo.png"
            alt="Pramiti AI"
            className="w-8 h-8 rounded-xl object-cover shadow-md shadow-indigo-500/30 border border-indigo-500/30 flex-shrink-0 mt-0.5"
          />

          {/* Assistant Content Block */}
          <div className="flex-1 min-w-0 max-w-full">
            <div className="bg-transparent border border-[#334155]/60 text-[#F8FAFC] rounded-2xl p-4 text-sm leading-relaxed shadow-sm rounded-tl-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  strong: ({ node, ...props }) => (
                    <strong className="font-semibold text-white" {...props} />
                  ),
                  p: ({ node, ...props }) => (
                    <p className="mb-2 last:mb-0 leading-relaxed text-[#F8FAFC]" {...props} />
                  ),
                  ul: ({ node, ...props }) => (
                    <ul className="list-disc list-inside space-y-1 my-2 text-[#CBD5E1]" {...props} />
                  ),
                  ol: ({ node, ...props }) => (
                    <ol className="list-decimal list-inside space-y-1 my-2 text-[#CBD5E1]" {...props} />
                  ),
                  table: ({ node, ...props }) => (
                    <div className="overflow-x-auto my-3 rounded-xl border border-[#334155]">
                      <table className="w-full text-xs text-left text-[#CBD5E1]" {...props} />
                    </div>
                  ),
                  th: ({ node, ...props }) => (
                    <th className="bg-[#1E293B] px-3 py-2 border-b border-[#334155] font-semibold text-white" {...props} />
                  ),
                  td: ({ node, ...props }) => (
                    <td className="px-3 py-2 border-b border-[#334155]/40" {...props} />
                  ),
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const lang = match ? match[1] : '';
                    const rawCode = String(children).replace(/\n$/, '');
                    const codeId = `code-${Math.random()}`;

                    if (inline) {
                      return (
                        <code
                          className="bg-[#1E293B] text-[#818CF8] px-1.5 py-0.5 rounded font-mono text-xs"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    }

                    return (
                      <div className="my-3 rounded-xl bg-[#090D16] border border-[#334155] overflow-hidden shadow-xl">
                        {/* Code Header Bar */}
                        <div className="bg-[#1E293B] border-b border-[#334155] px-4 py-2 flex justify-between items-center text-xs font-mono text-[#CBD5E1]">
                          <span className="text-[#818CF8] font-semibold uppercase text-[11px]">
                            {lang || 'code'}
                          </span>

                          <div className="flex items-center gap-2">
                            {/* Preview Sandbox Trigger */}
                            {isPreviewable(lang) && (
                              <button
                                onClick={() => setPreviewData({ code: rawCode, language: lang })}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#6366F1]/20 hover:bg-[#6366F1]/40 text-[#818CF8] hover:text-white transition-colors text-[11px] font-sans font-medium cursor-pointer"
                                title="Run Live Code Sandbox Preview"
                              >
                                <Play className="w-3 h-3 text-[#10B981]" />
                                <span>Preview</span>
                              </button>
                            )}

                            {/* Copy Code Button */}
                            <button
                              onClick={() => handleCopyCode(rawCode, codeId)}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[#334155] text-[#CBD5E1] hover:text-white transition-colors text-[11px] font-sans cursor-pointer"
                            >
                              {copiedCodeId === codeId ? (
                                <>
                                  <Check className="w-3 h-3 text-[#10B981]" />
                                  <span className="text-[#10B981]">Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Code Container */}
                        <pre className="p-4 font-mono text-xs leading-relaxed overflow-x-auto text-[#F8FAFC] bg-[#090D16]">
                          <code>{rawCode}</code>
                        </pre>
                      </div>
                    );
                  }
                }}
              >
                {message.content}
              </ReactMarkdown>

              {isStreaming && (
                <span className="inline-block w-2 h-4 ml-1 bg-[#818CF8] animate-pulse align-middle" />
              )}
            </div>

            {/* Assistant Response Action Toolbar */}
            <div className="flex items-center gap-1.5 mt-2 text-xs text-[#CBD5E1]">
              <button
                onClick={handleCopyText}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-[#1E293B] text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
                title="Copy response text"
              >
                {copiedText ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedText ? 'Copied' : 'Copy'}</span>
              </button>

              {onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-[#1E293B] text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
                  title="Regenerate response"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              )}

              <div className="w-px h-3 bg-[#334155] mx-1" />

              <button
                onClick={() => setFeedback(feedback === 'like' ? null : 'like')}
                className={`p-1.5 rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer ${
                  feedback === 'like' ? 'text-[#10B981]' : 'text-[#CBD5E1] hover:text-white'
                }`}
                title="Good response"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setFeedback(feedback === 'dislike' ? null : 'dislike')}
                className={`p-1.5 rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer ${
                  feedback === 'dislike' ? 'text-rose-400' : 'text-[#CBD5E1] hover:text-white'
                }`}
                title="Poor response"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* User Message Bubble */
        <div className="self-end ml-auto max-w-[80%] flex items-start gap-3 justify-end relative my-2">
          <div className="bg-[#6366F1]/20 border border-[#6366F1]/30 text-[#F8FAFC] rounded-2xl p-4 text-sm leading-relaxed shadow-sm rounded-tr-none">
            {/* Direct Single Image Attachment Object Rendering */}
            {message.attachment && (
              <div className="my-2 overflow-hidden rounded-lg border border-slate-700/50 max-w-[220px] shadow-md">
                <img 
                  src={message.attachment.previewUrl || message.attachment.data || message.attachment}
                  alt={message.attachmentName || "Uploaded image"}
                  className="max-w-[220px] max-h-[160px] rounded-lg object-cover cursor-pointer hover:scale-105 transition-transform duration-200" 
                  onClick={() => window.open(message.attachment.previewUrl || message.attachment.data || message.attachment, '_blank')}
                />
              </div>
            )}

            {/* Array of Image / Document Attachments in User Message Bubble */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3 border-b border-[#334155]/40 pb-2.5">
                {attachments.map((att, idx) => {
                  const isImage = (att.type === 'image' || att.mimeType?.startsWith('image/') || att.previewUrl || (typeof att === 'string' && att.startsWith('data:image')));
                  const imgSrc = att.previewUrl || att.data || att.base64 || (typeof att === 'string' ? att : null);

                  return isImage && imgSrc ? (
                    <div key={idx} className="my-2 overflow-hidden rounded-lg border border-slate-700/50 max-w-[220px] shadow-md">
                      <img
                        src={imgSrc}
                        alt={att.name || 'Uploaded attachment'}
                        className="max-w-[220px] max-h-[160px] rounded-lg object-cover cursor-pointer hover:scale-105 transition-transform duration-200"
                        onClick={() => window.open(imgSrc, '_blank')}
                      />
                    </div>
                  ) : (
                    <div
                      key={idx}
                      className="bg-[#1E293B]/90 border border-[#334155] px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 text-[#CBD5E1] font-mono shadow-sm"
                    >
                      {att.type === 'code' ? (
                        <FileCode className="w-4 h-4 text-[#10B981]" />
                      ) : (
                        <FileText className="w-4 h-4 text-[#818CF8]" />
                      )}
                      <span>{att.name || 'Attachment'}</span>
                      {att.size && <span className="text-[10px] text-[#94A3B8]">({formatFileSize(att.size)})</span>}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="whitespace-pre-wrap font-sans">{cleanPromptContent(message.content)}</div>
          </div>

          <div className="w-8 h-8 rounded-xl bg-[#6366F1] text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 shadow-md shadow-[#6366F1]/20 border border-[#334155]">
            {user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
        </div>
      )}

      {/* Live Preview Sandbox Modal Trigger */}
      {previewData && (
        <PreviewSandbox
          code={previewData.code}
          language={previewData.language}
          onClose={() => setPreviewData(null)}
        />
      )}
    </div>
  );
}
