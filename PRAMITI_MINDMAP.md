# Pramiti AI - Master System Mind Map & Technical Architecture

This document serves as the authoritative, single-source-of-truth reference for the **Pramiti AI** workspace. Any agent or developer working on Pramiti must read this document first before inspecting individual source files or attempting root cause diagnosis.

---

## 1. Visual Mind Map

```mermaid
mindmap
  root((Pramiti AI Engine))
    Architecture
      Frontend [Vite + React 18 + TailwindCSS + Motion]
        UI Components [Dark-Only Studio + 3-Layer Motion]
          ui/motion.jsx SpotlightFrame, CornerCrosshairs, ClipReveal, MagneticButton, AnimatedTabs, GlidingList, Popover, Sheet, Dialog
          CommandPalette Raycast-Style ⌘K Launcher
          LandingPage Product-as-Hero Live Console + Interactive Failover & Sandbox
          WorkspaceShell 100dvh Chat & Admin Shell
          Header Persona/Model Pickers & ⌘K Trigger
          HistorySheet Slide-Over 7-Day Thread Drawer
          MessageFeed Borderless Markdown & Code Blocks
          Composer Spotlight Input Dock & Attachment Chips
          PreferencesDialog Dark-Only Context & Cache Settings
          AdminConsole Hairline Telemetry Strip & User Table
        Hooks & Context
          useChatStream SSE Hook
          AuthContext Supabase Auth
          ChatContext Personas & Models
        Utils & Formatters
          fileExtractor Text/Code Extractor
          imageCompressor Canvas Downscaler
      Backend [Express.js Node Engine]
        Routes
          /api/chat/completion SSE Stream
          /api/chat/auto-title Dynamic Titling
          /api/admin Telemetry & User Management
        Middleware
          auth.js Supabase JWT Verification
          adminOnly.js Super Admin Role Check
          rateLimiter.js 15 req/min
        Services & Logic
          aiRouter.js Multi-Provider Streaming Engine
          tokenCompressor.js Sliding Window Manager
          titleService.js Dynamic Context Summarizer
          purgeJob.js Automated 7-Day Cron Purge
      Database & Auth [Supabase PostgreSQL]
        Tables
          threads (id, user_id, title, updated_at)
          messages (id, thread_id, role, content, created_at)
          profiles (id, email, full_name, role)
          admin_users (id, email, role)
        Auth
          JWT Session Rotation (1h Access / 30d Refresh)
          15s Background Active Account Verification
          Service Role Bypass for Backend Persistence
    AI Routing Hierarchy
      Primary Provider
        Google Gemini (gemini-3.8-flash) [Timeout: 6,000ms]
      Fallback Provider 1
        Groq API (llama-3.3-70b-versatile) [Timeout: 5,000ms]
      Fallback Provider 2
        OpenRouter API (openrouter/free) [Timeout: 8,000ms]
    Data Normalization & Rules
      Message History
        Filter out system errors (⚠️)
        Normalize model -> assistant
        Enforce strict user/assistant alternation
      System Guardrails
        Confidentiality Directives
        Pramiti Intelligence Engine Identity Masking
    Personas
      Female Assistant
        WhatsApp DM Hinglish, Flirty & Playful
      General Assistant
        Objective Multilingual Facts
      Coding Specialist
        Principal Engineer Clean Code
      Executive Brief
        Fact-dense Bullet Points
      Nobody
        Dry, Sarcastic Indian Teen Replica
```

---

## 2. Component Directory & File Index

