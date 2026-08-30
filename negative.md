# NEGATIVE.MD: Strict Guardrails and Prohibitions for AI Agents

## 1. Zero Tolerance for Hallucination & Guesswork
- **Do not invent APIs or SDK methods:** If you are unsure of the exact syntax for LiveKit, Socket.io, Prisma, or OpenAI SDKs, you must check documentation patterns or write type-safe stubs rather than guessing parameter names.
- **Do not mock critical backend logic:** Do not substitute core functional requirements (such as the server-authoritative timer, hardware auto-mute, or AI judge API call) with dummy placeholder returns like `setTimeout` or hardcoded static values. Every system contract specified in the architecture must be fully implemented.
- **Do not invent database schemas:** Strictly adhere to the fields defined in `schema.prisma`. Do not add unapproved columns, models, or relations without updating the schema file first.

## 2. Timer & WebRTC Integrity Restrictions
- **Never rely on client-side timers for authoritative enforcement:** The countdown timer must **never** be driven purely by a local browser `setInterval`. All time synchronization and expiration triggers must originate from the server socket interval loop.
- **Never bypass hardware audio control:** When the `force_mute` WebSocket event fires, the agent must not rely on UI-only state changes (like muting an icon in React state). It must programmatically target the local media track (`stream.getAudioTracks()[0].enabled = false`).

## 3. Code Quality & Formatting Rules
- **Do not leave unhandled asynchronous errors:** Every Prisma database query, REST endpoint handler, and WebSocket listener must include proper error handling (`try/catch` blocks) and return appropriate HTTP status codes (`400`, `401`, `404`, `500`).
- **Do not write placeholder comments instead of logic:** Avoid blocks containing `// TODO: implement logic here`. If a task is assigned, write the complete, functional implementation code.
- **Do not hardcode sensitive secrets:** Never hardcode API keys, database URLs, or OpenAI secret tokens directly into source files. Always use environment variables (`process.env.DATABASE_URL`, `process.env.OPENAI_API_KEY`, etc.).