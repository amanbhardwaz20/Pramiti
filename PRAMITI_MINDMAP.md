# Pramiti AI - Master System Mind Map & Technical Architecture

This document serves as the authoritative, single-source-of-truth reference for the **Pramiti AI** workspace. Any agent or developer working on Pramiti must read this document first before inspecting individual source files or attempting root cause diagnosis.

---

## 1. Visual Mind Map

```mermaid
mindmap
  root((Pramiti AI Engine))
    Architecture
      Frontend [Vite + React]
        UI Components
          AdminConsole
          Header & Sidebar
          PreferencesModal
        Hooks & State
          useChatStream SSE Hook
          localStorage Cache
        Utils & Formatters
          fileExtractor
      Backend [Express.js Node Engine]
        Routes
          /api/chat/completion SSE
          /api/chat/auto-title
          /api/admin
        Middleware
          auth.js Supabase JWT
          adminOnly.js Role Check
          rateLimiter.js
        Services & Logic
          aiRouter.js Multi-Provider Engine
          tokenCompressor.js Window Manager
          titleService.js Context Summarizer
      Database & Auth [Supabase]
        Tables
          threads (id, user_id, title)
          messages (thread_id, role, content)
        Auth
          JWT Session Rotation
          Service Role Bypass for Controller
    AI Routing Hierarchy
      Primary Provider
        Google Gemini (gemini-3.6-flash)
      Fallback Provider 1
        Groq (llama-3.3-70b-versatile / llama-3.1-8b-instant)
      Fallback Provider 2
        OpenRouter (openrouter/free)
    Data Normalization & Rules
      Message History
        Filter out system errors (⚠️)
        Normalize model -> assistant
        Enforce strict user/assistant alternation
      System Guardrails
        Base Confidentiality Directives
        Pramiti Engine Identity Masking
    Personas
      Female Assistant
        WhatsApp DM Hinglish, Flirty & Playful
      General Assistant
        Objective Multilingual
      Coding Specialist
        Principal Engineer Architecture
      Executive Brief
        Fact-dense Bullet Points
      Nobody
        Dry, Sarcastic, Casual Indian Teen Replica
```

---

## 2. Component Directory & File Index

| Path | Primary Responsibility | Key Export / Logic |
| :--- | :--- | :--- |
| `backend/services/aiRouter.js` | Multi-provider streaming AI router | `streamChatCompletion()`, `streamGemini()`, `streamGroq()`, `streamOpenRouter()`, `prepareMessages()` |
| `backend/controllers/chatController.js` | SSE completion handler & DB persistence | `handleChatCompletion()`, `handleAutoTitle()` |
| `backend/config/personas.js` | Backend persona prompts & model configs | `personas` object (`female_assistant`, `general_assistant`, etc.) |
| `backend/services/titleService.js` | Dynamic chat thread title generator | `generateChatTitle()` |
| `backend/services/tokenCompressor.js` | Context compression & attachment trimmer | `compressAttachmentsAndContext()` |
| `backend/middleware/auth.js` | Supabase bearer token verification | `requireAuth` middleware |
| `frontend/src/hooks/useChatStream.js` | React SSE streaming hook & state manager | `useChatStream()` hook |
| `frontend/src/config/personas.js` | Frontend persona definitions & defaults | Client persona configuration |
| `frontend/src/components/admin/AdminConsole.jsx` | System inspection & admin metrics | Admin management UI |

---

## 3. Core AI Engine & Multi-Provider Failover

### Routing Hierarchy
```
User Request
    │
    ▼
[aiRouter.js] prepareMessages() (Filter errors ⚠️, normalize roles, enforce alternation)
    │
    ├─► Primary (Vision/Text): Google Gemini (gemini-3.6-flash) [Timeout: 15,000ms]
    │      │ (If 404 / rate-limit / timeout)
    │      ▼
    ├─► Fallback 1: Groq API (llama-3.3-70b-versatile / llama-3.1-8b-instant) [Timeout: 10,000ms]
    │      │ (If failover / timeout)
    │      ▼
    └─► Fallback 2: OpenRouter API (openrouter/free) [Timeout: 12,000ms]
```

