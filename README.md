# Pramiti AI Workspace

![License](https://img.shields.io/badge/license-MIT-indigo)
![Node.js](https://img.shields.io/badge/Node.js-v18%2B-emerald)
![React](https://img.shields.io/badge/React-v18.3-blue)
![Vite](https://img.shields.io/badge/Vite-v6.1-purple)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4.0-cyan)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-green)
![PWA](https://img.shields.io/badge/PWA-Ready-orange)

**Pramiti** is a production-grade, developer-first, privacy-focused AI Assistant workspace created by **Aman Mishra**. Built with a modern full-stack architecture, it features **multimodal vision understanding**, **instant client-side image compression**, **live browser code execution sandbox**, **SSE streaming**, **multi-model priority failover routing**, and **7-day automated data retention auto-purging**.

---

## 📑 Table of Contents

- [Architectural Overview](#-architectural-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Quick Start Guide](#-quick-start-guide)
  - [Prerequisites](#1-prerequisites)
  - [Environment Configuration](#2-environment-configuration)
  - [Database Setup](#3-database-setup)
  - [Running Locally](#4-running-locally)
- [AI Engine & Failover Routing](#-ai-engine--failover-routing)
- [API Reference](#-api-reference)
- [Security & Data Protection](#-security--data-protection)
- [License & Author](#-license--author)

---

## 🏗️ Architectural Overview

```
                          ┌─────────────────────────────┐
                          │   Pramiti React + Vite PWA  │
                          │   (Midnight Indigo Theme)   │
                          └──────────────┬──────────────┘
                                         │
                        HTTP / SSE Stream & JWT Auth
                                         │
                                         ▼
                          ┌─────────────────────────────┐
                          │    Express.js Node Backend  │
                          │   (Rate Limited & CORS Safe)│
                          └──────────────┬──────────────┘
                                         │
        ┌────────────────────────────────┼────────────────────────────────┐
        ▼                                ▼                                ▼
┌──────────────┐                 ┌──────────────┐                 ┌──────────────┐
│ Gemini 4     │                 │ Groq GPT-OSS │                 │ OpenRouter   │
│ Helium       │                 │ 120B         │                 │ Resilient    │
│ (Primary)    │                 │ (Text Only)  │                 │ Fallback     │
└──────────────┘                 └──────────────┘                 └──────────────┘
```

---

## ✨ Key Features

- **⚡ Multi-Model Failover Routing**:
  - **Vision Queries**: Routes exclusively through multimodal models (`Google Gemini 4 Helium` ➔ `Groq Qwen 3.8 27B` ➔ `OpenRouter Vision Fallback`).
  - **Text Queries**: Routes through ultra-fast text engines (`Groq GPT-OSS 120B` ➔ `Gemini 4 Helium` ➔ `OpenRouter`).
- **🖼️ Client-Side Image Downscaling**:
  - Automatically downscales uploaded screenshots to max 800px width/height and compresses to JPEG at 0.7 quality (`<150KB`), reducing payload sizes by over 95%.
- **📷 ChatGPT-Style Attachment Previews**:
  - Pre-send thumbnail row with top-right remove badges.
  - In-chat compact image cards (`max-w-[220px] max-h-[160px]`) with click-to-expand in a new browser tab.
- **🖥️ Live Code Execution Sandbox**:
  - Embedded preview sandbox allowing instant running and previewing of HTML, CSS, JavaScript, and Tailwind components.
- **🛡️ 7-Day Data Purge Cron Job**:
  - Automated background scheduler auto-purging threads and message history older than 7 days to maintain data privacy.
- **🎨 Theme Customization**:
  - Workspace preferences theme switcher supporting *Midnight Indigo*, *Dark Obsidian*, and *Monokai Slate*.
- **📱 Progressive Web App (PWA)**:
  - Full PWA support (`vite-plugin-pwa`) with offline caching banner and standalone desktop/mobile install support.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 + Vite 6
- **Styling**: Tailwind CSS v4 + Lucide React Icons
- **Markdown & Code**: `react-markdown` + `remark-gfm`
- **Authentication & DB**: `@supabase/supabase-js` (Google OAuth & RLS)
- **Virtualization**: `@tanstack/react-virtual`
- **PWA**: `vite-plugin-pwa`

### Backend
- **Runtime**: Node.js + Express.js
- **Streaming**: Server-Sent Events (SSE) via `text/event-stream`
- **AI SDKs**: `@google/genai`, `groq-sdk`, `openai`
- **Security & Jobs**: `cors`, `express-rate-limit`, `node-cron`, `dotenv`

---

## 📂 Project Directory Structure

```
Pramiti/
├── backend/
│   ├── controllers/         # Chat and Admin API controllers
│   ├── database/            # Supabase SQL schema, RLS policies, cron jobs
│   ├── jobs/                # 7-day data purge cron scheduler
│   ├── middleware/          # JWT authentication, RBAC, and rate limiters
│   ├── routes/              # Express API route declarations
│   ├── services/            # AIRouter, TokenCompressor, failover logic
│   ├── .env.example         # Backend environment configuration template
│   ├── package.json         # Backend dependencies
│   └── server.js            # Main Express application entrypoint
├── frontend/
│   ├── src/
│   │   ├── components/      # React components (InputDock, MessageBubble, etc.)
│   │   ├── config/          # Supabase client initialization
│   │   ├── hooks/           # useChatStream custom SSE streaming hook
│   │   ├── services/        # Authentication service wrapper
│   │   └── utils/           # ImageCompressor, FileExtractor, CodeExtractor
│   ├── .env.example         # Frontend environment configuration template
│   ├── package.json         # Frontend dependencies
│   └── vite.config.js       # Vite configuration with Rollup chunk splitting
├── .gitignore               # Unified git ignore rules
└── README.md                # Master project documentation
```

---

## 🏃 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **yarn**
- **Supabase Account**: (For database persistence & authentication)

### 2. Environment Configuration

#### Backend Environment Setup
Create `backend/.env`:
```env
PORT=5000
FRONTEND_URL=http://localhost:5173

# AI Provider API Keys
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
OPENROUTER_API_KEY=your_openrouter_api_key

# Supabase Credentials
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

#### Frontend Environment Setup
Create `frontend/.env`:
```env
VITE_BACKEND_URL=http://localhost:5000
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Database Setup
Execute the SQL migration scripts located in `backend/database/` in your Supabase SQL Editor:
1. `schema.sql` (Creates `threads`, `messages`, and `profiles` tables)
2. `rls_policies.sql` (Enforces strict Row Level Security policies)
3. `cron_cleanup.sql` (Configures 7-day auto-purge database functions)

### 4. Running Locally

#### Start Backend API
```bash
cd backend
npm install
npm run dev
```
*Backend runs on `http://localhost:5000`*

#### Start Frontend Application
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*

---

## 📡 API Reference

### Health Check
- **GET** `/api/health`
- **Response**: `{ "status": "ok", "service": "Pramiti Backend API" }`

### Chat Completion (SSE Stream)
- **POST** `/api/chat/completion`
- **Headers**: `Content-Type: application/json`, `Authorization: Bearer <token>`
- **Payload**:
  ```json
  {
    "prompt": "Build a responsive React card component",
    "messages": [],
    "attachments": [],
    "persona": "general_assistant",
    "model": "google/gemini-4-helium"
  }
  ```
- **Response**: `text/event-stream` yielding real-time text tokens.

### Auto-Title Thread
- **POST** `/api/chat/auto-title`
- **Payload**: `{ "initialPrompt": "How to set up Express with Vite?" }`
- **Response**: `{ "success": true, "title": "Express Vite Setup" }`

---

## 🔒 Security & Data Protection

1. **JWT Authorization**: All backend routes validate Bearer tokens using Supabase Auth (`supabase.auth.getUser`).
2. **CORS Origin Restriction**: Production API endpoints restrict cross-origin access to authorized frontend domains.
3. **Secret Isolation**: Secret API keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) reside exclusively in backend environment variables.
4. **Auto-Purge Retention**: User messages and temporary thread records are auto-deleted after 7 days to preserve data privacy.

---

## 🧑‍💻 Author & License

Created with ❤️ by **Aman Mishra**.  
Licensed under the **MIT License**.