| Path | Primary Responsibility | Key Export / Logic |
| :--- | :--- | :--- |
| `backend/server.js` | Express server entrypoint, CORS, routes & cron initialization | `app` |
| `backend/services/aiRouter.js` | Multi-provider streaming AI router & message sanitizer | `streamChatCompletion()`, `streamGemini()`, `streamGroq()`, `streamOpenRouter()`, `prepareMessages()` |
| `backend/controllers/chatController.js` | SSE completion handler & DB persistence | `handleChatCompletion()`, `handleAutoTitle()` |
| `backend/controllers/adminController.js` | Super Admin telemetry, user directory, and manual purge | `getAdminTelemetry()`, `getAdminUsers()`, `deleteUser()`, `triggerPurge()` |
| `backend/config/personas.js` | Backend persona system prompts & model parameters | `personas` object (`female_assistant`, `general_assistant`, `coding_specialist`, `executive_brief`, `nobody`) |
| `backend/config/constants.js` | Global system directives & creator identity definitions | `GLOBAL_CORE_DIRECTIVE` |
| `backend/services/titleService.js` | Dynamic chat thread title generator | `generateChatTitle()` |
| `backend/services/tokenCompressor.js` | Context compression & attachment trimmer | `compressAttachmentsAndContext()` |
| `backend/jobs/purgeJob.js` | Automated 7-day data retention background cron job | `purgeExpiredData()`, `initPurgeCronJob()`, `getLastPurgeStatus()` |
| `backend/middleware/auth.js` | Supabase bearer token verification middleware | `authenticateSupabaseUser` middleware |
| `backend/middleware/adminOnly.js` | Strict Super Admin role access validator | `adminOnly` middleware |
| `backend/middleware/rateLimiter.js` | IP-based rate limiting (15 requests/min) | `rateLimiter` middleware |
| `frontend/src/App.jsx` | Root auth gate wrapped in `MotionConfig reducedMotion="user"` | `App` |
| `frontend/src/index.css` | Dark-only `#060607` tokens, studio grid & minimal scrollbar | `:root` |
| `frontend/src/config/studio.js` | Dark-only persona metadata, demo scripts & model selector options | `PERSONA_META`, `MODEL_OPTIONS` |
| `frontend/src/components/ui/motion.jsx` | 3-layer `motion-design` & Animate UI primitives | `SpotlightFrame`, `CornerCrosshairs`, `ClipReveal`, `MagneticButton`, `AnimatedTabs`, `GlidingList`, `Popover`, `Sheet`, `Dialog`, `CopyButton` |
| `frontend/src/components/CommandPalette.jsx` | Keyboard-first `⌘K` command & thread launcher | `CommandPalette` |
| `frontend/src/components/LandingPage.jsx` | Product-as-Hero streaming console, failover simulator & sandbox showcase | `LandingPage` |
| `frontend/src/components/WorkspaceShell.jsx` | Post-login `100dvh` studio shell, `⌘K`/`⌘N` shortcuts & sandbox dialog | `WorkspaceShell` |
| `frontend/src/components/Header.jsx` | Compact dark top bar with persona/model popovers & `⌘K` button | `Header` |
| `frontend/src/components/HistorySheet.jsx` | Slide-over 7-day chat history drawer with staggered rows & gliding highlight | `HistorySheet` |
| `frontend/src/components/MessageFeed.jsx` | Borderless markdown feed, code blocks with copy/preview & typing wave | `MessageFeed` |
| `frontend/src/components/Composer.jsx` | Spotlight-framed prompt input, attachment chips & Send/Stop morph | `Composer` |
| `frontend/src/components/PreferencesDialog.jsx` | Dark-only context window, custom instructions & cache clear modal | `PreferencesDialog` |
| `frontend/src/components/AdminConsole.jsx` | Super Admin hairline telemetry strip, user table & manual 7d purge | `AdminConsole` |
| `frontend/src/hooks/useChatStream.js` | React SSE streaming hook & state manager | `useChatStream()` hook |
| `frontend/src/config/personas.js` | Frontend persona descriptions & system prompts | `personas` object |
| `frontend/src/config/supabaseClient.js` | Supabase client initialization | `supabase` |
| `frontend/src/context/AuthContext.jsx` | Supabase auth state & background token rotation | `AuthProvider`, `useAuth` |
| `frontend/src/context/ChatContext.jsx` | Active persona, model selection & thread state | `ChatProvider`, `useChatContext` |
| `frontend/src/services/authService.js` | Google OAuth sign-in & sign-out helpers | `signInWithGoogle()`, `signOut()` |
| `frontend/src/utils/fileExtractor.js` | Multi-format attachment parser & prompt formatter | `processAttachment()`, `formatPromptWithAttachments()` |
| `frontend/src/utils/imageCompressor.js` | Client-side canvas image downscaler (<150KB) | `compressImage()` |

---

## 3. Core AI Engine & Multi-Provider Failover

### Routing Hierarchy
```
User Request
    │
    ▼
[aiRouter.js] prepareMessages() (Filter errors ⚠️, normalize roles, enforce alternation)
    │
    ├─► Primary (Vision/Text): Google Gemini (gemini-3.8-flash) [Timeout: 6,000ms]
    │      │ (If 404 / rate-limit / timeout)
    │      ▼
    ├─► Fallback 1: Groq API (llama-3.3-70b-versatile) [Timeout: 5,000ms]
    │      │ (If failover / timeout)
    │      ▼
    └─► Fallback 2: OpenRouter API (openrouter/free) [Timeout: 8,000ms]
```

