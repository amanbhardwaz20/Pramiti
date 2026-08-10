import { streamChatCompletion } from '../services/aiRouter.js';
import { generateChatTitle } from '../services/titleService.js';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://rhrlpoivovwwpxrlglxg.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey || 'placeholder');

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

    let fullResponseText = '';

    for await (const chunk of generator) {
      if (!isClientConnected) {
        console.log(`[ChatController] Client disconnected for thread ${threadId || 'unknown'}`);
        break;
      }
      fullResponseText += chunk;
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
    }

    if (isClientConnected) {
      // 1. Auto-save Messages and Thread to Supabase using Service Role Key
      if (threadId) {
        try {
          const userIdToSave = req.user?.id || '00000000-0000-0000-0000-000000000000';
          const { data: existingThread } = await supabase.from('threads').select('title').eq('id', threadId).single();
          const quickTitle = prompt ? (prompt.length > 25 ? prompt.slice(0, 25).trim() + '...' : prompt.trim()) : 'New Chat';
          const titleToUse = (existingThread && existingThread.title && existingThread.title !== 'New Chat') ? existingThread.title : quickTitle;

          await supabase.from('threads').upsert(
            { id: threadId, user_id: userIdToSave, title: titleToUse, updated_at: new Date().toISOString() },
            { onConflict: 'id' }
          );

          if (prompt && prompt.trim()) {
            await supabase.from('messages').insert([
              { thread_id: threadId, user_id: userIdToSave, role: 'user', content: prompt.trim() }
            ]);
          }
          if (fullResponseText && fullResponseText.trim()) {
            await supabase.from('messages').insert([
              { thread_id: threadId, user_id: userIdToSave, role: 'assistant', content: fullResponseText.trim() }
            ]);
          }
        } catch (saveErr) {
          console.warn('[ChatController] DB auto-save notice:', saveErr.message);
        }

        // 2. Auto-Title Trigger Logic (Runs when messageCount === 1 or messageCount % 10 === 0)
        try {
          const userMsgs = (messages || []).filter(m => m.role === 'user');
          const messageCount = userMsgs.length + 1;

          if (messageCount === 1 || messageCount % 10 === 0) {
            let currentTitle = 'New Chat';
            const { data: threadRow } = await supabase.from('threads').select('title').eq('id', threadId).single();
            if (threadRow && threadRow.title) {
              currentTitle = threadRow.title;
            }

            const allMessages = [...(messages || []), { role: 'user', content: prompt || '' }];
            const newTitle = await generateChatTitle(allMessages, currentTitle);

            if (newTitle && newTitle !== currentTitle) {
              await supabase.from('threads').update({ title: newTitle }).eq('id', threadId);
              res.write(`data: ${JSON.stringify({ updatedTitle: newTitle })}\n\n`);
            }
          }
        } catch (tErr) {
          console.warn('[ChatController] Auto-title trigger notice:', tErr.message);
        }
      }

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
    const inputMsgs = Array.isArray(messages) && messages.length > 0
      ? messages
      : (initialPrompt ? [{ role: 'user', content: initialPrompt }] : []);

    if (inputMsgs.length === 0) {
      return res.status(200).json({
        success: true,
        title: 'New Chat'
      });
    }

    const title = await generateChatTitle(inputMsgs, 'New Chat');

    return res.status(200).json({
      success: true,
      title: title || 'New Chat'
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
