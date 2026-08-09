# Pramiti Frontend Application

Production-ready, GitHub-ready **React + Vite** frontend application for **Pramiti**, the developer-focused AI assistant created by **Aman Mishra**.

The frontend features the **Obsidian Slate Dark Theme**, Supabase Google OAuth authentication, a collapsible 260px left sidebar, persona switcher dropdown (*Coding Tutor*, *General Assistant*, *Debugging Expert*), real-time Server-Sent Events (SSE) chat streaming, user profile popover with admin modal, and full keyboard shortcut support (`Ctrl + N`).

---

## 🎨 Theme & Color Tokens

- **Canvas Background**: `#090D16`
- **Sidebar & Cards**: `#111827`
- **Input & Bubbles**: `#1E293B`
- **Primary Accent**: `#6366F1` (Indigo)
- **Status Indicator**: `#10B981` (Emerald)
- **Borders**: `#334155`

---

## 🛠️ Getting Started

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your configuration:
```env
VITE_SUPABASE_URL=https://rhrlpoivovwwpxrlglxg.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
VITE_BACKEND_URL=http://localhost:5000
```

### 3. Launch Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## ⌨️ Keyboard Shortcuts

- `Ctrl + N` / `Cmd + N`: Create a new chat thread.
- `Enter`: Send message.
- `Shift + Enter`: Insert new line in prompt box.

---

## 🧩 Components Overview

- `LandingPage.jsx`: Hero section, feature pill, Google Sign-In CTA button, security micro-copy, and animated streaming terminal mockup.
- `WorkspaceShell.jsx`: Two-column dashboard, active SSE chat streaming canvas, auto-titling, and key listeners.
- `Sidebar.jsx`: Chronological thread list ("Today", "Yesterday", "Previous 7 Days"), search/new chat action, and embedded profile capsule.
- `UserProfileCapsule.jsx` & `UserProfilePopover.jsx`: User initials avatar, popover dropdown with Profile, Settings, Admin Console (for `amankumarmishra341@gmail.com`), Help modals, and Sign out.
- `HeaderNav.jsx`: Persona switcher dropdown and live model status indicator pill (`🟢 Groq: Llama-3.3 Active`).
