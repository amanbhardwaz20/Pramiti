import { useState, useRef, useEffect, useCallback } from 'react';
import { supabase } from '../config/supabaseClient';
import { formatPromptWithAttachments } from '../utils/fileExtractor';
import { personas } from '../config/personas';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || 'https://pramiti-backend.onrender.com';

export function useChatStream({ activeThreadId, user, activePersona = 'female_assistant', activeModel = 'google/gemini-3.6-flash', onAutoTitle, isInspectionMode = false }) {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const activeThreadIdRef = useRef(activeThreadId);

  useEffect(() => {
    activeThreadIdRef.current = activeThreadId;
  }, [activeThreadId]);

  // Stop streaming explicitly
  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  }, []);

  // Cleanup abort controller on thread change or unmount
  useEffect(() => {
    stopStreaming();
  }, [activeThreadId, stopStreaming]);

  // Load thread messages from Supabase or localStorage cache for instant history retrieval
  useEffect(() => {
    let isMounted = true;
    async function loadThreadMessages() {
      if (!activeThreadId) {
        setMessages([]);
        return;
      }

      // Check localStorage cache first for instant UI response (user-scoped with 7-day expiration)
      let hasCached = false;
      const cacheKey = user?.id ? `pramiti_${user.id}_msgs_${activeThreadId}` : `pramiti_msgs_${activeThreadId}`;
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const lastMsg = parsed[parsed.length - 1];
            const lastTime = lastMsg?.created_at || lastMsg?.createdAt || lastMsg?.timestamp;
            const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
            const isExpired = lastTime && new Date(lastTime).getTime() < sevenDaysAgoMs;

            if (isExpired) {
              localStorage.removeItem(cacheKey);
              localStorage.removeItem(`pramiti_msgs_${activeThreadId}`);
            } else if (isMounted) {
              setMessages(parsed);
              hasCached = true;
            }
          }
        }
      } catch (e) {
        console.warn('Cached message read error:', e);
      }

      if (!hasCached && isMounted) {
        setMessages([]);
      }

      try {
        const { data, error: dbErr } = await supabase
          .from('messages')
          .select('*')
          .eq('thread_id', activeThreadId)
          .order('created_at', { ascending: true });

        if (!dbErr && data && data.length > 0 && isMounted) {
          // Messages exist in database -> update state and refresh cache
          const fetchedMsgs = data.map(m => ({
            id: m.id,
            role: m.role,
            content: m.content
          }));
          setMessages(fetchedMsgs);
          localStorage.setItem(cacheKey, JSON.stringify(fetchedMsgs));
        } else if (!dbErr && (!data || data.length === 0) && isMounted) {
          // No messages in database for this thread -> purge stale local cache & clear canvas
          setMessages([]);
          try {
            localStorage.removeItem(cacheKey);
            localStorage.removeItem(`pramiti_msgs_${activeThreadId}`);
          } catch (_) {}
        }
      } catch (err) {
        console.warn('[useChatStream] Supabase message load notice:', err.message);
      }
    }

    loadThreadMessages();
    return () => {
      isMounted = false;
    };
  }, [activeThreadId, user?.id, isInspectionMode]);

  // Cache messages locally on every message change
  useEffect(() => {
    if (activeThreadId && activeThreadId === activeThreadIdRef.current && messages && messages.length > 0) {
      try {
        localStorage.setItem(`pramiti_msgs_${activeThreadId}`, JSON.stringify(messages));
      } catch (e) {
        console.warn('Message cache write error:', e);
      }
    }
  }, [activeThreadId, messages]);

  // Send message and stream response
  const sendMessage = async (promptText, rawAttachments = []) => {
    // Sanitize prompt text (trim trailing spaces, newlines, and null bytes)
    const sanitizedPromptText = (promptText || '').replace(/[\s\0]+$/, '');

    if ((!sanitizedPromptText || !sanitizedPromptText.trim()) && (!rawAttachments || rawAttachments.length === 0)) return;
    if (isStreaming) return;

    setError(null);

    const { promptText: formattedPrompt, imagePayloads } = formatPromptWithAttachments(sanitizedPromptText, rawAttachments);

    const userMessageId = `u-${Date.now()}`;
    const userMsg = {
      id: userMessageId,
      role: 'user',
      content: sanitizedPromptText || formattedPrompt,
      attachments: rawAttachments.length > 0 ? rawAttachments : imagePayloads
    };
    // Filter out previous error messages from active history
    const cleanHistory = messages.filter(m => m.content && !m.content.startsWith('⚠️') && !m.content.includes('provider endpoints failed'));
    const updatedMessages = [...cleanHistory, userMsg];

    setMessages(updatedMessages);
    setIsStreaming(true);

    // Trigger Auto-Title if this is the first user prompt in the thread
    if (onAutoTitle && (messages.length === 0 || messages.every(m => m.role !== 'user'))) {
      onAutoTitle(activeThreadId, promptText || rawAttachments[0]?.name || 'New Chat');
    }

    const assistantMsgId = `a-${Date.now()}`;

    // Check if this prompt is an AI Image Generation Request (/image command, prompt phrase, or follow-up)
    const lowerPrompt = sanitizedPromptText.toLowerCase().trim();
    const isImageReq = lowerPrompt.startsWith('/image') 
      || lowerPrompt.includes('generate an image') 
      || lowerPrompt.includes('create an image') 
      || lowerPrompt.includes('generate image') 
      || lowerPrompt.includes('create image') 
      || lowerPrompt.includes('draw an image')
      || lowerPrompt.includes('make an image')
      || lowerPrompt.includes('picture of')
      || lowerPrompt.includes('can you generate it')
      || lowerPrompt.includes('generate this image')
      || lowerPrompt.includes('can you generate this')
      || lowerPrompt.includes('create a cinematic shot');

    if (isImageReq) {
      let rawImgPrompt = sanitizedPromptText
        .replace(/^\/image/i, '')
        .replace(/generate an image of/gi, '')
        .replace(/create an image of/gi, '')
        .replace(/generate image of/gi, '')
        .replace(/create image of/gi, '')
        .replace(/draw an image of/gi, '')
        .replace(/make an image of/gi, '')
        .replace(/can you generate it/gi, '')
        .replace(/generate this image/gi, '')
        .replace(/can you generate this/gi, '')
        .replace(/^[\s"'\:]+|[\s"'\:]+$/g, '') // Clean wrapping quotes, colons, and spaces
        .trim();

      // If prompt is a follow-up like "can you generate it?", extract context from recent history
      if (!rawImgPrompt || rawImgPrompt.length < 3) {
        const lastUserWithContent = [...cleanHistory].reverse().find(m => m.role === 'user' && m.content && m.content.length > 10);
        if (lastUserWithContent) {
          rawImgPrompt = lastUserWithContent.content
            .replace(/^\/image/i, '')
            .replace(/^[\s"'\:]+|[\s"'\:]+$/g, '')
            .trim();
        }
      }

      const finalImgPrompt = rawImgPrompt || 'futuristic artwork';

      setMessages(prev => [
        ...prev,
        {
          id: assistantMsgId,
          role: 'assistant',
          content: `🎨 Generating high-resolution AI image for prompt: **"${finalImgPrompt}"**...`
        }
      ]);

      try {
        const imgResult = await generateAiImage(finalImgPrompt);
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: `Here is your generated AI image for: **"${finalImgPrompt}"**.\n\n*Note: Ephemeral memory item — automatically evicted from RAM after 7 minutes.*`,
                  generatedImage: imgResult
                }
              : m
          )
        );
      } catch (imgErr) {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMsgId
              ? { ...m, content: `⚠️ Failed to generate AI image: ${imgErr.message}` }
              : m
          )
        );
      } finally {
        setIsStreaming(false);
      }
      return;
    }

    setMessages(prev => [...prev, { id: assistantMsgId, role: 'assistant', content: '' }]);

    abortControllerRef.current = new AbortController();

    try {
      const storedLimit = localStorage.getItem('pramiti_token_limit');
      const tokenWindowLimit = (storedLimit === 'unlimited' || storedLimit === '0') ? 0 : (storedLimit ? parseInt(storedLimit, 10) : 6);
      const customPrompt = localStorage.getItem('pramiti_custom_system_prompt');

      let payloadPrompt = formattedPrompt;
      if (customPrompt && customPrompt.trim()) {
        payloadPrompt = `[System Instructions Directives: ${customPrompt.trim()}]\n\n${formattedPrompt}`;
      }

      // Fetch active session token for Bearer authentication
      let { data: { session } } = await supabase.auth.getSession();
      let token = session?.access_token;

      // Pre-flight session refresh fallback if memory session token is missing
      if (!token) {
        console.warn('[useChatStream] Session token missing in memory. Attempting explicit session refresh...');
        const { data: refreshData, error: refreshErr } = await supabase.auth.refreshSession();
        if (!refreshErr && refreshData?.session?.access_token) {
          token = refreshData.session.access_token;
        }
      }

      if (!token) {
        throw new Error('Authentication required: Please log in to start chatting.');
      }

      const activePersonaKey = activePersona || 'female_assistant';
      const activePersonaObj = personas[activePersonaKey] || personas['female_assistant'] || personas['general_assistant'];

      const payloadBody = {
        prompt: payloadPrompt,
        messages: updatedMessages.map(m => ({ role: m.role, content: m.content })),
        attachments: imagePayloads,
        persona: activePersonaKey,
        systemPrompt: activePersonaObj?.systemPrompt,
        temperature: activePersonaObj?.temperature,
        topP: activePersonaObj?.top_p,
        model: activeModel,
        tokenWindowLimit,
        threadId: activeThreadId
      };

      let response = await fetch(`${API_BASE_URL}/api/chat/completion`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify(payloadBody)
      });

      // Handle 401 Unauthorized by attempting background token rotation
      if (response.status === 401) {
        console.warn('[ChatStream] Session unauthorized (401). Attempting background token rotation...');
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshError || !refreshData?.session) {
          console.warn('[ChatStream] Refresh failed. Session expired or revoked. Performing clean logout...');
          try {
            await supabase.auth.signOut();
          } catch (_) {}
          window.location.href = '/login';
          return;
        }

        // Retry with rotated token
        token = refreshData.session.access_token;
        response = await fetch(`${API_BASE_URL}/api/chat/completion`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          signal: abortControllerRef.current.signal,
          body: JSON.stringify(payloadBody)
        });

        if (response.status === 401) {
          try {
            await supabase.auth.signOut();
          } catch (_) {}
          window.location.href = '/login';
          return;
        }
      }

      if (!response.ok) {
        throw new Error(`Server error: HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '').trim();
            if (dataStr === '[DONE]') break;

            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.updatedTitle && onAutoTitle) {
                onAutoTitle(activeThreadId, parsed.updatedTitle, true);
              }
              if (parsed.text) {
                accumulatedText += parsed.text;
                setMessages(prev =>
                  prev.map(m => (m.id === assistantMsgId ? { ...m, content: accumulatedText } : m))
                );
              } else if (parsed.error) {
                accumulatedText += `\n⚠️ ${parsed.error}`;
                setMessages(prev =>
                  prev.map(m => (m.id === assistantMsgId ? { ...m, content: accumulatedText } : m))
                );
              }
            } catch (e) {
              // Ignore partial JSON parse errors during SSE stream
            }
          }
        }
      }

      // Local storage cache update for current thread messages
      if (activeThreadId && accumulatedText) {
        try {
          const cacheKey = user?.id ? `pramiti_${user.id}_msgs_${activeThreadId}` : `pramiti_msgs_${activeThreadId}`;
          const currentMsgs = JSON.parse(localStorage.getItem(cacheKey) || '[]');
          const cleanUserMsg = { id: userMessageId, role: 'user', content: promptText || formattedPrompt };
          const cleanAsstMsg = { id: assistantMsgId, role: 'assistant', content: accumulatedText };
          localStorage.setItem(cacheKey, JSON.stringify([...currentMsgs.filter(m => m.id !== userMessageId && m.id !== assistantMsgId), cleanUserMsg, cleanAsstMsg]));
        } catch (_) {}
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Stream stopped by user.');
      } else {
        console.error('Streaming failure:', err);
        setError(err.message);
        const isAuthMsg = err.message?.includes('Authentication required');
        const displayContent = isAuthMsg
          ? `⚠️ ${err.message}`
          : `⚠️ Error: ${err.message}. Please check your connection.`;
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMsgId
              ? { ...m, content: displayContent }
              : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  // Regenerate/Retry response cleanly without creating duplicate messages in DB or UI
  const regenerateResponse = async () => {
    if (isStreaming) return;
    setError(null);

    const cleanHistory = messages.filter(m => m.content && !m.content.startsWith('⚠️') && !m.content.includes('provider endpoints failed'));

    // Find the last user message
    const lastUserMsgIndex = [...cleanHistory].map(m => m.role).lastIndexOf('user');
    if (lastUserMsgIndex === -1) return;

    const lastUserMsg = cleanHistory[lastUserMsgIndex];
    const userPromptText = lastUserMsg.content;

    // Truncate state history up to the last user message
    const truncatedHistory = cleanHistory.slice(0, lastUserMsgIndex + 1);

    // Delete last assistant message from Supabase DB to prevent duplicate database rows
    if (activeThreadId) {
      try {
        const formatUuid = (str) => {
          if (!str || typeof str !== 'string') return '123e4567-e89b-12d3-a456-426614174000';
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (uuidRegex.test(str)) return str;
          const hex = str.replace(/[^0-9a-f]/gi, '').padEnd(32, '0').slice(0, 32);
          return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
        };
        const validThreadId = formatUuid(activeThreadId);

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
      } catch (dbErr) {
        console.warn('[useChatStream] DB retry cleanup notice:', dbErr.message);
      }
    }

    const assistantMsgId = `a-${Date.now()}`;
    const updatedMessages = [...truncatedHistory, { id: assistantMsgId, role: 'assistant', content: '' }];
    setMessages(updatedMessages);
    setIsStreaming(true);

    abortControllerRef.current = new AbortController();

    try {
      const storedLimit = localStorage.getItem('pramiti_token_limit');
      const tokenWindowLimit = storedLimit ? parseInt(storedLimit, 10) : 6;
      const customPrompt = localStorage.getItem('pramiti_custom_system_prompt');

      let payloadPrompt = userPromptText;
      if (customPrompt && customPrompt.trim()) {
        payloadPrompt = `[System Instructions Directives: ${customPrompt.trim()}]\n\n${userPromptText}`;
      }

      let { data: { session } } = await supabase.auth.getSession();
      let token = session?.access_token;

      if (!token) {
        const { data: refreshData, error: refreshErr } = await supabase.auth.refreshSession();
        if (!refreshErr && refreshData?.session?.access_token) {
          token = refreshData.session.access_token;
        }
      }

      if (!token) {
        throw new Error('Authentication required: Please log in to start chatting.');
      }

      const activePersonaKey = activePersona || 'female_assistant';
      const activePersonaObj = personas[activePersonaKey] || personas['female_assistant'] || personas['general_assistant'];

      const payloadBody = {
        prompt: payloadPrompt,
        messages: truncatedHistory.map(m => ({ role: m.role, content: m.content })),
        attachments: lastUserMsg.attachments || [],
        persona: activePersonaKey,
        systemPrompt: activePersonaObj?.systemPrompt,
        temperature: activePersonaObj?.temperature,
        topP: activePersonaObj?.top_p,
        model: activeModel,
        tokenWindowLimit,
        threadId: activeThreadId,
        isRetry: true
      };

      let response = await fetch(`${API_BASE_URL}/api/chat/completion`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify(payloadBody)
      });

      if (response.status === 401) {
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        if (refreshError || !refreshData?.session) {
          try { await supabase.auth.signOut(); } catch (_) {}
          window.location.href = '/login';
          return;
        }
        token = refreshData.session.access_token;
        response = await fetch(`${API_BASE_URL}/api/chat/completion`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          signal: abortControllerRef.current.signal,
          body: JSON.stringify(payloadBody)
        });

        if (response.status === 401) {
          try { await supabase.auth.signOut(); } catch (_) {}
          window.location.href = '/login';
          return;
        }
      }

      if (!response.ok) {
        throw new Error(`Server error: HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '').trim();
            if (dataStr === '[DONE]') break;

            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.updatedTitle && onAutoTitle) {
                onAutoTitle(activeThreadId, parsed.updatedTitle, true);
              }
              if (parsed.text) {
                accumulatedText += parsed.text;
                setMessages(prev =>
                  prev.map(m => (m.id === assistantMsgId ? { ...m, content: accumulatedText } : m))
                );
              } else if (parsed.error) {
                accumulatedText += `\n⚠️ ${parsed.error}`;
                setMessages(prev =>
                  prev.map(m => (m.id === assistantMsgId ? { ...m, content: accumulatedText } : m))
                );
              }
            } catch (e) {}
          }
        }
      }

      if (activeThreadId && accumulatedText) {
        try {
          const cacheKey = user?.id ? `pramiti_${user.id}_msgs_${activeThreadId}` : `pramiti_msgs_${activeThreadId}`;
          const cleanUserMsg = { id: lastUserMsg.id, role: 'user', content: userPromptText };
          const cleanAsstMsg = { id: assistantMsgId, role: 'assistant', content: accumulatedText };
          localStorage.setItem(cacheKey, JSON.stringify([...truncatedHistory.filter(m => m.id !== lastUserMsg.id), cleanUserMsg, cleanAsstMsg]));
        } catch (_) {}
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Stream stopped by user.');
      } else {
        console.error('Regenerate failure:', err);
        setError(err.message);
        const isAuthMsg = err.message?.includes('Authentication required');
        const displayContent = isAuthMsg
          ? `⚠️ ${err.message}`
          : `⚠️ Error: ${err.message}. Please check your connection.`;
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMsgId
              ? { ...m, content: displayContent }
              : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  return {
    messages,
    setMessages,
    isStreaming,
    error,
    sendMessage,
    regenerateResponse,
    stopStreaming
  };
}