### Critical API Rules & Sanitization (`prepareMessages`)
1. **Error Filtering**: All error messages containing `⚠️` or `provider endpoints failed` are automatically stripped from history before building payload arrays.
2. **Role Normalization**: Roles are mapped to standard `user` and `assistant`.
3. **Strict Role Alternation**: Google GenAI strictly rejects consecutive messages with the same role. `prepareMessages()` automatically merges adjacent same-role messages so the structure is always `user` $\rightarrow$ `assistant` $\rightarrow$ `user` $\rightarrow$ `assistant`.
4. **Sliding Token Window**: Truncates conversation context to `tokenWindowLimit` (default: 6 messages).

---

## 4. Database & Message Persistence Model

- **Database**: Supabase PostgreSQL (`threads`, `messages`, `profiles`, `admin_users` tables).
- **Persistence Owner**: **Backend (`chatController.js`) ONLY**.
  - `chatController.js` saves the user message to Supabase *before* streaming.
  - `chatController.js` saves the assistant response to Supabase *after* streaming completes.
- **Frontend Storage**: `useChatStream.js` manages local state and caches messages in `localStorage` (`pramiti_msgs_<thread_id>`) for immediate UI response. Client-side DB insertions are omitted to prevent duplicate database rows.

---

## 5. Personas System

1. **`female_assistant` (Female Assistant - Pramiti)**:
   - Default model: `gemini-3.8-flash` (`google/gemini-3.8-flash`).
   - Tone: Warm, charming, witty, playfully flirty young woman texting in casual Hinglish (WhatsApp/Insta DM style).
   - Rules: ALWAYS female grammar for self (`karungi`, `sunungi`), short punchy replies (1-3 sentences max), zero AI disclaimers.
2. **`general_assistant`**:
   - Default model: `groq/llama-3.3-70b`. Objective, clear everyday assistant with multilingual detection.
3. **`coding_specialist`**:
   - Default model: `groq/llama-3.3-70b`. Software architect & principal engineer.
4. **`executive_brief`**:
   - Default model: `gemini-3.8-flash`. Concise, bulleted executive summaries with zero fluff.
5. **`nobody`**:
   - Default model: `gemini-3.8-flash`.
   - Description: A 100% genuine, dynamic, dry, sarcastic, and highly authentic conversational replica.
   - Tone & Behavioral Model: Young Indian woman who is casual, sarcastic, slightly unimpressed, and practical. Enforces identity as Pramiti, recognizes developer Aman Mishra (synonyms: Aman Kumar Mishra, Aman Bhardwaz, Aman Bhardwaj, Aman), short fragmented line breaks (2-4 lines, multi-text habit), anti-flex humbling comebacks, intolerance for gyaan/over-explaining, and dynamic variations.

---

## 6. Maintenance & Troubleshooting Playbook

> [!CAUTION]
> **CRITICAL DIRECTIVES FOR AGENTS & DEVELOPERS:**

1. **Deprecated Model Prohibition**:
   - NEVER use `gemini-2.0-flash`, `gemini-2.0-flash-001`, `gemini-1.5-pro`, `gemini-3.6-flash`, `mixtral-8x7b-32768`, or retired OpenRouter `:free` slugs (`meta-llama/llama-3.2-11b-vision-instruct:free`, `qwen/qwen2.5-vl-72b-instruct:free`, `meta-llama/llama-3.1-8b-instruct:free`).
   - ALWAYS use current models: `gemini-3.8-flash` (or `gemini-4-hydrogen` / `gemini-4-neon` / `gemini-4-carbon`) for Gemini, `llama-3.3-70b-versatile` / `llama-3.1-8b-instant` for Groq, and `openrouter/free`, `google/gemma-4-26b-a4b-it:free`, `google/gemma-4-31b-it:free`, or `nvidia/nemotron-3.5-super-vl:free` for OpenRouter free fallback across routers and UI selectors.

2. **Role Alternation Enforcement**:
   - Never pass consecutive `user` or consecutive `assistant` messages to `ai.models.generateContentStream()`. Always run messages through `prepareMessages()`.

3. **Dual Persistence Ban**:
   - Do NOT add database `INSERT` statements into `useChatStream.js` for user/assistant messages. `chatController.js` already persists both.

