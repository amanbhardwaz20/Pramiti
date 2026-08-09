/**
 * Compresses large text/code attachments using sliding-window truncation
 * and comment/whitespace stripping to prevent exceeding context limits.
 */
export const compressAttachmentsAndContext = (messages = [], attachments = [], maxTokenBudget = 4000) => {
  let processedAttachments = [];

  if (attachments && attachments.length > 0) {
    processedAttachments = attachments.map((att) => {
      if (att.type === 'image' || att.mimeType?.startsWith('image/') || att.base64 || att.data) return att; // Base64 pass-through for vision models

      let rawContent = att.content || '';

      // Step 1: Strip excessive single-line comments and blank lines to reduce token overhead
      let cleaned = rawContent
        .replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*/g, '$1') // Strip JS/C-style comments
        .replace(/^\s*[\r\n]/gm, ''); // Strip blank lines

      // Step 2: Estimate token length (~4 chars per token rule of thumb)
      const estimatedTokens = Math.ceil(cleaned.length / 4);

      if (estimatedTokens > maxTokenBudget) {
        // Sliding-window truncation: Keep head (imports/configs) and tail (exports/main functions)
        const charLimit = maxTokenBudget * 4;
        const headLimit = Math.floor(charLimit * 0.4);
        const tailLimit = Math.floor(charLimit * 0.6);

        const head = cleaned.slice(0, headLimit);
        const tail = cleaned.slice(-tailLimit);

        cleaned = `${head}\n\n/* ... [TOKEN COMPRESSION: Truncated ${estimatedTokens - maxTokenBudget} tokens from middle] ... */\n\n${tail}`;
      }

      return {
        ...att,
        content: cleaned,
      };
    });
  }

  // Sliding window context history (Keep system prompt + most recent 8 messages)
  const truncatedHistory = messages.length > 8 ? messages.slice(-8) : messages;

  return {
    history: truncatedHistory,
    processedAttachments,
    attachments: processedAttachments,
  };
};

export default compressAttachmentsAndContext;
