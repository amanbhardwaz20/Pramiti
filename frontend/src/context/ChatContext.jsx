import React, { createContext, useContext, useState, useEffect } from 'react';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [activePersona, setActivePersonaState] = useState(() => {
    return localStorage.getItem('pramiti_active_persona') || 'general_assistant';
  });

  const [activeModel, setActiveModelState] = useState(() => {
    return localStorage.getItem('pramiti_active_model') || 'meta-llama/llama-3.3-70b-instruct';
  });

  const [personaOpen, setPersonaOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);

  const setActivePersona = (personaId) => {
    setActivePersonaState(personaId);
    try {
      localStorage.setItem('pramiti_active_persona', personaId);
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  };

  const setActiveModel = (modelId) => {
    setActiveModelState(modelId);
    try {
      localStorage.setItem('pramiti_active_model', modelId);
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  };

  return (
    <ChatContext.Provider
      value={{
        activePersona,
        setActivePersona,
        activeModel,
        setActiveModel,
        personaOpen,
        setPersonaOpen,
        modelOpen,
        setModelOpen,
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
