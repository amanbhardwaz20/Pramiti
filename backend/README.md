# Pramiti Backend API

Production-ready Express.js Node.js backend for **Pramiti**, an intelligent, developer-focused AI assistant created by Aman Mishra.

The backend features a **Multi-Model Priority Failover Router** streaming completions via Server-Sent Events (SSE), token sliding window truncation, express rate limiting, and thread auto-titling.

---

## 🚀 Key Features

- **Multi-Model Priority Failover Chain**:
  1. **Primary**: Groq API (`llama-3.3-70b-versatile`)
  2. **Fallback 1**: Google Gemini 2.0 Flash (`gemini-2.0-flash` via `@google/genai`)
  3. **Fallback 2**: OpenRouter Free Models (`meta-llama/llama-3.3-70b-instruct:free` via OpenAI SDK)
- **Token Truncation / Sliding Window**: Preserves System Instruction + Last 6 Messages of conversation history to stay within free token limits.
- **Server-Sent Events (SSE)**: Streams text tokens in real time to the frontend (`text/event-stream`).
- **Rate Limiting**: Protects endpoints with `express-rate-limit` (15 requests per minute per IP).
- **Auto-Titling**: Generates 1-to-4 word thread titles using fast model calls.

---

## 🛠️ Setup Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- `npm` or `yarn`

### 2. Install Dependencies
```bash
cd backend
npm install
```

### 3. Configure Environment Variables
Copy the `.env.example` template to `.env`:
```bash
cp .env.example .env
```
Open `.env` and fill in your API provider keys:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# AI Provider API Keys
GROQ_API_KEY=your_actual_groq_api_key
GEMINI_API_KEY=your_actual_gemini_api_key
OPENROUTER_API_KEY=your_actual_openrouter_api_key

# Supabase (Optional / Future Integration)
SUPABASE_URL=https://your-supabase-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_actual_supabase_key
```

---

## 🏃 Running the Server

### Development Mode (with hot-reloading)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will launch at `http://localhost:5000`.

---

## 📡 API Endpoints

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Description**: Returns service health status and timestamp.
- **Response**:
  ```json
  {
    "status": "ok",
    "service": "Pramiti Backend API",
    "timestamp": "2026-08-09T19:28:00.000Z"
  }
  ```

---

### 2. Chat Completion (SSE Streaming)
- **Endpoint**: `POST /api/chat/completion`
- **Headers**: `Content-Type: application/json`
- **Rate Limit**: 15 requests / minute
- **Body**:
  ```json
  {
    "prompt": "Explain closure in JavaScript",
    "messages": [
      { "role": "user", "content": "Hello Pramiti!" },
      { "role": "assistant", "content": "Hi there! How can I assist you today?" }
    ],
    "threadId": "thread_123"
  }
  ```
- **Response**: `text/event-stream` yielding SSE chunks:
  ```http
  data: {"text":"A closure in JavaScript is..."}

  data: [DONE]
  ```

---

### 3. Auto-Title Generation
- **Endpoint**: `POST /api/chat/auto-title`
- **Headers**: `Content-Type: application/json`
- **Rate Limit**: 15 requests / minute
- **Body**:
  ```json
  {
    "initialPrompt": "How to configure Express.js with TypeScript and Vite?"
  }
  ```
- **Response**: `application/json`
  ```json
  {
    "success": true,
    "title": "Express TypeScript Vite Setup"
  }
  ```

---

## 🔒 Security & Best Practices

- `.env` is listed in `.gitignore` to prevent committing secret API keys.
- Rate limiting prevents API abuse and quota exhaustion.
- Dynamic origin CORS checks protect cross-origin requests.

---

## 🧑‍💻 Author

Created with ❤️ by **Aman Mishra**.
