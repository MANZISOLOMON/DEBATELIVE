# Core Logic & Implementation Guide: Timer & Auto-Mute

## 1. Architecture Overview for Real-Time Sync
To prevent clients from tampering with the countdown clock (e.g., refreshing the page or altering local JavaScript state), the timer **must be server-authoritative**. 

- **The Server** (Node.js / Socket.io backend) tracks the active speaker's start time and remaining duration (`300` seconds).
- **The Client** renders the countdown received via WebSocket ticks and listens for the `FORCE_MUTE` event.

---

## 2. Backend Socket Server Logic (Timer Loop)

When a debate speaker's turn starts, the server initiates an interval tracker:

```javascript
// Server-side snippet (Node.js / Socket.io)
let debateTimers = {};

io.on('connection', (socket) => {
  socket.on('start_speaker_timer', ({ debateId, speakerId }) => {
    // 5 minutes = 300 seconds
    let timeLeft = 300; 

    if (debateTimers[debateId]) {
      clearInterval(debateTimers[debateId].interval);
    }

    debateTimers[debateId] = {
      speakerId,
      interval: setInterval(() => {
        timeLeft -= 1;
        
        // Broadcast remaining time to all clients in the room
        io.to(debateId).emit('timer_tick', { speakerId, timeLeft });

        if (timeLeft <= 0) {
          clearInterval(debateTimers[debateId].interval);
          // Command specific client to drop audio track
          io.to(debateId).emit('force_mute', { speakerId });
        }
      }, 1000)
    };
  });
});