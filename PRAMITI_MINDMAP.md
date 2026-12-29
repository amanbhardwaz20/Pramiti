# Pramiti AI - Master System Mind Map & Technical Architecture

This document serves as the authoritative, single-source-of-truth reference for the **Pramiti AI** workspace. Any agent or developer working on Pramiti must read this document first before inspecting individual source files or attempting root cause diagnosis.

---

## 1. Visual Mind Map

```mermaid
mindmap
  root((Pramiti AI Engine))
    Architecture
      Frontend [Vite + React 18 + TailwindCSS]
        UI Components
          AdminConsole Telemetry
          CelestialAstrolabe (3D Armillary Sphere)
          ConstellationMenu Slide Drawer
          EditorialFeed High-Contrast Feed
          Header Top Bar & Profile
          LandingPage Hero Stage
          LivingCanvas 3D WebGL Particles
          PreferencesModal Settings
          SpotlightInput Unified Dock
        Hooks & Context
          useChatStream SSE Hook
          AuthContext Supabase Auth
          ChatContext Personas & Models
          ThemeContext 4 Palettes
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
        Google Gemini (gemini-4-helium) [Timeout: 6,000ms]
      Fallback Provider 1
        Groq API (openai/gpt-oss-120b) [Timeout: 5,000ms]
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
| `frontend/src/hooks/useChatStream.js` | React SSE streaming hook & state manager | `useChatStream()` hook |
| `frontend/src/components/WorkspaceShell.jsx` | Core studio shell & dynamic 100dvh layout | `WorkspaceShell` |
| `frontend/src/components/SpotlightInput.jsx` | Single-row bottom unified prompt dock | `SpotlightInput`, `PERSONA_DETAILS` |
| `frontend/src/components/EditorialFeed.jsx` | Dynamic response bubbles & code sandboxing | `EditorialFeed` |
| `frontend/src/components/Header.jsx` | Minimalist top bar, persona/model selectors & profile | `Header` |
| `frontend/src/components/ConstellationMenu.jsx` | Slide-over session archive drawer | `ConstellationMenu` |
| `frontend/src/components/CelestialAstrolabe.jsx` | 3D interactive armillary sphere astrolabe | `CelestialAstrolabe` |
| `frontend/src/components/LandingPage.jsx` | Front landing page & hero showcase | `LandingPage` |
| `frontend/src/components/LivingCanvas.jsx` | GPU Canvas & orbital rings ambient background | `LivingCanvas` |
| `frontend/src/components/PreferencesModal.jsx` | Modal for UI themes, models & cache purge | `PreferencesModal` |
| `frontend/src/components/PramitiLogo.jsx` | Exact SVG vector logo component (`1024x1024` viewBox) | `PramitiLogo` |
| `frontend/src/components/admin/AdminConsole.jsx` | Super Admin telemetry & user management console | `AdminConsole` |
| `frontend/src/config/motion.js` | Brand motion identity (Premium easing, choreography, button press) | `MOTION_EASE`, `fadeSlideUp`, `scaleFade`, `dropdownPopover`, `buttonTap` |
| `frontend/src/config/personas.js` | Frontend persona descriptions & system prompts | `personas` object |
| `frontend/src/config/themes.js` | 5 curated luxury themes (Noir & Solar 70/20/10 default, Obsidian, Light, Slate, Charcoal) | `THEMES` object |
| `frontend/src/context/AuthContext.jsx` | Supabase auth state & background token rotation | `AuthProvider`, `useAuth` |
| `frontend/src/context/ChatContext.jsx` | Active persona, model selection & thread state | `ChatProvider`, `useChatContext` |
| `frontend/src/context/ThemeContext.jsx` | Theme management & CSS variable injection | `ThemeProvider`, `useThemeContext` |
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
    ├─► Primary (Vision/Text): Google Gemini (gemini-4-helium) [Timeout: 6,000ms]
    │      │ (If 404 / rate-limit / timeout)
    │      ▼
    ├─► Fallback 1: Groq API (openai/gpt-oss-120b) [Timeout: 5,000ms]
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
   - Default model: `gemini-4-helium` (`google/gemini-4-helium`).
   - Tone: Warm, charming, witty, playfully flirty young woman texting in casual Hinglish (WhatsApp/Insta DM style).
   - Rules: ALWAYS female grammar for self (`karungi`, `sunungi`), short punchy replies (1-3 sentences max), zero AI disclaimers.
2. **`general_assistant`**:
   - Default model: `openai/gpt-oss-120b`. Objective, clear everyday assistant with multilingual detection.
3. **`coding_specialist`**:
   - Default model: `openai/gpt-oss-120b`. Software architect & principal engineer.
4. **`executive_brief`**:
   - Default model: `gemini-4-helium` (frontend) / `openai/gpt-oss-120b` (backend). Concise, bulleted executive summaries with zero fluff.
5. **`nobody`**:
   - Default model: `gemini-4-helium`.
   - Description: A 100% genuine, dynamic, dry, sarcastic, and highly authentic conversational replica.
   - Tone & Behavioral Model: Young Indian woman who is casual, sarcastic, slightly unimpressed, and practical. Enforces identity as Pramiti, recognizes developer Aman Mishra (synonyms: Aman Kumar Mishra, Aman Bhardwaz, Aman Bhardwaj, Aman), short fragmented line breaks (2-4 lines, multi-text habit), anti-flex humbling comebacks, intolerance for gyaan/over-explaining, and dynamic variations.

---

## 6. Maintenance & Troubleshooting Playbook

> [!CAUTION]
> **CRITICAL DIRECTIVES FOR AGENTS & DEVELOPERS:**

1. **Deprecated Model Prohibition**:
   - NEVER use `gemini-3.6-flash`, `gemini-3.8-flash`, `gemini-2.0-flash`, `gemini-2.0-flash-001`, `gemini-1.5-pro`, `llama-3.3-70b-versatile`, `llama-3.1-8b-instant`, or `mixtral-8x7b-32768`. Google and Groq have retired or superseded these model identifiers.
   - ALWAYS use `gemini-4-helium` / `gemini-3.6-flash` for Gemini, and `openai/gpt-oss-120b` / `qwen/qwen3.8-27b` / `openai/gpt-oss-20b` for Groq across all UI model dropdown selectors and backend routers.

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
   - **Exclusive Super Admin** (`amankumarmishra341@gmail.com` / `isSuperAdmin`): Holds 100% exclusive access to the `Pramiti Super Admin Console` with `Crown` icon and `● Master Controls Active`. Only Super Admin can view system telemetry, inspect active sessions, view user directory (Name, Email, Role, Joined Date & Time), delete user accounts, and execute manual 7-day data retention purges. Role-toggle/delegation controls are completely removed from both frontend and backend.
   - **Complete Removal of Intermediate Admin Roles & 2-Tier Ordering**: User directory orders Super Admin (`amankumarmishra341@gmail.com`) locked #1 on top (`Super Admin`), and all remaining platform users ordered by most recent joined date (`User`).

9. **Instant Thread Auto-Titling & Active Sidebar Preservation**:
   - Sending the first user message immediately triggers `onAutoTitle()` to seed a quick title and upsert `{ id, user_id, title }` into Supabase `threads` table.
   - `fetchThreads()` merges active local threads with database records so the active chat thread is never wiped out to `"No previous chats"` while typing.

10. **Awwwards-Inspired "Creative Studio & Atelier" UI/UX Architecture**:
    - **Design System Blueprint**: Master specification documented in [`DESIGN_BLUEPRINT.md`](file:///d:/Pramiti/DESIGN_BLUEPRINT.md).
    - **Living Canvas**: Lightweight GPU HTML5 Canvas & CSS orbital ring ambient background (`LivingCanvas.jsx`) with theme-reactive palettes and generation-state velocity morphing.
    - **Noir & Solar Theme (65/25/15)**: Default luxury palette combining 65% deep black (`#060607`), 25% crisp architectural white (`#FFFFFF`), and 15% solar yellow (`#FACC15`), unified across CSS variables (`--accent-primary`, `--accent-soft`, `--accent-border`, `--accent-contrast`).
    - **Motion System (`motion.js`)**: Premium motion identity (`cubic-bezier(0.22, 1, 0.36, 1)`) powering landing choreography, scroll reveals, popover/modal transitions, persona hero cross-fades, and tactile button press feedback with OS `prefers-reduced-motion` support.
    - **Constellation Navigation Drawer (`ConstellationMenu.jsx`)**: Full-screen slide-over session archive with 7-day auto-purge indicators, thread search, and telemetry specs, replacing traditional sidebars.
    - **Spotlight Morphing Input (`SpotlightInput.jsx`)**: Center-stage editorial prompt greeting transitioning into a floating bottom glass bar once dialogue starts.
    - **Editorial Feed (`EditorialFeed.jsx`)**: Replaces chat bubbles with high-fashion magazine typesetting, macOS terminal code windows, and 1-click sandbox preview.
    - **Landing Page (`LandingPage.jsx`)**: Precision SVG astrolabe preloader, editorial hero stage, Likova-style numbered architectural chapters, and Moto Card interactive persona atelier.

11. **Updating This Mind Map**:
    - Whenever any route, persona, AI provider, auth handler, or database schema is modified, **THIS FILE (`PRAMITI_MINDMAP.md`) MUST BE UPDATED IMMEDIATELY**.
