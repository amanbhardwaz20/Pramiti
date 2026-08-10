import React, { createContext, useContext, useState } from 'react';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [activePersona, setActivePersona] = useState('general_assistant');
  const [activeModel, setActiveModel] = useState('meta-llama/llama-3.3-70b-instruct');
  const [personaOpen, setPersonaOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);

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
