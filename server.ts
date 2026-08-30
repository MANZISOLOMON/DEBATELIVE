import { createServer } from 'http';
import { Server, Socket } from 'socket.io';

interface RoomState {
  debateId: string;
  currentSpeakerId: string | null;
  currentSide: 'PROPOSER' | 'OPPOSER' | null;
  timeLeft: number;
  isPaused: boolean;
  status: 'PENDING' | 'LIVE' | 'COMPLETED';
  participants: Map<string, { socketId: string; userId: string; username: string; side: 'PROPOSER' | 'OPPOSER' }>;
  interval?: NodeJS.Timeout;
}

const PORT = process.env.SOCKET_PORT || 3001;
const httpServer = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify({ status: 'DebateLive Socket Server Running', port: PORT }));
});

const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const debateRooms = new Map<string, RoomState>();

function getOrCreateRoom(debateId: string): RoomState {
  if (!debateRooms.has(debateId)) {
    debateRooms.set(debateId, {
      debateId,
      currentSpeakerId: null,
      currentSide: null,
      timeLeft: 300, // 5:00 minutes
      isPaused: false,
      status: 'PENDING',
      participants: new Map(),
    });
  }
  return debateRooms.get(debateId)!;
}

io.on('connection', (socket: Socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // 1. Join Room
  socket.on('join_room', ({ debateId, userId, username, side }) => {
    socket.join(debateId);
    const room = getOrCreateRoom(debateId);

    room.participants.set(userId, {
      socketId: socket.id,
      userId,
      username: username || `User_${userId.slice(0, 4)}`,
      side: side || 'PROPOSER',
    });

    // Notify room of roster update
    const roster = Array.from(room.participants.values());
    io.to(debateId).emit('room_roster_update', { participants: roster });

    // Send current timer snapshot to joining user
    socket.emit('room_state_snapshot', {
      currentSpeakerId: room.currentSpeakerId,
      currentSide: room.currentSide,
      timeLeft: room.timeLeft,
      isPaused: room.isPaused,
      status: room.status,
    });

    console.log(`User ${userId} joined room ${debateId} as ${side}`);
  });

  // 2. Request Room State Callback
  socket.on('request_room_state', ({ debateId, currentUserId }, callback) => {
    const room = getOrCreateRoom(debateId);
    const state = {
      currentSpeakerId: room.currentSpeakerId,
      currentSide: room.currentSide,
      timeLeft: room.timeLeft,
      isPaused: room.isPaused,
      status: room.status,
    };
    if (typeof callback === 'function') {
      callback(state);
    }
  });

  // 3. Start Speaker Timer (Server-authoritative 300s ticker)
  socket.on('start_speaker_timer', ({ debateId, speakerId, side, duration = 300 }) => {
    const room = getOrCreateRoom(debateId);

    if (room.interval) {
      clearInterval(room.interval);
    }

    room.currentSpeakerId = speakerId;
    room.currentSide = side;
    room.timeLeft = duration;
    room.isPaused = false;
    room.status = 'LIVE';

    io.to(debateId).emit('turn_started', {
      speakerId,
      side,
      timeLeft: room.timeLeft,
    });

    room.interval = setInterval(() => {
      if (room.isPaused) return;

      room.timeLeft -= 1;

      // Broadcast tick to all room participants
      io.to(debateId).emit('timer_tick', {
        speakerId: room.currentSpeakerId,
        side: room.currentSide,
        timeLeft: room.timeLeft,
      });

      // Strict 5-minute timeout trigger (00:00)
      if (room.timeLeft <= 0) {
        clearInterval(room.interval);
        room.interval = undefined;

        console.log(`[FORCE_MUTE] Speaker ${room.currentSpeakerId} hit 00:00 in debate ${debateId}`);

        // Command specific client to drop audio track hard
        io.to(debateId).emit('force_mute', {
          speakerId: room.currentSpeakerId,
        });

        // Broadcast turn switch notification
        const nextSide = room.currentSide === 'PROPOSER' ? 'OPPOSER' : 'PROPOSER';
        io.to(debateId).emit('enforce_turn_switch', {
          expiredSpeakerId: room.currentSpeakerId,
          nextSide,
          debateId,
        });
      }
    }, 1000);
  });

  // 4. Host Override: Pause / Resume Timer
  socket.on('host_override_pause', ({ debateId, pause }) => {
    const room = getOrCreateRoom(debateId);
    room.isPaused = pause;
    io.to(debateId).emit('timer_pause_toggled', { isPaused: pause });
  });

  // 5. Host Override: Skip Turn
  socket.on('host_override_skip', ({ debateId }) => {
    const room = getOrCreateRoom(debateId);
    if (room.interval) {
      clearInterval(room.interval);
      room.interval = undefined;
    }
    const currentSpeakerId = room.currentSpeakerId;
    const nextSide = room.currentSide === 'PROPOSER' ? 'OPPOSER' : 'PROPOSER';

    io.to(debateId).emit('force_mute', { speakerId: currentSpeakerId });
    io.to(debateId).emit('enforce_turn_switch', {
      expiredSpeakerId: currentSpeakerId,
      nextSide,
      debateId,
    });
  });

  // 6. Host Override: Manual Unmute
  socket.on('host_override_unmute', ({ debateId, userId }) => {
    io.to(debateId).emit('force_unmute', { userId });
  });

  // 7. Live Transcript Segment Ingestion & Broadcast
  socket.on('send_transcript_segment', (payload) => {
    // payload: { debateId, speakerId, side, text, timestamp }
    io.to(payload.debateId).emit('new_transcript_segment', payload);
  });

  // 8. Conclude Debate Event
  socket.on('conclude_debate', ({ debateId }) => {
    const room = getOrCreateRoom(debateId);
    if (room.interval) {
      clearInterval(room.interval);
      room.interval = undefined;
    }
    room.status = 'COMPLETED';
    io.to(debateId).emit('debate_concluded', { debateId });
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`⚡ DebateLive Socket.io Server running on port ${PORT}`);
});
