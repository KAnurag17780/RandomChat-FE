# RandomChat Frontend

A dark-themed, real-time 1-to-1 random text chat web application built with React, TypeScript, Vite, Zustand, and Tailwind CSS.

## Live Demo

- **Live App:** https://20.244.24.189.sslip.io

### How to Test the Live Demo (1-to-1 Matchmaking)
Because authentication uses an `HttpOnly` session cookie (`RCPSESSION`), all standard tabs in the same browser share one session. To test matching between two users:

1. **User 1 (Normal Browser Window):** Open https://20.244.24.189.sslip.io -> click **Sign Up** and create a test account (or log in). Optionally open your profile drawer to add a **bio** and **interests**.
2. **User 2 (Incognito / Private Window, or a second browser):** Open https://20.244.24.189.sslip.io -> **Sign Up** with a different email/username.
3. Click **Find a Stranger** in both windows to pair instantly over `wss://`.
4. Test **real-time messaging**, **typing indicators**, **partner bio & interest tags**, **Skip (Next)**, **Leave**, **Conversation History**, **Block / Report**, and **Soft Delete Account** (`DELETE /api/auth/me`).

---

## Features

- **Landing Page & Consistent Backdrop:** Stitch-inspired dark UI (`LandingPage.tsx`) with an interactive live-chat preview and a consistent starry night backdrop (`StarryBackdrop.tsx`) across all views.
- **Session-Based Auth & Account Deletion:** Sign up, log in, session persistence (`GET /api/auth/me`), log out, and password-confirmed soft account deletion (`DELETE /api/auth/me`) from the Profile drawer.
- **Real-Time WebSocket Chat (`/ws/chat`):** Instant 1-to-1 matchmaking (`FIND_MATCH`), message delivery acknowledgements (`MESSAGE_ACK`), typing indicators (`TYPING`), skip/rematch (`NEXT`), leave (`LEAVE`), keepalive heartbeats (`PING`), and automatic reconnect with exponential backoff.
- **Pseudonymous Profiles & User Search:** Edit display name, avatar URL with live preview, bio, and interest tags in `ProfileDrawer`, view partner profile cards in `PartnerProfileModal`, and look up public profiles by `@username` in `SearchDrawer`.
- **Conversation History:** Browse past chats and load older messages with pagination (`page` & `limit=50`) in `HistoryDrawer`.
- **Safety & Moderation:** One-click user blocking/unblocking and abuse reporting (`HARASSMENT`, `SPAM`, `INAPPROPRIATE_CONTENT`, `OTHER`).

---

## Tech Stack

- **Framework:** React 18 + TypeScript 5
- **Build Tool:** Vite 5
- **State Management:** Zustand 5
- **Styling:** Tailwind CSS 3 (`Plus Jakarta Sans` & `Source Code Pro`)
- **Icons:** Lucide React
- **Production Serving:** Nginx (reverse-proxying `/api/` and `/ws/` to the Spring Boot backend)

---

## Local Development

### Prerequisites
- Node.js 20+ and npm
- Running RandomChat Spring Boot backend at `http://localhost:8080`

### Setup & Run
```bash
npm install
npm run dev
```

The dev server starts on `http://localhost:3000` (configured in [`vite.config.ts`](vite.config.ts)) and proxies `/api` and `/ws` requests to `http://localhost:8080`.

### Available Scripts
- `npm run dev` — Start the Vite development server on port `3000`
- `npm run build` — Run TypeScript type-checking (`tsc --noEmit`) and build production assets to `dist/`
- `npm run preview` — Preview the production build locally
- `npm run typecheck` — Run `tsc --noEmit` without emitting files

---

## Docker Deployment

This repository includes a multi-stage [`Dockerfile`](Dockerfile), [`nginx.conf`](nginx.conf), and [`docker-compose.yml`](docker-compose.yml):

- **Builder stage (`node:20-alpine`):** Installs dependencies with `npm ci` and runs `npm run build`.
- **Runtime stage (`nginx:alpine`):** Serves `/usr/share/nginx/html` on port `80` with SPA fallback (`try_files $uri $uri/ /index.html`) and proxies `/api/` and `/ws/` to `http://backend:8080`.

To run the full stack (`postgres`, `backend`, `frontend`) with Docker Compose (expecting the backend repo at `../ChatApp`):

```bash
docker compose up --build
```

---

## Project Structure

```text
src/
├── api/            # Fetch API client and REST endpoint modules (auth, profile, history, moderation)
├── components/
│   ├── auth/       # AuthModal (login / sign up)
│   ├── chat/       # Idle, Searching, ActiveChat, PartnerLeft, PartnerHeader, MessageList, ChatInput
│   ├── common/     # PillButton, TagChip, ToastContainer, StarryBackdrop
│   ├── drawers/    # ProfileDrawer (with Blocked Users & Delete Account), HistoryDrawer, SearchDrawer
│   ├── landing/    # LandingPage
│   ├── layout/     # Header
│   └── modals/     # PartnerProfileModal, ReportModal, BlockedUsersModal
├── hooks/          # useWebSocketChat, useKeyboardShortcuts
├── stores/         # Zustand stores (useAuthStore, useChatStore, useProfileStore, useUIStore)
└── types/          # TypeScript interfaces for auth, chat, profile, and moderation
```
