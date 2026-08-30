# Master Initialization Prompt for Google Antigravity Subagents

## 1. Context & Objective
You are leading an autonomous software engineering team inside Google Antigravity. Your objective is to build a fully functional, production-ready version of **DebateLive**—an online video conferencing debating platform featuring real-time WebRTC streams, server-authoritative timers, auto-mute hardware controls, audio transcript logging, and an AI-powered judging engine.

## 2. Input Documents Available in Workspace
Please read and parse the following documents located in the workspace root before writing any code:
1. `PRD.md` — Product requirements, user flows, and module definitions.
2. `schema.prisma` — Complete database schema for PostgreSQL.
3. `api-spec.md` — Contract for REST endpoints and JSON payloads.
4. `timer-webrtc-logic.md` — Logic guidelines for WebSocket timer loops and WebRTC `stream.getAudioTracks()[0].enabled` client-side auto-muting.

## 3. Execution Plan for Subagents

### Phase 1: Environment & Schema Setup (Research / Database Subagent)
- Initialize a Next.js (App Router) project with Tailwind CSS and Shadcn UI.
- Install necessary dependencies (`@prisma/client`, `prisma`, `socket.io`, `socket.io-client`, `livekit-client`, `openai`).
- Apply the `schema.prisma` configuration to the target PostgreSQL environment and run an initial client generation.

### Phase 2: Backend Routing & WebSockets (Backend Subagent)
- Implement REST API endpoints matching `api-spec.md` under `app/api/`:
  - `/motions` (GET, POST)
  - `/debates` (POST)
  - `/debates/[id]` (GET)
  - `/debates/[id]/transcript` (POST)
  - `/debates/[id]/judge` (POST - integrating OpenAI GPT-4o JSON structured response rubric).
- Set up the Socket.io server to handle room connection events, interval ticker loops (`timer_tick`), and the strict 5-minute timeout trigger (`force_mute`).

### Phase 3: Frontend & Video/Audio Integration (Frontend Subagent)
- Build the motion selection dashboard and room-joining pages.
- Integrate the LiveKit/WebRTC video grid component.
- Implement the client-side socket listeners to handle real-time countdown display and programmatic hardware mic disabling (`audioTrack.enabled = false`) upon expiration.
- Build the post-debate results screen displaying the AI Judge's scorecard and winner announcement.

### Phase 4: Automated Testing & Verification (Browser / QA Subagent)
- Launch the application locally on `localhost:3000`.
- Simulate multi-user browser contexts to test real-time room synchronization, countdown rendering, and automated grading outputs.