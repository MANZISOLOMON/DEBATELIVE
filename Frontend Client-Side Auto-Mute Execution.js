// Frontend snippet (React / Next.js Client Component)
import { useEffect } from 'react';
import { socket } from '@/lib/socketClient';

export default function DebateRoomClient({ currentUserId, localStream }) {
  useEffect(() => {
    // Listen for server-authoritative tick updates
    socket.on('timer_tick', ({ speakerId, timeLeft }) => {
      // Update UI countdown state (e.g., format 300s into 05:00)
      updateTimerDisplay(timeLeft);
    });

    // Listen for the strict 5-minute expiration command
    socket.on('force_mute', ({ speakerId }) => {
      if (speakerId === currentUserId && localStream) {
        const audioTrack = localStream.getAudioTracks()[0];
        if (audioTrack) {
          audioTrack.enabled = false; // Hard-mute hardware input
          alert("Your 5-minute speaking duration has expired. Your microphone has been muted.");
        }
      }
    });

    return () => {
      socket.off('timer_tick');
      socket.off('force_mute');
    };
  }, [currentUserId, localStream]);

  return (
    <div>
      {/* Video & Controls Layout */}
    </div>
  );
}