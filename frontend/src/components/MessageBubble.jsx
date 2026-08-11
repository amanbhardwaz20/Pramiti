import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Play, ThumbsUp, ThumbsDown, RotateCcw, FileText, FileCode, Download, Sparkles, Clock, FileSpreadsheet, File } from 'lucide-react';
import { isPreviewable } from '../utils/codeExtractor';
import PreviewSandbox from './PreviewSandbox';
import { exportToDocxFile, exportToPdfFile, exportToCsvFile, exportToTextFile } from '../utils/fileExporter';

export default function MessageBubble({ message, isStreaming, user, onRegenerate }) {
  const isAssistant = message.role === 'assistant';
  const [copiedText, setCopiedText] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState(null);
  const [previewData, setPreviewData] = useState(null); // { code, language }
  const [feedback, setFeedback] = useState(null); // 'like' | 'dislike'
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);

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

  const handleExportFile = (format) => {
    const defaultName = `pramiti_export_${Date.now()}`;
    const textContent = message.content || '';

    switch (format) {
      case 'docx':
        exportToDocxFile(`${defaultName}.docx`, textContent);
        break;
      case 'pdf':
        exportToPdfFile(`${defaultName}.pdf`, textContent);
        break;
      case 'csv':
        exportToCsvFile(`${defaultName}.csv`, textContent);
        break;
      case 'txt':
        exportToTextFile(`${defaultName}.txt`, textContent);
        break;
      case 'py':
        exportToTextFile(`${defaultName}.py`, textContent, 'text/x-python;charset=utf-8');
        break;
      case 'js':
        exportToTextFile(`${defaultName}.js`, textContent, 'text/javascript;charset=utf-8');
        break;
      default:
        exportToTextFile(`${defaultName}.txt`, textContent);
    }
    setDownloadMenuOpen(false);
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
    <div className="w-full">
      {isAssistant ? (
        <div className="w-full flex items-start gap-3 justify-start">
          {/* Assistant AI Avatar */}
          <img
            src="/pramiti-logo.png"
            alt="Pramiti AI"
            className="w-8 h-8 rounded-lg object-cover shadow-md border border-[var(--border-color)] flex-shrink-0 mt-0.5"
          />

          {/* Assistant Content Block */}
          <div className="max-w-[85%] bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--secondary-text)] rounded-2xl p-4 text-sm leading-relaxed shadow-sm rounded-tl-none relative">
            
            {/* Generated AI Image Display Card */}
            {message.generatedImage && (
              <div className="my-3 p-3 bg-black/40 border border-zinc-700/60 rounded-2xl space-y-2.5 max-w-md shadow-xl">
                <div className="flex items-center justify-between text-xs text-zinc-300 px-1 font-mono">
                  <span className="flex items-center gap-1.5 text-indigo-400 font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Generated Image</span>
                  </span>
                  <span className="text-[10px] text-amber-400/90 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    <Clock className="w-3 h-3" />
                    <span>7-Min Auto-Purge Active</span>
                  </span>
                </div>
                <img
                  src={message.generatedImage.imageUrl || message.generatedImage.rawUrl}
                  alt={message.generatedImage.prompt || "AI generated image"}
                  className="w-full h-auto rounded-xl object-cover border border-zinc-800 cursor-pointer hover:scale-[1.02] transition-transform duration-200"
                  onClick={() => window.open(message.generatedImage.imageUrl || message.generatedImage.rawUrl, '_blank')}
                />
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-[11px] text-gray-400 italic truncate max-w-[240px]">
                    "{message.generatedImage.prompt}"
                  </span>
                  <a
                    href={message.generatedImage.imageUrl || message.generatedImage.rawUrl}
                    download={`pramiti_ai_image_${Date.now()}.png`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-medium transition-colors cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Save PNG</span>
                  </a>
                </div>
              </div>
            )}

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                strong: ({ node, ...props }) => (
                  <strong className="font-semibold text-[var(--badge-text)]" {...props} />
                ),
                p: ({ node, ...props }) => (
                  <p className="mb-2 last:mb-0 leading-relaxed text-[var(--secondary-text)]" {...props} />
                ),
                ul: ({ node, ...props }) => (
                  <ul className="list-disc list-inside space-y-1 my-2 text-[var(--secondary-text)]" {...props} />
                ),
                ol: ({ node, ...props }) => (
                  <ol className="list-decimal list-inside space-y-1 my-2 text-[var(--secondary-text)]" {...props} />
                ),
                table: ({ node, ...props }) => (
                  <div className="overflow-x-auto my-3 rounded-xl border border-[var(--border-color)]">
                    <table className="w-full text-xs text-left text-[var(--secondary-text)]" {...props} />
                  </div>
                ),
                th: ({ node, ...props }) => (
                  <th className="bg-[var(--secondary-bg)] px-3 py-2 border-b border-[var(--border-color)] font-semibold text-[var(--badge-text)]" {...props} />
                ),
                td: ({ node, ...props }) => (
                  <td className="px-3 py-2 border-b border-[var(--border-color)]" {...props} />
                ),
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  const lang = match ? match[1] : '';
                  const rawCode = String(children).replace(/\n$/, '');
                  const codeId = `code-${Math.random()}`;

                  if (inline) {
                    return (
                      <code
                        className="bg-[var(--badge-bg)] text-[var(--badge-text)] px-1.5 py-0.5 rounded font-mono text-xs font-semibold border border-[var(--badge-border)]"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }

                  return (
                    <div className="my-3 rounded-xl bg-[#090D16] border border-[var(--border-color)] overflow-hidden shadow-xl text-white">
                      {/* Code Header Bar */}
                      <div className="bg-[#111827] border-b border-gray-800 px-4 py-2 flex justify-between items-center text-xs font-mono text-gray-200">
                        <span className="text-[var(--badge-text)] font-semibold uppercase text-[11px]">
                          {lang || 'code'}
                        </span>

                        <div className="flex items-center gap-2">
                          {/* Preview Sandbox Trigger */}
                          {isPreviewable(lang) && (
                            <button
                              onClick={() => setPreviewData({ code: rawCode, language: lang })}
                              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--primary-color)]/30 hover:bg-[var(--primary-color)]/60 text-white transition-colors text-[11px] font-sans font-medium cursor-pointer"
                              title="Run Live Code Sandbox Preview"
                            >
                              <Play className="w-3 h-3 text-emerald-400" />
                              <span>Preview</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleCopyCode(rawCode, codeId)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-colors text-[11px] font-sans cursor-pointer"
                            title="Copy code snippet"
                          >
                            {copiedCodeId === codeId ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">Copied!</span>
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
                      <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono text-gray-100 leading-relaxed bg-[#0B0F17]">
                        <code>{rawCode}</code>
                      </pre>
                    </div>
                  );
                }
              }}
            >
              {message.content}
            </ReactMarkdown>

            {/* Response Footer Actions */}
            <div className="flex items-center gap-2 mt-2 px-1 text-xs text-[var(--secondary-text)] opacity-80 relative">
              <button
                onClick={handleCopyText}
                className="flex items-center gap-1 hover:opacity-100 transition-opacity cursor-pointer py-1 px-2 rounded hover:bg-[var(--secondary-bg)]"
                title="Copy entire response"
              >
                {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedText ? 'Copied' : 'Copy'}</span>
              </button>

              {/* Multi-Format Ephemeral File Export Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setDownloadMenuOpen(!downloadMenuOpen)}
                  className="flex items-center gap-1 hover:opacity-100 transition-opacity cursor-pointer py-1 px-2 rounded hover:bg-[var(--secondary-bg)] text-indigo-400 font-medium"
                  title="Download output as document or code file (7-min temp blob)"
                >
                  <Download className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Download File</span>
                </button>

                {downloadMenuOpen && (
                  <div className="absolute left-0 bottom-full mb-2 w-48 bg-[#18181b] border border-zinc-700 rounded-xl p-1.5 shadow-2xl z-50 flex flex-col gap-1 text-xs text-white">
                    <div className="text-[10px] font-bold text-amber-400 px-2 py-1 flex items-center gap-1 border-b border-zinc-800">
                      <Clock className="w-3 h-3" />
                      <span>7-Min Temp Purge Storage</span>
                    </div>
                    <button
                      onClick={() => handleExportFile('docx')}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-blue-400" /> Word (.docx)</span>
                      <span className="text-[10px] text-gray-400">DOCX</span>
                    </button>
                    <button
                      onClick={() => handleExportFile('pdf')}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-rose-400" /> PDF Document</span>
                      <span className="text-[10px] text-gray-400">PDF</span>
                    </button>
                    <button
                      onClick={() => handleExportFile('csv')}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2"><FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Excel CSV</span>
                      <span className="text-[10px] text-gray-400">CSV</span>
                    </button>
                    <button
                      onClick={() => handleExportFile('py')}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2"><FileCode className="w-3.5 h-3.5 text-amber-400" /> Python Code</span>
                      <span className="text-[10px] text-gray-400">.PY</span>
                    </button>
                    <button
                      onClick={() => handleExportFile('txt')}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2"><File className="w-3.5 h-3.5 text-gray-400" /> Plain Text</span>
                      <span className="text-[10px] text-gray-400">.TXT</span>
                    </button>
                  </div>
                )}
              </div>

              {onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="flex items-center gap-1 hover:opacity-100 transition-opacity cursor-pointer py-1 px-2 rounded hover:bg-[var(--secondary-bg)]"
                  title="Regenerate AI Response"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* User Message Bubble */
        <div className="w-full flex items-center gap-3 justify-end">
          <div className="max-w-[75%] bg-[var(--primary)] text-[var(--primary-text)] font-semibold p-3.5 px-5 rounded-2xl shadow-sm rounded-tr-none text-sm leading-relaxed">
            {/* Direct Single Image Attachment Object Rendering */}
            {message.attachment && (
              <div className="my-2 overflow-hidden rounded-lg border border-black/20 max-w-[220px] shadow-md">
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
              <div className="flex flex-wrap gap-2 mb-3 border-b border-black/20 pb-2.5">
                {attachments.map((att, idx) => {
                  const isImage = (att.type === 'image' || att.mimeType?.startsWith('image/') || att.previewUrl || (typeof att === 'string' && att.startsWith('data:image')));
                  const imgSrc = att.previewUrl || att.data || att.base64 || (typeof att === 'string' ? att : null);

                  return isImage && imgSrc ? (
                    <div key={idx} className="my-2 overflow-hidden rounded-lg border border-black/20 max-w-[220px] shadow-md">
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
                      className="bg-black/10 border border-black/20 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 text-[var(--primary-text)] font-mono shadow-sm"
                    >
                      {att.type === 'code' ? (
                        <FileCode className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <FileText className="w-4 h-4 opacity-80" />
                      )}
                      <span>{att.name || 'Attachment'}</span>
                      {att.size && <span className="text-[10px] opacity-70">({formatFileSize(att.size)})</span>}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="whitespace-pre-wrap font-sans">{cleanPromptContent(message.content)}</div>
          </div>

          <div className="w-8 h-8 rounded-xl bg-[var(--primary)] text-[var(--primary-text)] flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 shadow-md border border-[var(--border-color)]">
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
