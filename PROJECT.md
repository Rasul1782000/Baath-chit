# ChatApp - Discord-Style Chat Application

A full-stack real-time chat application built with **Rust (Axum)** backend and **Next.js 14** frontend, featuring Discord-style authentication and messaging.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Architecture](#architecture)
- [Features](#features)
- [Environment Variables](#environment-variables)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| **Rust** | 1.75+ | Backend compiler |
| **Visual Studio Build Tools** | 2017+ | MSVC linker for Rust on Windows |
| **Node.js** | 18+ | Frontend runtime |
| **npm** | 9+ | Package manager |

### Installing Visual Studio Build Tools (Windows)

The Rust backend **will not compile** without the MSVC C++ linker.

1. Download from: https://visualstudio.microsoft.com/visual-cpp-build-tools/
2. Run the installer
3. Select **"Desktop development with C++"** workload
4. Click Install (~3-5 GB download)
5. Restart your terminal after installation

---

## Project Structure

```
Project Rust and Nuxt js/
├── backend/                    # Rust/Axum API server
│   ├── src/
│   │   ├── main.rs            # Server entry, routes, CORS
│   │   ├── app.rs             # Route registration
│   │   ├── auth.rs            # JWT token creation/verification
│   │   ├── database.rs        # SQLite schema + seed data
│   │   ├── middleware.rs       # Auth middleware (JWT extraction)
│   │   ├── models.rs          # All data structs
│   │   ├── websocket.rs       # Real-time WebSocket handler
│   │   └── routes/
│   │       ├── auth.rs        # Register, Login, Forgot/Reset Password
│   │       └── chat.rs        # Channels, Messages, User search
│   ├── Cargo.toml             # Rust dependencies
│   └── .env                   # Backend environment config
│
├── frontend/                   # Next.js 14 React frontend
│   ├── app/
│   │   ├── layout.tsx         # Root layout (global styles)
│   │   ├── page.tsx           # Root redirect page
│   │   ├── (auth)/            # Auth route group
│   │   │   ├── layout.tsx     # Auth pages layout (purple bg)
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   └── (main)/            # Main app route group
│   │       ├── layout.tsx     # Chat layout (sidebar + channels)
│   │       └── channels/
│   │           ├── page.tsx   # Default channel view
│   │           └── [channelId]/page.tsx
│   ├── components/
│   │   ├── Sidebar.tsx        # Server icon sidebar (left)
│   │   ├── ChannelList.tsx    # Channel list sidebar
│   │   ├── ChannelHeader.tsx  # Channel header bar
│   │   ├── MessageList.tsx    # Message display area
│   │   └── MessageInput.tsx   # Message input box
│   ├── lib/
│   │   ├── api.ts             # API client + types
│   │   └── store.ts           # Zustand stores (auth + chat)
│   ├── styles/
│   │   └── globals.css        # Global styles + Discord theme
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── .env.local             # Frontend environment config
```

---

## Setup & Installation

### 1. Install Backend Dependencies

```bash
cd backend
cargo build
```

This compiles all Rust dependencies. First build takes 2-5 minutes.

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

---

## Running the Application

### Start the Backend (Terminal 1)

```bash
cd backend
cargo run
```

Server starts at: `http://localhost:3001`

### Start the Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

App starts at: `http://localhost:3000`

### Open in Browser

Navigate to: **http://localhost:3000**

---

## API Endpoints

### Authentication (Public)

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | `{ username, email, password }` | Create account |
| `POST` | `/auth/login` | `{ email, password }` | Login |
| `POST` | `/auth/forgot-password` | `{ email }` | Request reset token |
| `POST` | `/auth/reset-password` | `{ token, new_password }` | Reset password |

### Protected (Requires `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/me` | Get current user |
| `GET` | `/api/channels` | List all channels |
| `POST` | `/api/channels` | Create channel `{ name, description }` |
| `GET` | `/api/channels/:id/messages` | Get messages (last 100) |
| `POST` | `/api/channels/:id/messages` | Send message `{ content }` |
| `GET` | `/api/users/search?q=` | Search users |

### WebSocket

Connect to: `ws://localhost:3001/ws`

**First message (auth):**
```json
{ "token": "<jwt_token>" }
```

**Send message:**
```json
{ "type": "message", "channel_id": "<id>", "content": "Hello!" }
```

**Typing indicator:**
```json
{ "type": "typing" }
```

---

## Architecture

### Backend

- **Framework:** Axum 0.7 (async Rust web framework)
- **Database:** SQLite via SQLx (file-based, no server needed)
- **Auth:** bcrypt password hashing + JWT tokens (24h expiry)
- **Real-time:** WebSocket with broadcast channel pattern
- **CORS:** Enabled for all origins (development)

### Frontend

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS with Discord color palette
- **State:** Zustand (auth store + chat store)
- **Icons:** Lucide React
- **Real-time:** Native WebSocket API

### Data Flow

```
Browser  <--HTTP/WS-->  Axum Backend  <--SQLx-->  SQLite (chat.db)
```

---

## Features

### Authentication
- Discord-style login/signup pages
- Password strength validation (min 8 chars)
- Forgot password with reset token
- JWT-based session management
- Auto-redirect on auth state change

### Chat
- Real-time messaging via WebSocket
- Multiple text channels
- Create new channels
- Typing indicators
- Message grouping (same user, within 7 minutes)
- User avatars with generated colors
- Online user tracking

### UI/UX
- Discord dark theme (exact color palette)
- Responsive sidebar navigation
- Channel list with active state highlighting
- Smooth scroll to latest messages
- Loading states and error handling

---

## Environment Variables

### Backend (`backend/.env`)

```env
DATABASE_URL=sqlite:chat.db
JWT_SECRET=your-super-secret-key-change-in-production
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

---

## Troubleshooting

### "link.exe not found" (Rust build error)

Install Visual Studio Build Tools with "Desktop development with C++" workload. See [Prerequisites](#prerequisites).

### "Cannot have two parallel pages that resolve to the same path"

This was a known issue that has been fixed. The root `page.tsx` and `(main)/page.tsx` no longer conflict.

### Database errors

Delete `chat.db` in the backend folder and restart the server. Tables will be recreated.

### WebSocket not connecting

Ensure the backend is running on port 3001. Check `NEXT_PUBLIC_WS_URL` in `.env.local`.

### Port already in use

```bash
# Find process on port 3001 (Windows)
netstat -ano | findstr :3001

# Kill it
taskkill /PID <PID> /F
```

---

## License

MIT
