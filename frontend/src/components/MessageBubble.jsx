import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Play, RotateCcw, FileText, FileCode, Sparkles, Clock, Download } from 'lucide-react';
import { isPreviewable } from '../utils/codeExtractor';
import PreviewSandbox from './PreviewSandbox';

export default function MessageBubble({ message, isStreaming, user, onRegenerate }) {
  const isAssistant = message.role === 'assistant';
  const [copiedText, setCopiedText] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState(null);
  const [previewData, setPreviewData] = useState(null);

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

  const cleanPromptContent = (text) => {
    if (!text) return '';
    return text.replace(/\n\n\[Attached Image:[^\]]+\]/g, '').replace(/\[Attached Image:[^\]]+\]/g, '').trim();
  };

  return (
    <div className="w-full py-2 animate-blur-in">
      {isAssistant ? (
        <div className="w-full flex items-start gap-3.5 justify-start group">
          {/* Assistant AI Avatar Icon */}
          <div className="w-7 h-7 rounded-xl overflow-hidden border border-white/15 p-0.5 bg-neutral-900 shadow-md flex-shrink-0 mt-0.5">
            <img
              src="/pramiti-logo.png"
              alt="Pramiti AI"
              className="w-full h-full object-cover rounded-lg"
            />
          </div>

          {/* Fluid Assistant Content Area (Claude / ChatGPT style) */}
          <div className="flex-1 min-w-0 text-neutral-200 text-sm sm:text-base leading-relaxed">
            {/* Generated AI Image Display Card */}
            {message.generatedImage && (
              <div className="my-3 p-3 bg-black/50 border border-white/10 rounded-2xl space-y-2.5 max-w-md shadow-xl backdrop-blur-md">
                <div className="flex items-center justify-between text-xs text-neutral-300 px-1 font-mono-code">
                  <span className="flex items-center gap-1.5 text-violet-400 font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generated Artifact</span>
                  </span>
                  <span className="text-[10px] text-amber-400 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    <Clock className="w-3 h-3" />
                    <span>7-Min Auto-Purge</span>
                  </span>
                </div>

                <img
                  src={message.generatedImage.imageUrl || message.generatedImage.rawUrl}
                  alt={message.generatedImage.prompt || "AI generated image"}
                  className="w-full h-auto rounded-xl object-cover border border-white/10 cursor-pointer hover:scale-[1.01] transition-transform duration-200"
                  onClick={() => window.open(message.generatedImage.imageUrl || message.generatedImage.rawUrl, '_blank')}
                />
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-[11px] text-neutral-400 italic truncate max-w-[240px]">
                    "{message.generatedImage.prompt}"
                  </span>
                  <a
                    href={message.generatedImage.imageUrl || message.generatedImage.rawUrl}
                    download={`pramiti_ai_image_${Date.now()}.png`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-neutral-200 text-[#050507] text-[11px] font-semibold transition-colors cursor-pointer shadow-sm"
                  >
                    <Download className="w-3 h-3" />
                    <span>Save</span>
                  </a>
                </div>
              </div>
            )}

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                strong: ({ node, ...props }) => (
                  <strong className="font-semibold text-white" {...props} />
                ),
                p: ({ node, ...props }) => (
                  <p className="mb-3 last:mb-0 leading-relaxed text-neutral-200" {...props} />
                ),
                ul: ({ node, ...props }) => (
                  <ul className="list-disc list-inside space-y-1.5 my-3 text-neutral-200 pl-1" {...props} />
                ),
                ol: ({ node, ...props }) => (
                  <ol className="list-decimal list-inside space-y-1.5 my-3 text-neutral-200 pl-1" {...props} />
                ),
                table: ({ node, ...props }) => (
                  <div className="overflow-x-auto my-3 rounded-xl border border-white/10 shadow-md">
                    <table className="w-full text-xs text-left text-neutral-200" {...props} />
                  </div>
                ),
                th: ({ node, ...props }) => (
                  <th className="bg-white/[0.04] px-3.5 py-2 border-b border-white/10 font-semibold text-white" {...props} />
                ),
                td: ({ node, ...props }) => (
                  <td className="px-3.5 py-2 border-b border-white/[0.06]" {...props} />
                ),
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  const lang = match ? match[1] : '';
                  const rawCode = String(children).replace(/\n$/, '');
                  const codeId = `code-${Math.random()}`;

                  if (inline) {
                    return (
                      <code
                        className="bg-white/[0.08] text-violet-300 px-1.5 py-0.5 rounded font-mono-code text-xs font-medium border border-white/10"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }

                  return (
                    <div className="my-4 rounded-xl bg-[#121217] border border-white/10 overflow-hidden shadow-xl text-white">
                      {/* Code Header Bar */}
                      <div className="bg-[#181820] border-b border-white/10 px-4 py-2 flex justify-between items-center text-xs font-mono-code text-neutral-300">
                        <span className="text-violet-400 font-semibold text-xs flex items-center gap-1.5">
                          <FileCode className="w-3.5 h-3.5" />
                          <span>{lang || 'code'}</span>
                        </span>

                        <div className="flex items-center gap-2">
                          {isPreviewable(lang) && (
                            <button
                              onClick={() => setPreviewData({ code: rawCode, language: lang })}
                              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-white transition-colors text-xs font-sans font-medium cursor-pointer"
                              title="Run Sandbox Preview"
                            >
                              <Play className="w-3 h-3 text-emerald-400" />
                              <span>Preview</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleCopyCode(rawCode, codeId)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 hover:text-white transition-colors text-xs font-sans cursor-pointer"
                            title="Copy code snippet"
                          >
                            {copiedCodeId === codeId ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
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

                      {/* Code Pre Container */}
                      <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono-code text-neutral-200 leading-relaxed bg-[#121217]">
                        <code>{rawCode}</code>
                      </pre>
                    </div>
                  );
                }
              }}
            >
              {message.content}
            </ReactMarkdown>

            {/* Quick Minimal Actions on Hover */}
            <div className="flex items-center gap-2 mt-2 text-xs text-neutral-400 opacity-70 hover:opacity-100 transition-opacity">
              <button
                onClick={handleCopyText}
                className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer py-1 px-2.5 rounded-lg hover:bg-white/[0.06]"
                title="Copy entire response"
              >
                {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedText ? 'Copied' : 'Copy'}</span>
              </button>

              {onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer py-1 px-2.5 rounded-lg hover:bg-white/[0.06]"
                  title="Regenerate response"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* User Message Bubble (ChatGPT Style: Rounded Pill on Right with Obsidian Indigo Tint) */
        <div className="w-full flex justify-end">
          <div className="max-w-[80%] bg-[#242430] border border-white/10 text-white p-3.5 px-5 rounded-2xl sm:rounded-3xl shadow-md text-sm sm:text-base leading-relaxed">
            {/* Direct Single Image Attachment */}
            {message.attachment && (
              <div className="my-2 overflow-hidden rounded-xl border border-white/10 max-w-[240px] shadow-md">
                <img 
                  src={message.attachment.previewUrl || message.attachment.data || message.attachment}
                  alt={message.attachmentName || "Uploaded image"}
                  className="max-w-[240px] max-h-[180px] rounded-xl object-cover cursor-pointer hover:scale-105 transition-transform duration-200" 
                  onClick={() => window.open(message.attachment.previewUrl || message.attachment.data || message.attachment, '_blank')}
                />
              </div>
            )}

            {/* Array of Image / Document Attachments in User Message Bubble */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2 border-b border-white/10 pb-2">
                {attachments.map((att, idx) => {
                  const isImage = (att.type === 'image' || att.mimeType?.startsWith('image/') || att.previewUrl || (typeof att === 'string' && att.startsWith('data:image')));
                  const imgSrc = att.previewUrl || att.data || att.base64 || (typeof att === 'string' ? att : null);

                  return isImage && imgSrc ? (
                    <div key={idx} className="my-2 overflow-hidden rounded-xl border border-white/10 max-w-[240px] shadow-md">
                      <img
                        src={imgSrc}
                        alt={att.name || 'Uploaded attachment'}
                        className="max-w-[240px] max-h-[180px] rounded-xl object-cover cursor-pointer hover:scale-105 transition-transform duration-200"
                        onClick={() => window.open(imgSrc, '_blank')}
                      />
                    </div>
                  ) : (
                    <div
                      key={idx}
                      className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 text-white font-mono-code shadow-sm"
                    >
                      {att.type === 'code' ? (
                        <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-neutral-300" />
                      )}
                      <span>{att.name || 'Attachment'}</span>
                      {att.size && <span className="text-[10px] text-neutral-400">({formatFileSize(att.size)})</span>}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="whitespace-pre-wrap">{cleanPromptContent(message.content)}</div>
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