### Critical API Rules & Sanitization (`prepareMessages`)
1. **Error Filtering**: All error messages containing `⚠️` or `provider endpoints failed` are automatically stripped from history before building payload arrays.
2. **Role Normalization**: Roles are mapped to standard `user` and `assistant`.
3. **Strict Role Alternation**: Google GenAI strictly rejects consecutive messages with the same role. `prepareMessages()` automatically merges adjacent same-role messages so the structure is always `user` $\rightarrow$ `assistant` $\rightarrow$ `user` $\rightarrow$ `assistant`.
4. **Sliding Token Window**: Truncates conversation context to `tokenWindowLimit` (default: 6 messages).

---

## 4. Database & Message Persistence Model

- **Database**: Supabase PostgreSQL (`threads` & `messages` tables).
- **Persistence Owner**: **Backend (`chatController.js`) ONLY**.
  - `chatController.js` saves the user message to Supabase *before* streaming.
  - `chatController.js` saves the assistant response to Supabase *after* streaming completes.
- **Frontend Storage**: `useChatStream.js` manages local state and caches messages in `localStorage` (`pramiti_msgs_<thread_id>`) for immediate UI response. Client-side DB insertions are omitted to prevent duplicate database rows.

---

## 5. Personas System

1. **`female_assistant` (Pramiti AI)**:
   - Default model: `gemini-3.6-flash` (`google/gemini-3.6-flash`).
   - Tone: Warm, charming, witty, playfully flirty young woman texting in casual Hinglish (WhatsApp/Insta DM style).
   - Rules: ALWAYS female grammar for self (`karungi`, `sunungi`), short punchy replies (1-3 sentences max), zero AI disclaimers.
2. **`general_assistant`**:
   - Default model: `groq/llama-3.3-70b`. Objective, clear everyday assistant.
3. **`coding_specialist`**:
   - Default model: `groq/llama-3.3-70b`. Software architect & principal engineer.
4. **`executive_brief`**:
   - Default model: `gemini-3.6-flash`. Concise, bulleted executive summaries.
5. **`nobody`**:
   - Default model: `gemini-2.0-flash`.
   - Tone: Dry, sarcastic, casual, unimpressed, highly authentic Indian teenager/young adult. Recognizes Aman Mishra as developer/creator with casual sarcasm. Multi-text fragmented line cadence, dry sarcasm, zero AI fillers.

---

## 6. Maintenance & Troubleshooting Playbook

> [!CAUTION]
> **CRITICAL DIRECTIVES FOR AGENTS & DEVELOPERS:**

1. **Deprecated Model Prohibition**:
   - NEVER use `gemini-2.0-flash`, `gemini-2.0-flash-001`, `gemini-1.5-pro`, or `mixtral-8x7b-32768`. Google and Groq have retired these model identifiers.
   - ALWAYS use `gemini-3.6-flash` / `gemini-3.1-pro` for Gemini, and `llama-3.3-70b-versatile` / `llama-3.1-8b-instant` for Groq across all UI model dropdown selectors and backend routers.

2. **Role Alternation Enforcement**:
   - Never pass consecutive `user` or consecutive `assistant` messages to `ai.models.generateContentStream()`. Always run messages through `prepareMessages()`.

3. **Dual Persistence Ban**:
   - Do NOT add database `INSERT` statements into `useChatStream.js` for user/assistant messages. `chatController.js` already persists both.

4. **Session Token Storage Protection & Instant Deleted User Eviction**:
   - NEVER call `localStorage.clear()` indiscriminately for valid active users during session checks. Doing so wipes Supabase's `pramiti-auth-token`.
   - **Instant Deleted User Eviction**: `AuthContext.jsx` runs a **15-second background server check** + **window focus listener** (`supabase.auth.getUser()`). If an admin deletes a user, the open chat screen is instantly wiped to blank, `localStorage.clear()` purges all cached messages, and the user is redirected to `/login` immediately—even if they leave the tab open without clicking anything!

