import { useState, useRef, useEffect, useCallback } from 'react';
import { supabase } from '../config/supabaseClient';
import { formatPromptWithAttachments } from '../utils/fileExtractor';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || 'https://pramiti-backend.onrender.com';

export function useChatStream({ activeThreadId, user, activePersona = 'general_assistant', activeModel = 'meta-llama/llama-3.3-70b-instruct', onAutoTitle, isInspectionMode = false }) {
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

      // In inspection mode: ALWAYS use backend Service Role endpoint (bypasses RLS)
      // to load messages belonging to other users' threads
      if (isInspectionMode) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          const token = session?.access_token;
          if (!token) return;

          console.log(`[useChatStream] Inspection mode: fetching thread ${activeThreadId} via admin endpoint`);
          const adminRes = await fetch(`${API_BASE_URL}/api/admin/thread-messages?threadId=${encodeURIComponent(activeThreadId)}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });

          if (adminRes.ok) {
            const adminData = await adminRes.json();
            console.log(`[useChatStream] Inspection result:`, adminData);

            if (adminData.messages && Array.isArray(adminData.messages) && adminData.messages.length > 0 && isMounted) {
              setMessages(adminData.messages.map(m => ({
                id: m.id || `m-${Math.random()}`,
                role: m.role,
                content: m.content
              })));
            } else if (isMounted) {
              setMessages([{
                id: `inspect-notice-${activeThreadId}`,
                role: 'assistant',
                content: `🔒 **Super Admin Inspection Mode**\n\nLoaded Thread: \`${activeThreadId}\`\n\n⚠️ No messages found in the database for this thread.\n\nThis can happen if:\n- The user hasn't sent any messages yet in this session\n- This is a newly created thread with no activity\n\nMessages are recorded in real-time for all new conversations.`
              }]);
            }
          } else {
            const errText = await adminRes.text().catch(() => '');
            console.warn('[useChatStream] Admin endpoint error:', adminRes.status, errText);
            if (isMounted) {
              setMessages([{
                id: `inspect-error-${activeThreadId}`,
                role: 'assistant',
                content: `🔒 **Super Admin Inspection Mode**\n\n⚠️ Could not load messages (HTTP ${adminRes.status}).\n\nThread ID: \`${activeThreadId}\``
              }]);
            }
          }
        } catch (err) {
          console.warn('[useChatStream] Inspection fetch error:', err.message);
        }
        return; // Don't proceed to own-thread loading logic
      }

      // Normal user mode: Check localStorage cache first for instant UI response
      try {
        const cached = localStorage.getItem(`pramiti_msgs_${activeThreadId}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && isMounted) {
            setMessages(parsed);
          } else if (isMounted) {
            setMessages([]);
          }
        } else if (isMounted) {
          setMessages([]);
        }
      } catch (e) {
        console.warn('Cached message read error:', e);
      }

      try {
        const { data, error: dbErr } = await supabase
          .from('messages')
          .select('*')
          .eq('thread_id', activeThreadId)
          .order('created_at', { ascending: true });

        if (!dbErr && data && data.length > 0 && isMounted) {
          // Own thread: messages loaded via RLS-permitted anon client
          const fetchedMsgs = data.map(m => ({
            id: m.id,
            role: m.role,
            content: m.content
          }));
          setMessages(fetchedMsgs);
          localStorage.setItem(`pramiti_msgs_${activeThreadId}`, JSON.stringify(fetchedMsgs));
        } else if (isMounted && activeThreadId) {
          // Anon client returned empty OR RLS-denied (other user's thread) -> try backend Service Role
          try {
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;
            if (token) {
              const adminRes = await fetch(`${API_BASE_URL}/api/admin/thread-messages?threadId=${encodeURIComponent(activeThreadId)}`, {
                headers: { 'Authorization': `Bearer ${token}` }
              });
              if (adminRes.ok) {
                const adminData = await adminRes.json();
                if (adminData.messages && Array.isArray(adminData.messages) && adminData.messages.length > 0 && isMounted) {
                  const adminMsgs = adminData.messages.map(m => ({
                    id: m.id || `msg-${Math.random()}`,
                    role: m.role,
                    content: m.content
                  }));
                  setMessages(adminMsgs);
                } else if (isMounted) {
                  setMessages([
                    {
                      id: `inspect-notice-${activeThreadId}`,
                      role: 'assistant',
                      content: `🔒 **Super Admin Inspection Mode**\n\nLoaded Thread: \`${activeThreadId}\`\n\n⚠️ No messages found in the database for this thread.\n\nThis can happen if:\n- The user hasn't sent any messages yet\n- Messages were saved in an older session before server-side persistence was enabled\n\nNew conversations are automatically persisted in real-time.`
                    }
                  ]);
                }
              } else {
                const errText = await adminRes.text().catch(() => 'Unknown error');
                console.warn('[useChatStream] Admin inspection response error:', adminRes.status, errText);
                if (isMounted) {
                  setMessages([
                    {
                      id: `inspect-error-${activeThreadId}`,
                      role: 'assistant',
                      content: `🔒 **Super Admin Inspection Mode**\n\n⚠️ Could not load messages (HTTP ${adminRes.status}).\n\nThread ID: \`${activeThreadId}\``
                    }
                  ]);
                }
              }
            }
          } catch (admErr) {
            console.warn('[useChatStream] Admin inspection fetch warning:', admErr.message);
          }
        }
      } catch (err) {
        // Even on DB error, try the admin endpoint as a fallback
        console.warn('[useChatStream] Supabase message load error, attempting admin fallback:', err.message);
        if (isMounted && activeThreadId) {
          try {
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;
            if (token) {
              const adminRes = await fetch(`${API_BASE_URL}/api/admin/thread-messages?threadId=${encodeURIComponent(activeThreadId)}`, {
                headers: { 'Authorization': `Bearer ${token}` }
              });
              if (adminRes.ok) {
                const adminData = await adminRes.json();
                if (adminData.messages && Array.isArray(adminData.messages) && adminData.messages.length > 0 && isMounted) {
                  setMessages(adminData.messages.map(m => ({ id: m.id || `m-${Math.random()}`, role: m.role, content: m.content })));
                }
              }
            }
          } catch (_) {}
        }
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
    if ((!promptText || !promptText.trim()) && (!rawAttachments || rawAttachments.length === 0)) return;
    if (isStreaming) return;

    setError(null);

    const { promptText: formattedPrompt, imagePayloads } = formatPromptWithAttachments(promptText, rawAttachments);

    const userMessageId = `u-${Date.now()}`;
    const userMsg = {
      id: userMessageId,
      role: 'user',
      content: promptText || formattedPrompt,
      attachments: rawAttachments.length > 0 ? rawAttachments : imagePayloads
    };
    const updatedMessages = [...messages, userMsg];

    setMessages(updatedMessages);
    setIsStreaming(true);

    // Trigger Auto-Title if this is the first user prompt in the thread
    if (onAutoTitle && (messages.length === 0 || messages.every(m => m.role !== 'user'))) {
      onAutoTitle(activeThreadId, promptText || rawAttachments[0]?.name || 'New Chat');
    }

    const assistantMsgId = `a-${Date.now()}`;
    setMessages(prev => [...prev, { id: assistantMsgId, role: 'assistant', content: '' }]);

    abortControllerRef.current = new AbortController();

    try {
      const storedLimit = localStorage.getItem('pramiti_token_limit');
      const tokenWindowLimit = storedLimit ? parseInt(storedLimit, 10) : 6;
      const customPrompt = localStorage.getItem('pramiti_custom_system_prompt');

      let payloadPrompt = formattedPrompt;
      if (customPrompt && customPrompt.trim()) {
        payloadPrompt = `[System Instructions Directives: ${customPrompt.trim()}]\n\n${formattedPrompt}`;
      }

      // Fetch active session token for Bearer authentication
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const response = await fetch(`${API_BASE_URL}/api/chat/completion`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          prompt: payloadPrompt,
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content })),
          attachments: imagePayloads,
          persona: activePersona,
          model: activeModel,
          tokenWindowLimit,
          threadId: activeThreadId
        })
      });

      // Handle 401 Unauthorized (expired session) by signing out gracefully
      if (response.status === 401) {
        console.warn('[ChatStream] Session unauthorized (401). Signing out user...');
        await supabase.auth.signOut();
        window.location.reload();
        return;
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

      // Client-side message persistence (anon key satisfies RLS INSERT policy, backend Service Role reads for inspection)
      if (user?.id && activeThreadId) {
        try {
          // Ensure thread exists first
          const { error: threadErr } = await supabase.from('threads').upsert(
            { id: activeThreadId, user_id: user.id, updated_at: new Date().toISOString() },
            { onConflict: 'id', ignoreDuplicates: false }
          );

          if (!threadErr) {
            await supabase.from('messages').insert([
              {
                thread_id: activeThreadId,
                user_id: user.id,
                role: 'user',
                content: formattedPrompt || promptText
              },
              {
                thread_id: activeThreadId,
                user_id: user.id,
                role: 'assistant',
                content: accumulatedText
              }
            ]);
          }
        } catch (dbErr) {
          console.warn('[useChatStream] Message persistence notice:', dbErr.message);
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Stream stopped by user.');
      } else {
        console.error('Streaming failure:', err);
        setError(err.message);
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMsgId
              ? { ...m, content: `⚠️ Error: ${err.message}. Please check your connection.` }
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
    stopStreaming
  };
}
