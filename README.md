# <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/htmx/htmx-original.svg" alt="HackVibe Logo" width="32" /> HackVibe

**AI-assisted hackathon planning workspace** for discovering events, generating project ideas, exploring architecture, learning resources, project chat, and interview preparation.

![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=111)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-LLM_API-black)
![Inworld](https://img.shields.io/badge/Inworld-TTS_API-blue)

---


## 📷 Demo

![Demo Screenshot](https://summer.hackclub.com/rails/active_storage/blobs/redirect/eyJfcmFpbHMiOnsiZGF0YSI6NjMxNTUsInB1ciI6ImJsb2JfaWQifX0=--fdbea6657ed43c2632ea4bf5d7b1127116a5f8dc/Screenshot_5-9-2025_71648_hack4vibe.vercel.app.jpeg)

![Demo Screenshot](https://summer.hackclub.com/rails/active_storage/blobs/redirect/eyJfcmFpbHMiOnsiZGF0YSI6MzY5ODQsInB1ciI6ImJsb2JfaWQifX0=--8f4adf67086933d3b9419c81a2a86a3678d59d9d/Screenshot_1-8-2025_102431.jpeg)

![Demo Screenshot](https://summer.hackclub.com/rails/active_storage/blobs/redirect/eyJfcmFpbHMiOnsiZGF0YSI6NTMwMDcsInB1ciI6ImJsb2JfaWQifX0=--f691f61cb12900ad8b5ffc54bf13a4120cedd968/Screenshot_17-8-2025_104822_hack4vibe.vercel.app.jpeg)

![Demo Screenshot](https://summer.hackclub.com/rails/active_storage/blobs/redirect/eyJfcmFpbHMiOnsiZGF0YSI6NTU5MjcsInB1ciI6ImJsb2JfaWQifX0=--b1a9160b31b9aeaa1edc941dee0cafa0f4898b84/Screenshot_21-8-2025_213719_hack4vibe.vercel.app.jpeg)

![Demo Screenshot](https://summer.hackclub.com/rails/active_storage/blobs/redirect/eyJfcmFpbHMiOnsiZGF0YSI6NTE2ODcsInB1ciI6ImJsb2JfaWQifX0=--c57b1af4eeb35d604552958e4750e80f32142772/Screenshot_15-8-2025_183052_hack4vibe.vercel.app.jpeg)

![Demo Screenshot](https://summer.hackclub.com/rails/active_storage/blobs/redirect/eyJfcmFpbHMiOnsiZGF0YSI6MzE3NDIsInB1ciI6ImJsb2JfaWQifX0=--f36633ffd2b5c6b4d473c7ce5dd35689c1ff0b32/Screenshot_26-7-2025_111_hack4vibe.vercel.app.jpeg)



## Table of Contents

- [Introduction](#introduction)
- [Problem Statement](#problem-statement)
- [Solution](#solution)
- [Why HackVibe](#why-hackvibe)
- [Features](#features)
- [Architecture](#architecture)
- [AI Pipeline](#ai-pipeline)
- [User Journey](#user-journey)
- [Folder Structure](#folder-structure)
- [Tech Stack](#tech-stack)
- [Backend Architecture](#backend-architecture)
- [Frontend Architecture](#frontend-architecture)
- [API Architecture](#api-architecture)
- [Authentication](#authentication)
- [AI Providers](#ai-providers)
- [Context Engine](#context-engine)
- [Prompt Pipeline](#prompt-pipeline)
- [Deployment](#deployment)
- [Render Infrastructure](#render-infrastructure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Local Development](#local-development)
- [Production Deployment](#production-deployment)
- [Screenshots Placeholders](#screenshots-placeholders)
- [Roadmap](#roadmap)
- [Future Features](#future-features)
- [Contributing](#contributing)
- [License](#license)
- [Credits](#credits)

---

## Introduction

HackVibe is a React + Vite application that helps users:

- track hackathons,
- generate project ideas from hackathon/project context,
- save and revisit ideas,
- generate system architecture and learning resources,
- discuss implementation in an AI project chat,
- practice AI-driven interview sessions with voice + transcript analysis.

## Problem Statement

Hackathon teams usually split work across scattered tools (event discovery, ideation, architecture, prep, interview practice). Context is lost between steps.

## Solution

HackVibe provides a single authenticated workspace where these workflows are connected around one core entity: the **saved project idea**.

## Why HackVibe

- Unified journey from event tracking → idea generation → execution prep.
- AI features tied to project context (tech stack, features, problem statement).
- Persistent per-user data model (saved ideas, notifications, registrations, custom events).

---

## Features

| Area | Implemented Capabilities |
|---|---|
| Hackathons | List, filter by status, open detail, track/untrack registrations |
| Idea Generation | Generate ideas from hackathon description or custom project input |
| Saved Ideas | Persist, filter/sort, table view, detail view |
| Architecture | Generate React Flow-compatible node/edge graph |
| Learning | Generate categorized resource links + recommendations |
| Project Chat | Streaming Groq chat with project-context system prompt |
| Interview Prep | Live speech recognition, streaming interviewer, TTS playback, transcript panel, result scoring |
| Calendar | Registered hackathon timeline + schedule events + custom events |
| Auth | Sign up, sign in, sign out, protected routes, session persistence |
| Notifications | Fetch and mark-as-read notification center |

> [!TIP]
> Keyboard shortcuts in Interview Prep: `Ctrl+H` toggles history panel, `Ctrl+K` stops session.

---

## Architecture

```mermaid
flowchart TD
  U[User] --> FE[React SPA\nsrc/App.tsx]
  FE --> API[apiRequest helper\nsrc/lib/api.ts]
  API --> BE[External Backend API\nVITE_BACKEND_URL or Koyeb default]

  FE --> G1[Direct POST /generateidea\nKoyeb]
  FE --> G2[Direct POST /generatesysarch\nKoyeb]
  FE --> G3[Direct POST Groq Chat Completions\napi.groq.com]
  FE --> G4[Direct POST Inworld TTS\napi.inworld.ai]
  FE --> G5[Direct GET Learning Search\napi-point-search.vercel.app]

  BE --> DB[Supabase Postgres\nmigrations in /supabase/migrations]
```

### Frontend → API Layer → Business Logic → AI Providers → Storage

- **Frontend**: React routes/pages/components.
- **API Layer**: `src/lib/api.ts` (auth header injection + `/api` prefix).
- **Business Logic**: page-level orchestration (queries, mutations, generation actions).
- **AI Orchestration**: implemented client-side in pages/components (`GenerateIdeas`, `SavedIdeaDetail`, `ProjectAIChat`, `realtime-transcriber`, `InterviewHistoryPanel`).
- **Providers**: Groq (chat/text generation), Inworld (TTS), external Koyeb endpoints (`/generateidea`, `/generatesysarch`), plus search API for YouTube links.
- **Storage**: Supabase-backed API for app data (`hackathons`, `saved_ideas`, `notifications`, `registrations`, `custom events`).

---

## AI Pipeline

```mermaid
sequenceDiagram
  participant User
  participant UI as React UI
  participant Ctx as Context Builder
  participant Groq as Groq API
  participant TTS as Inworld TTS

  User->>UI: Ask question / interview response
  UI->>Ctx: Build prompt + project context + history
  Ctx->>Groq: chat/completions (qwen/qwen3-32b, stream)
  Groq-->>UI: token stream
  UI-->>User: render markdown response
  UI->>TTS: synthesize normalized AI text (interview mode)
  TTS-->>UI: audio stream
  UI-->>User: play voice + resume mic
```

---

## User Journey

```mermaid
flowchart TD
  A[Login/Signup] --> B[Dashboard]
  B --> C[Browse Hackathons]
  C --> D[Track Hackathon]
  C --> E[Hackathon Detail]
  E --> F[Generate Ideas]
  B --> G[Generate Ideas Wizard]
  F --> H[Bookmark Idea]
  G --> H
  H --> I[Saved Ideas]
  I --> J[Saved Idea Detail]
  J --> K[System Architecture]
  J --> L[Learning Resources]
  J --> M[Project Chat]
  J --> N[AI Interview Prep]
  B --> O[Event Calendar]
```

---

## Folder Structure

```text
/home/runner/work/hackvibe/hackvibe
├── src
│   ├── App.tsx
│   ├── main.tsx
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Hackathons.tsx
│   │   ├── HackathonDetail.tsx
│   │   ├── GenerateIdeas.tsx
│   │   ├── SavedIdeas.tsx
│   │   ├── SavedIdeaDetail.tsx
│   │   ├── EventCalendar.tsx
│   │   ├── Login.tsx
│   │   └── Signup.tsx
│   ├── components/
│   │   ├── layout/ (Sidebar, DashboardLayout)
│   │   ├── auth/ (ProtectedRoute, UserMenu)
│   │   ├── chat/ (ProjectAIChat)
│   │   ├── interview-prep/ (realtime-transcriber, InterviewHistoryPanel)
│   │   ├── system-architecture/ (ReactFlow renderer)
│   │   ├── learning-resources/
│   │   ├── calendar/
│   │   └── ui/ (shadcn-based UI primitives)
│   ├── contexts/ (AuthContext, ThemeContext)
│   ├── hooks/ (use-toast, use-unsaved-changes)
│   ├── lib/ (api.ts, utils.ts)
│   ├── data/ (demo architecture/resources)
│   └── integrations/supabase/ (generated client/types)
├── supabase/
│   ├── config.toml
│   └── migrations/*.sql
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig*.json
├── eslint.config.js
└── vercel.json
```

---

## Tech Stack

- **Frontend**: React 18, React Router, TanStack Query, TypeScript
- **UI**: Tailwind CSS, shadcn/ui, Radix UI, Lucide
- **Visualization**: Recharts, React Flow
- **Markdown/Code Rendering**: react-markdown, remark-gfm, rehype-raw, react-syntax-highlighter
- **AI**: Groq Chat Completions (`qwen/qwen3-32b`), Inworld TTS
- **Speech Input**: react-speech-recognition
- **Persistence**: External backend API + Supabase Postgres (schema in migrations)
- **Build/Tooling**: Vite, ESLint, SWC

---

## Backend Architecture

> [!WARNING]
> Backend source code is not present in this repository.

What is observable from frontend contracts:

- Base URL resolved from `VITE_BACKEND_URL` or default Koyeb URL.
- Requests are sent to `${BASE}/api/*` via `apiRequest`.
- Expected domain responsibilities:
  - auth (`/auth/*`)
  - hackathons (`/hackathons`)
  - registrations (`/registrations`)
  - saved ideas (`/saved-ideas`)
  - notifications (`/notifications`)
  - custom events (`/custom-events`)

---

## Frontend Architecture

```mermaid
graph TD
  App[App.tsx] --> Providers[QueryClient + ThemeProvider + AuthProvider]
  Providers --> Router[React Router]
  Router --> Dashboard[Dashboard]
  Router --> Hackathons[Hackathons]
  Router --> HackathonDetail[HackathonDetail]
  Router --> GenerateIdeas[GenerateIdeas]
  Router --> SavedIdeas[SavedIdeas]
  Router --> SavedIdeaDetail[SavedIdeaDetail]
  Router --> Calendar[EventCalendar]
  Router --> Login[Login]
  Router --> Signup[Signup]

  SavedIdeaDetail --> ProjectChat[ProjectAIChat]
  SavedIdeaDetail --> SysArch[SystemArchitecture]
  SavedIdeaDetail --> Learning[LearningResources]
  SavedIdeaDetail --> Interview[AIInterviewPrep]
  Interview --> RT[realtime-transcriber]
  RT --> Panel[InterviewHistoryPanel]
```

State patterns used:

- **Server state**: TanStack Query (`useQuery`, `useMutation`, cache invalidation).
- **Auth state**: `AuthContext` + localStorage session key.
- **UI state**: local component state + custom `use-unsaved-changes` guard.

---

## API Architecture

### API table (frontend-consumed)

| Endpoint Pattern | Method | Used In |
|---|---|---|
| `/auth/session` | GET | AuthContext session hydration |
| `/auth/sign-up` | POST | Signup flow |
| `/auth/sign-in` | POST | Login flow |
| `/auth/sign-out` | POST | UserMenu signout |
| `/hackathons` | GET | hackathon list + filtered IDs |
| `/hackathons/:id` | GET | hackathon detail |
| `/registrations` | GET | dashboard/calendar tracking |
| `/registrations/:id/status` | GET | hackathon tracking status |
| `/registrations/:id/toggle` | POST | track/untrack |
| `/saved-ideas` | GET/POST | list + bookmark |
| `/saved-ideas/:id` | DELETE | delete saved idea |
| `/saved-ideas/by-title/:title` | GET | saved idea detail |
| `/notifications?limit=n` | GET | dashboard + bell |
| `/notifications/:id/read` | PATCH | mark notification read |
| `/custom-events` | GET/POST | calendar custom events |

### Service communication

```mermaid
flowchart LR
  Dash[Dashboard] --> API
  Hack[Hackathons/HackathonDetail] --> API
  Save[Saved Ideas] --> API
  Cal[Calendar] --> API
  Auth[AuthContext] --> API
  API[lib/api.ts] --> Backend[/External /api backend/]
  Backend --> Supabase[(Supabase DB)]
```

---

## Authentication

- Protected routes use `ProtectedRoute`.
- Session stored in `localStorage` key: `hackvibe_auth_session`.
- `AuthContext` revalidates session via `/auth/session` at app bootstrap.
- All authenticated API calls include `Authorization: ******

```mermaid
sequenceDiagram
  participant User
  participant UI as Login/Signup UI
  participant Auth as AuthContext
  participant API as External /api/auth
  participant LS as localStorage

  User->>UI: Submit credentials
  UI->>Auth: signIn/signUp
  Auth->>API: POST /auth/sign-in or /auth/sign-up
  API-->>Auth: session + user
  Auth->>LS: persist session
  Auth-->>UI: authenticated state
  UI-->>User: protected routes unlocked
```

---

## AI Providers

| Provider | Usage | File Locations |
|---|---|---|
| Groq | Project chat streaming, interview conversation streaming, interview result JSON analysis, learning-resource generation | `ProjectAIChat.tsx`, `realtime-transcriber.tsx`, `InterviewHistoryPanel.tsx`, `SavedIdeaDetail.tsx` |
| Inworld TTS | Voice playback of interviewer responses | `realtime-transcriber.tsx` |
| External Koyeb endpoints | Idea generation + system architecture generation | `GenerateIdeas.tsx`, `HackathonDetail.tsx`, `SavedIdeaDetail.tsx` |

> [!IMPORTANT]
> Gemini usage is **not implemented** in this codebase.

---

## Context Engine

Project-specific context is injected into AI prompts using saved/generated idea data:

- title
- description
- problem solved
- core features
- tech stack
- APIs and bonus features

This context is used in:

- Project chat system prompt
- Interview interviewer system instruction
- Learning resources generation

---

## Prompt Pipeline

### AI Decision Flow

```mermaid
flowchart TD
  A[Receive Request] --> B[Identify Intent by feature entrypoint]
  B --> C[Load Context: projectData/messages/transcript]
  C --> D[Construct Prompt in component]
  D --> E[Choose Model: qwen/qwen3-32b]
  E --> F[Generate Response stream or JSON]
  F --> G[Parse/Render + optional TTS]
  G --> H[Return Result to user]
```

### Backend request lifecycle (example: save idea)

```mermaid
sequenceDiagram
  participant User
  participant Card as ProjectIdeaCard
  participant API as apiRequest
  participant BE as External Backend
  participant DB as Supabase

  User->>Card: Click Bookmark
  Card->>API: POST /saved-ideas
  API->>BE: /api/saved-ideas (******
  BE->>DB: insert saved_ideas row
  DB-->>BE: success
  BE-->>API: created
  API-->>Card: success
  Card-->>User: toast + cache invalidate
```

### Request trace (example: project chat)

User → `SavedIdeaDetail` tab → `ProjectAIChat` → project-aware system prompt + chat history → Groq `/chat/completions` stream → token parsing → markdown/code rendering in chat UI.

---

## Deployment

### Deployment architecture

```mermaid
graph TD
  Browser --> Frontend[Vercel-hosted SPA]
  Frontend --> API[External Express-like API\nKoyeb]
  API --> Groq[Groq API]
  Frontend --> Groq
  Frontend --> Inworld[Inworld TTS API]
  API --> Supabase[(Supabase Postgres)]
```

### Render Infrastructure

> [!NOTE]
> No Render config (`render.yaml` etc.) exists in this repository.
>
> Current observable infra:
> - frontend rewrite config in `vercel.json`
> - backend URL points to Koyeb
> - schema managed in Supabase migrations

---

## Installation

```bash
git clone <your-fork-or-repo-url>
cd hackvibe
npm ci
npm run dev
```

---

## Environment Variables

No `.env.example` is currently committed.

Observed variables from code:

| Variable | Purpose | Fallback in code |
|---|---|---|
| `VITE_BACKEND_URL` | Base URL for `/api` backend | `https://back-milena-api-point-871c15b3.koyeb.app` |
| `VITE_GROQ_API_KEY` | Groq API key for chat/generation | hardcoded fallback present |
| `VITE_INWORLD_TTS_KEY` | Inworld Basic auth key for TTS | hardcoded fallback present |

> [!WARNING]
> Hardcoded API credential fallbacks exist in source files and should be removed for production safety.

---

## Local Development

```bash
npm run dev     # Vite dev server (port 8080)
npm run lint    # ESLint
npm run build   # Production build
npm run preview # Preview build output
```

Vite dev proxy sends `/api/*` to `http://localhost:3000`.

---

## Production Deployment

- Build static assets with `npm run build`.
- Serve `dist/` via Vercel/static host.
- Ensure backend and AI env variables are configured in host environment.
- Ensure backend CORS/auth allows frontend origin.

---

## Project Workflow

```mermaid
graph TD
  A[Hackathon] --> B[Idea Generator]
  B --> C[Architecture]
  C --> D[Learning Resources]
  D --> E[Project Workspace]
  E --> F[AI Mentor Chat]
  F --> G[Interview Practice]
  G --> H[Submission Readiness]
```

---

## Roadmap

- [ ] Move AI calls behind backend (avoid client-side key exposure)
- [ ] Add backend repository/docs linkage
- [ ] Add `.env.example`
- [ ] Add test suite (unit + integration)
- [ ] Add role/team collaboration support

## Future Features

- Resume/project export
- Team workspaces
- More interview rubrics and benchmark modes
- Multi-model routing policies

---

## Contributing

<details>
<summary>Contribution checklist</summary>

1. Fork the repository
2. Create a feature branch
3. Run lint/build locally
4. Open a PR with clear change summary

</details>

---

## License

No license file is currently present in this repository.

## Credits

- Built with Vite + React + TypeScript + Tailwind + shadcn/ui
- Data layer modeled with Supabase migrations
- AI interactions powered by Groq and Inworld integrations

