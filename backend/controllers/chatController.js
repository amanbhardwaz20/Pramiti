import { streamChatCompletion, generateAutoTitle } from '../services/aiRouter.js';

export const CALL_VISION_MODELS = [
  "openrouter/free",
  "google/gemma-4-26b-a4b-it:free",
  "meta-llama/llama-3.2-11b-vision-instruct:free",
  "qwen/qwen2.5-vl-72b-instruct:free"
];

export const CALL_TEXT_MODELS = [
  "openrouter/free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "google/gemma-4-31b-it:free"
];

/**
 * Controller handler for POST /api/chat/completion
 * Streams text chunks using Server-Sent Events (SSE)
 */
export async function handleChatCompletion(req, res) {
  const { prompt, messages, attachments, persona, tokenWindowLimit, model, threadId } = req.body || {};

  if (!prompt && (!Array.isArray(messages) || messages.length === 0)) {
    return res.status(400).json({
      success: false,
      error: 'Either "prompt" string or "messages" array is required.'
    });
  }

  const hasAttachments = Array.isArray(attachments) && attachments.length > 0;
  let targetModel = model || (hasAttachments ? CALL_VISION_MODELS[0] : CALL_TEXT_MODELS[0]);

  if (hasAttachments) {
    console.log(`[ChatController] Image attachment detected. Dispatching vision fallback loop starting with: ${targetModel}`);
  }

  // Set SSE Headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering if proxied

  let isClientConnected = true;

  req.on('close', () => {
    isClientConnected = false;
  });

  try {
    const generator = streamChatCompletion(prompt, messages, attachments, tokenWindowLimit, persona, targetModel);

    for await (const chunk of generator) {
      if (!isClientConnected) {
        console.log(`[ChatController] Client disconnected for thread ${threadId || 'unknown'}`);
        break;
      }
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
    }

    if (isClientConnected) {
      res.write('data: [DONE]\n\n');
      res.end();
    }
  } catch (err) {
    console.error('[ChatController] Completion Error:', err.message);

    if (isClientConnected) {
      res.write(`data: ${JSON.stringify({ error: err.message || 'Internal Server Error' })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
    }
  }
}

/**
 * Controller handler for POST /api/chat/auto-title
 * Generates dynamic 3-5 word title based strictly on user prompt context
 */
export async function handleAutoTitle(req, res) {
  try {
    const { messages, initialPrompt } = req.body || {};
    const inputData = initialPrompt || (Array.isArray(messages) ? messages[0]?.content : '');

    if (!inputData || typeof inputData !== 'string' || !inputData.trim()) {
      return res.status(200).json({
        success: true,
        title: 'New Chat'
      });
    }

    const promptText = inputData.trim();
    const title = await generateAutoTitle(promptText);

    const finalTitle = (title && title.trim() && title !== 'New Chat')
      ? title.trim()
      : (promptText.length > 30 ? promptText.slice(0, 30).trim() + '...' : promptText);

    return res.status(200).json({
      success: true,
      title: finalTitle
    });
  } catch (err) {
    console.error('[ChatController] Auto-Title Error:', err.message);
    const promptText = (req.body?.initialPrompt || '').trim();
    const fallbackTitle = promptText.length > 30 ? promptText.slice(0, 30).trim() + '...' : promptText;
    return res.status(200).json({
      success: true,
      title: fallbackTitle || 'New Chat'
    });
  }
}