5. **Single-Turn Message Regeneration & Database Row Replacement**:
   - When a user clicks **Retry**, `useChatStream.js` passes `isRetry: true` to `/api/chat/completion`.
   - `chatController.js` bans inserting duplicate user prompt rows and automatically deletes the previous `assistant` message row from Supabase DB `messages` table before streaming the new response.
   - Both Supabase DB and frontend UI maintain **exactly 1 user prompt + 1 assistant reply** per turn without duplicate rows or duplicate bubbles.

6. **Client-Side Prompt Sanitization & Dynamic Auto-Expanding Input Dock**:
   - All user prompts are automatically sanitized before sending (`replace(/[\s\0]+$/, '')`) to strip trailing spaces, newlines, and null characters (`\0`).
   - If the input consists exclusively of whitespace or null characters, the **Send button is visually greyed out (`opacity-40 pointer-events-none`)** and keyboard `Enter` submission is completely blocked until an actual character or attachment is added.
   - **Dynamic Multi-Line Expansion**: Single-line prompts render in a sleek `rounded-full` pill. Typing multi-line prompts or pressing `Shift + Enter` triggers auto-height expansion up to 160px and morphs the container into a `rounded-2xl` card with `items-end` alignment, ensuring line 1 is 100% visible at the top with zero text clipping ([InputDock.jsx](file:///d:/Pramiti/frontend/src/components/InputDock.jsx)).

7. **Clean UI Interface & 7-Minute Auto-Purge Storage Purger**:
   - Message bubbles render clean `Copy` and `Retry` actions in the footer. Download buttons and extra file dropdown menus are removed from message blocks for a distraction-free conversation flow.
   - **7-Minute Auto-Purge Storage Rule**: Every generated Blob file URL and image memory item is registered with an automated 7-minute timer (`420,000 ms`). After 7 minutes, `URL.revokeObjectURL()` automatically evicts the item from memory to guarantee zero storage bloat and enforce storage constraints.

8. **Two-Tier Admin Permission Enforcement & Permanent Auth/Profile Sync**:
   - **Master Super Admin** (`amankumarmishra341@gmail.com` / `isSuperAdmin`): Displays `Pramiti Super Admin Console` banner with `Crown` icon and `● Master Controls Active`. Holds exclusive master control to promote/demote user roles, delete user accounts, and execute manual 7-day data retention purges. Code path is 100% isolated and unchanged.
   - **Promoted Admin (Moderator)** (`role === 'admin'`): Displays `Pramiti Admin Console` banner with `Shield` icon and `● Read-Only Moderator Active`. Includes `fetchAdminEndpoint` multi-route fetch helper (relative, env, localhost) and automatic session refresh retry (`refreshSession()`) in `AdminConsole.jsx` and `adminOnly.js` backend fallback to ensure Admin Moderator receives the exact same live genuine metrics (13 users, 171 prompts, active sessions) as Super Admin in Read-Only Moderator mode, while mutating endpoints (`updateRole`, `deleteUser`, `triggerPurge`) remain strictly blocked.
   - **Telemetry Metrics & 3-Tier Ordering**: Total Users metrics dynamically compute exact profile & auth user totals across both consoles. Total Prompts accurately count all user messages across all models. User Directory orders Super Admin locked #1 on top $\rightarrow$ Promoted Admins ordered by most recent promoted/updated date $\rightarrow$ Normal Users ordered by most recent joined date.

9. **Instant Thread Auto-Titling & Active Sidebar Preservation**:
   - Sending the first user message immediately triggers `onAutoTitle()` to seed a quick title and upsert `{ id, user_id, title }` into Supabase `threads` table.
   - `fetchThreads()` merges active local threads with database records so the active chat thread is never wiped out to `"No previous chats"` while typing.

10. **Updating This Mind Map**:
   - Whenever any route, persona, AI provider, auth handler, or database schema is modified, **THIS FILE (`PRAMITI_MINDMAP.md`) MUST BE UPDATED IMMEDIATELY**.
