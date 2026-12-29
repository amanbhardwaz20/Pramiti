import React, { createContext, useContext, useState, useEffect } from 'react';
import { personas } from '../config/personas';

const ChatContext = createContext(null);

const normalizeModelId = (id) => {
  if (!id || typeof id !== 'string') return 'google/gemini-4-hydrogen';
  if (id.includes('gemini-3.6') || id.includes('gemini-3.8') || id.includes('gemini-2.0')) return 'google/gemini-4-hydrogen';
  if (id.includes('gemini-3.1-pro')) return 'google/gemini-4-carbon';
  if (id.includes('llama-3.3') || id.includes('llama-3.1') || id.includes('mixtral')) return 'openai/gpt-oss-120b';
  if (id === 'openrouter/auto') return 'openrouter/free';
  return id;
};

export function ChatProvider({ children }) {
  const [hasManualModelOverride, setHasManualModelOverride] = useState(false);

  const [activePersona, setActivePersonaState] = useState(() => {
    const cached = localStorage.getItem('pramiti_active_persona');
    return cached || 'female_assistant';
  });

  const [activeModel, setActiveModelState] = useState(() => {
    const cachedModel = localStorage.getItem('pramiti_active_model');
    if (cachedModel) return normalizeModelId(cachedModel);
    const initialPersona = localStorage.getItem('pramiti_active_persona') || 'female_assistant';
    const personaConfig = personas[initialPersona] || personas['female_assistant'] || personas['general_assistant'];
    return personaConfig?.defaultModelFrontend || personaConfig?.defaultModel || 'google/gemini-4-hydrogen';
  });

  const [personaOpen, setPersonaOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [threads, setThreads] = useState([]);

  const setActivePersona = (personaId) => {
    setActivePersonaState(personaId);
    try {
      localStorage.setItem('pramiti_active_persona', personaId);
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }

    // Unless user manually toggled an explicit model override in the current session,
    // automatically update selectedModel state to match persona's bound default model
    if (!hasManualModelOverride) {
      const personaConfig = personas[personaId] || personas['general_assistant'] || personas['general'];
      const boundModel = personaConfig?.defaultModelFrontend || personaConfig?.defaultModel;
      if (boundModel) {
        setActiveModelState(boundModel);
        try {
          localStorage.setItem('pramiti_active_model', boundModel);
        } catch (e) {
          console.warn('LocalStorage model save error:', e);
        }
      }
    }
  };

  const setActiveModel = (modelId, isManual = true) => {
    if (isManual) {
      setHasManualModelOverride(true);
    }
    setActiveModelState(modelId);
    try {
      localStorage.setItem('pramiti_active_model', modelId);
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  };

  const updateThreadTitle = (threadId, newTitle) => {
    setThreads(prev =>
      prev.map(t => (t.id === threadId ? { ...t, title: newTitle } : t))
    );
  };

  return (
    <ChatContext.Provider
      value={{
        activePersona,
        setActivePersona,
        activeModel,
        setActiveModel,
        hasManualModelOverride,
        setHasManualModelOverride,
        personaOpen,
        setPersonaOpen,
        modelOpen,
        setModelOpen,
        threads,
        setThreads,
        updateThreadTitle,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const context = useContext(ChatContext);
  return context || {};
}

export default ChatContext;
