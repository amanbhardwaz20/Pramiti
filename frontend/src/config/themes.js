export const THEMES = {
  carbon: {
    id: 'carbon',
    name: 'Carbon',
    description: 'Deep matte neutral dark',
    swatch: ['#0B0B0C', '#18181B', '#E4E4E7'],
  },
  paper: {
    id: 'paper',
    name: 'Paper',
    description: 'Warm daylight off-white',
    swatch: ['#F7F6F3', '#EFECE6', '#18181B'],
  },
};

export const DEFAULT_THEME = 'carbon';

export const PERSONA_META = {
  female_assistant: {
    id: 'female_assistant',
    name: 'Pramiti',
    shortName: 'Pramiti',
    role: 'Hinglish companion',
    accent: '#D9777F',
    greeting: 'Batao, kya chal raha hai?',
    sub: 'Casual Hinglish conversation — short, warm, and unscripted.',
    placeholder: 'Message Pramiti...',
    sampleUser: 'Aaj ka din kaafi slow tha yaar',
    sampleReply: 'Arey, kabhi kabhi slow din hi zaroori hote hain. Chai liya ya bas bed pe stare kar rahe ho?',
  },
  nobody: {
    id: 'nobody',
    name: 'Nobody',
    shortName: 'Nobody',
    role: 'Dry & sarcastic',
    accent: '#C9A227',
    greeting: 'Haa, bol.',
    sub: 'Smart enough to help. Too bored to care.',
    placeholder: 'Say something worth reading...',
    sampleUser: 'Main aaj bht productive tha',
    sampleReply: 'Achah\n2 tab close karna productivity nhi hota\nChal jhutha',
  },
  coding_specialist: {
    id: 'coding_specialist',
    name: 'Coder',
    shortName: 'Coder',
    role: 'Systems & architecture',
    accent: '#5B9BD5',
    greeting: 'What are we building?',
    sub: 'Architecture reviews, debugging, and clean production code.',
    placeholder: 'Describe the problem or paste code...',
    sampleUser: 'Rate limiter in Express without Redis?',
    sampleReply: 'Use `express-rate-limit` with an in-memory store for single-instance deploys. Switch to Redis once you scale horizontally.',
  },
  general_assistant: {
    id: 'general_assistant',
    name: 'General',
    shortName: 'General',
    role: 'Everyday answers',
    accent: '#7A9E7E',
    greeting: 'Ask a direct question.',
    sub: 'Structured, multilingual answers without unnecessary padding.',
    placeholder: 'Ask anything...',
    sampleUser: 'Postgres vs SQLite for a small SaaS?',
    sampleReply: 'Start with SQLite if writes are light and single-node. Move to Postgres as soon as you need concurrent writes, RLS, or managed pooling.',
  },
  executive_brief: {
    id: 'executive_brief',
    name: 'Brief',
    shortName: 'Brief',
    role: 'Key facts only',
    accent: '#9A8C98',
    greeting: 'Paste context to condense.',
    sub: 'Facts, numbers, and decisions formatted for scanning.',
    placeholder: 'Drop notes, emails, or context...',
    sampleUser: 'Summarize why our API p95 spiked',
    sampleReply: '- **Cause:** Unbounded prompt history payloads\n- **Impact:** +420ms TTFB on fallback route\n- **Action:** Cap sliding window at 6 turns',
  },
};

export const MODEL_OPTIONS = [
  { id: 'google/gemini-3.8-flash', label: 'Gemini 3.8 Flash', short: '3.8 Flash', note: 'Primary · Vision & text' },
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen', short: '4 Hydrogen', note: 'Balanced · Fast agentic' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon', short: '4 Neon', note: 'Deep reasoning' },
  { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B', short: 'Llama 3.3', note: 'Groq · Fast text' },
  { id: 'openrouter/free', label: 'OpenRouter Free', short: 'Auto Free', note: 'Fallback router' },
];