4. **Session Token Storage Protection & Instant Deleted User Eviction**:
   - NEVER call `localStorage.clear()` indiscriminately for valid active users during session checks. Doing so wipes Supabase's `pramiti-auth-token`.
   - **Instant Deleted User Eviction**: `AuthContext.jsx` runs a **15-second background server check** + **window focus listener** (`supabase.auth.getUser()`). If an admin deletes a user, the open chat screen is instantly wiped to blank, `localStorage.clear()` purges all cached messages, and the user is redirected to `/login` immediately.

5. **Single-Turn Message Regeneration & Database Row Replacement**:
   - When a user clicks **Retry**, `useChatStream.js` passes `isRetry: true` to `/api/chat/completion`.
   - `chatController.js` bans inserting duplicate user prompt rows and automatically deletes the previous `assistant` message row from Supabase DB `messages` table before streaming the new response.
   - Both Supabase DB and frontend UI maintain **exactly 1 user prompt + 1 assistant reply** per turn without duplicate rows or duplicate bubbles.

6. **Client-Side Prompt Sanitization & Dynamic Auto-Expanding Input Dock**:
   - All user prompts are automatically sanitized before sending (`replace(/[\s\0]+$/, '')`) to strip trailing spaces, newlines, and null characters (`\0`).
   - If the input consists exclusively of whitespace or null characters, the **Send button is disabled** and keyboard `Enter` submission is completely blocked until an actual character or attachment is added.
   - **Dynamic Multi-Line Expansion & Gemini Mobile Architecture**: Single-line prompts render in a sleek `rounded-full` pill. Typing multi-line prompts or pressing `Shift + Enter` triggers auto-height expansion up to `Math.min(180, 30vh)` and morphs the container with `items-end` alignment. The mobile layout is strictly locked to `100dvh` with safe-area bottom padding (`env(safe-area-inset-bottom)`), independent scrollable message feed (`flex-1 min-h-0`), backdrop blur header navigation, and full desktop immunity ([SpotlightInput.jsx](file:///d:/Pramiti/frontend/src/components/SpotlightInput.jsx), [WorkspaceShell.jsx](file:///d:/Pramiti/frontend/src/components/WorkspaceShell.jsx)).

7. **Clean UI Interface & 7-Minute Auto-Purge Storage Purger**:
   - Message bubbles render clean `Copy` and `Retry` actions in the footer.
   - **7-Minute Auto-Purge Storage Rule**: Every generated Blob file URL and image memory item is registered with an automated 7-minute timer (`420,000 ms`). After 7 minutes, `URL.revokeObjectURL()` automatically evicts the item from memory to guarantee zero storage bloat and enforce storage constraints.

8. **Exclusive Super Admin Role & Permission Enforcement**:
   - **Exclusive Super Admin** (`amankumarmishra341@gmail.com` / `isSuperAdmin`): Holds 100% exclusive access to the `Pramiti Super Admin Console` with `Crown` icon and `● Master Controls Active`. Only Super Admin can view system telemetry, inspect active sessions, manage user directory, delete user accounts, and execute manual 7-day data retention purges.
   - **Complete Removal of Intermediate Admin Roles & 2-Tier Ordering**: User directory orders Super Admin (`amankumarmishra341@gmail.com`) locked #1 on top (`🔒 Protected Super Admin`), and all remaining platform users ordered by most recent joined date (`User`).

9. **Instant Thread Auto-Titling & Active Sidebar Preservation**:
   - Sending the first user message immediately triggers `onAutoTitle()` to seed a quick title and upsert `{ id, user_id, title }` into Supabase `threads` table.
   - `fetchThreads()` merges active local threads with database records so the active chat thread is never wiped out to `"No previous chats"` while typing.

10. **Dark-Only Studio UI & 3-Layer Motion System**:
    - Built exclusively in dark obsidian (`#060607` / `#0C0C0E` / `#121216`)—white theme completely removed.
    - Follows the `motion-design` skill (Primary + Secondary + Ambient layers, deceleration entrances `[0.22, 1, 0.36, 1]`, spring popovers/sheets) + Animate UI primitives (`layoutId` sliding tabs, gliding hover highlights) and Linear/Raycast-style `⌘K` Command Palette, `SpotlightFrame`, and `CornerCrosshairs`—with zero AI-cliché flashcards or neon gradients.

11. **Updating This Mind Map**:
    - Whenever any route, persona, AI provider, auth handler, or database schema is modified, **THIS FILE (`PRAMITI_MINDMAP.md`) MUST BE UPDATED IMMEDIATELY**.
