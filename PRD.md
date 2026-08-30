# Product Requirements Document (PRD): DebateLive - AI-Powered Video Conferencing Debating Platform

## 1. Executive Summary
DebateLive is a real-time web application designed for competitive debaters and speech enthusiasts. It hosts 2-sided structured debates (Proposers vs. Opposers) via WebRTC video, tracks strict speaking durations with server-authoritative timers and auto-mutes, records transcript logs, and automatically judges the debate using an LLM rubric.

## 2. Tech Stack Specification
- **Framework:** Next.js (React) with App Router
- **Styling:** Tailwind CSS & Shadcn UI components
- **Database & ORM:** PostgreSQL (via Supabase/Neon) with Prisma ORM
- **Real-time / Video:** LiveKit React SDK & Socket.io for timer synchronization
- **AI / Audio Processing:** OpenAI GPT-4o API for automated scorecard adjudication

## 3. Core Modules & User Flows

### Module A: Motion Management & Room Creation
- Users can view a list of community-proposed debate motions or write a new one.
- Creating a debate generates a unique room link and assigns creator status.
- Participants choose their side (`PROPOSER` or `OPPOSER`) prior to joining the room.

### Module B: Video Stage & Strict Timekeeper
- Video streams layout featuring a grid layout for active speakers.
- A **server-authoritative countdown timer** initialized to 5:00 minutes (`05:00`) for the active speaker.
- **Auto-Mute Execution:** When the countdown reaches `00:00`, a WebSocket event fires a client command targeting the MediaStream API (`stream.getAudioTracks()[0].enabled = false`) to hard-mute the speaker's microphone.

### Module C: Speech Transcript Logger
- Audio output streams are captured and processed into text data arrays mapped directly to `speakerId`, `side`, and absolute room `timestamp`.

### Module D: AI Judge Adjudication Engine
- Once all speaking rounds conclude, a trigger endpoint compiles the dialogue text transcript.
- Sends payload to OpenAI GPT-4o using a strict scoring rubric evaluating:
  1. **Argument Logic & Consistency** (40%)
  2. **Rebuttal & Clash Quality** (40%)
  3. **Evidence & Delivery Form** (20%)
- Generates a final JSON output declaring the winner (`PROPOSER` or `OPPOSER`) with line-item reasoning.

## 4. Non-Functional Requirements
- **Latency:** WebRTC video connection latency under 300ms.
- **Reliability:** Graceful handling of unexpected socket drops or page refreshes mid-debate.