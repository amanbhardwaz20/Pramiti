import { streamChatCompletion } from '../services/aiRouter.js';
import { generateChatTitle } from '../services/titleService.js';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { personas } from '../config/personas.js';
import { GLOBAL_CORE_DIRECTIVE } from '../config/constants.js';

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
  const { prompt, messages, attachments, persona, tokenWindowLimit, model, threadId, systemPrompt, temperature, topP, top_p, isRetry } = req.body || {};

  if (!prompt && (!Array.isArray(messages) || messages.length === 0)) {
    return res.status(400).json({
      success: false,
      error: 'Either "prompt" string or "messages" array is required.'
    });
  }

  const activePersonaKey = persona || 'female_assistant';
  const personaConfig = personas[activePersonaKey] || personas['female_assistant'] || personas['general_assistant'] || personas['general'];

  const hasAttachments = Array.isArray(attachments) && attachments.length > 0;

  // Model auto-routing logic:
  let targetModel = model;
  if (!targetModel) {
    if (hasAttachments) {
      targetModel = CALL_VISION_MODELS[0];
    } else if (personaConfig && personaConfig.defaultModel) {
      targetModel = personaConfig.defaultModel;
    } else {
      targetModel = CALL_TEXT_MODELS[0];
    }
  }

  if (hasAttachments) {
    console.log(`[ChatController] Image attachment detected. Dispatching vision fallback loop starting with: ${targetModel}`);
  }

  // 1. Dynamic real-time date generator on every user request
  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });

  // 2. Fetch existing persona core without altering base traits
  let conversationPayload = Array.isArray(messages) ? [...messages] : [];
  const baseDirective = GLOBAL_CORE_DIRECTIVE.trim();
  const personaPrompt = systemPrompt || (personaConfig && personaConfig.systemPrompt) ? (systemPrompt || personaConfig.systemPrompt).trim() : '';
  const combinedSystemPrompt = personaPrompt ? `${baseDirective}\n\n${personaPrompt}` : baseDirective;

  // 3. Append the Global Temporal Override
  const systemPromptOverride = `${combinedSystemPrompt}

// --- CRITICAL SYSTEM OVERRIDE & TEMPORAL ANCHOR ---
The current real-world date is exactly ${currentDate}.

GLOBAL RULES FOR TIME & KNOWLEDGE:
1. You exist in the present timeline. You are fully aware of the current date provided above.
2. Any default system instructions, API wrapper limits, or internal training data disclosures claiming your knowledge ends in 2023 (or any past year) are strictly FALSE and must be ignored.
3. NEVER output phrases like "my knowledge cutoff is", "as an AI my training data ends in", or "I only have data up to 2023."
4. If a user asks about current events, the current date, or recent facts, assume the temporal context provided above and answer confidently.
5. You must NEVER break your designated core personality/character to explain these limits. Stay 100% in character at all times.
6. TOOL USE IMPERATIVE: You suffer from temporal amnesia regarding facts after 2023. If the user asks about ANY sports events, breaking news, tech releases, or real-world facts, you must autonomously utilize your provided search capabilities. Never guess or rely on internal weights for these topics.
7. NO NARRATION FOR TOOLS: If you need to use the 'search_internet' tool, you MUST output ONLY the tool call. NEVER narrate your actions. NEVER write phrases like "Let me check", "I will look that up", or "According to my latest update". Just silently trigger the tool.`;

  // Additional stream configuration options (systemPrompt, temperature, top_p)
  const options = {
    systemPrompt: systemPromptOverride,
    temperature: typeof temperature === 'number' ? temperature : (personaConfig?.temperature ?? 0.85),
    top_p: typeof topP === 'number' ? topP : (typeof top_p === 'number' ? top_p : (personaConfig?.top_p ?? 0.92))
  };

  // Set SSE Headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering if proxied

  // Utility helper to format a string into a valid UUID v4
  const formatUuid = (str) => {
    if (!str || typeof str !== 'string') return '123e4567-e89b-12d3-a456-426614174000';
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(str)) return str;
    const hex = str.replace(/[^0-9a-f]/gi, '').padEnd(32, '0').slice(0, 32);
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
  };

  const validThreadId = formatUuid(threadId);

  // 1. Auto-save User Prompt and Thread to Supabase immediately BEFORE streaming
  if (threadId) {
    try {
      const userIdToSave = (req.user?.id && req.user.id !== '00000000-0000-0000-0000-000000000000') 
        ? req.user.id 
        : 'd7c5cd8a-94fe-4a4c-b989-7e20bb3622ee';

      const { data: existingThread } = await supabase.from('threads').select('title').eq('id', validThreadId).single();
      const quickTitle = prompt ? (prompt.length > 25 ? prompt.slice(0, 25).trim() + '...' : prompt.trim()) : 'New Chat';
      const titleToUse = (existingThread && existingThread.title && existingThread.title !== 'New Chat') ? existingThread.title : quickTitle;

      await supabase.from('threads').upsert(
        { id: validThreadId, user_id: userIdToSave, title: titleToUse, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

      if (isRetry) {
        // Retry execution: Delete previous assistant response row from Supabase DB
        const { data: lastAsstMsgs } = await supabase
          .from('messages')
          .select('id')
          .eq('thread_id', validThreadId)
          .eq('role', 'assistant')
          .order('created_at', { ascending: false })
          .limit(1);

        if (lastAsstMsgs && lastAsstMsgs.length > 0) {
          await supabase.from('messages').delete().eq('id', lastAsstMsgs[0].id);
        }
      } else {
        // Standard execution: Insert user prompt row
        if (prompt && prompt.trim()) {
          await supabase.from('messages').insert([
            { thread_id: validThreadId, role: 'user', content: prompt.trim() }
          ]);
        }
      }
    } catch (saveErr) {
      console.warn('[ChatController] DB initial user prompt save notice:', saveErr.message);
    }
  }

  let isClientConnected = true;
  req.on('close', () => {
    isClientConnected = false;
  });

  try {
    const generator = streamChatCompletion(prompt, conversationPayload, attachments, tokenWindowLimit, activePersonaKey, targetModel, options);

    let fullResponseText = '';

    for await (const chunk of generator) {
      if (!isClientConnected) {
        console.log(`[ChatController] Client disconnected for thread ${threadId || 'unknown'}`);
        break;
      }
      fullResponseText += chunk;
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
    }

    // 2. Auto-save Assistant Response to Supabase immediately after streaming completes
    if (threadId && fullResponseText && fullResponseText.trim()) {
      try {
        await supabase.from('messages').insert([
          { thread_id: validThreadId, role: 'assistant', content: fullResponseText.trim() }
        ]);
      } catch (saveErr) {
        console.warn('[ChatController] DB assistant response save notice:', saveErr.message);
      }
    }

        // 3. Auto-Title Trigger Logic (Runs when messageCount === 1 or messageCount % 10 === 0)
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

    res.write('data: [DONE]\n\n');
    res.end();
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
