// Client Component ensuring hard persistence across refreshes
'use client';
import { useEffect, useState } from 'react';
import { socket } from '@/lib/socketClient';

export default function DebateRoomClient({ debateId, currentUserId, localStream }) {
  const [isMuted, setIsMuted] = useState(false);
  const [timeLeft,setTimeLeft] = useState(300);

  useEffect(() => {
    // 1. Reconnection & Refresh State Sync
    socket.emit('request_room_state', { debateId, currentUserId }, (serverState) => {
      // If server says user's time is up or it's not their turn, lock audio track immediately
      if (serverState.currentSpeakerId !== currentUserId || serverState.timeLeft <= 0) {
        lockHardwareMicrophone(true);
      } else {
        setTimeLeft(serverState.timeLeft);
      }
    });

    // 2. Listen for turn switch and auto-mute execution
    socket.on('enforce_turn_switch', ({ expiredSpeakerId, nextSide }) => {
      if (expiredSpeakerId === currentUserId) {
        lockHardwareMicrophone(true);
        alert("Your 5-minute time has expired. Your microphone is locked.");
      }
    });

    socket.on('timer_tick', ({ timeLeft }) => {
      setTimeLeft(timeLeft);
    });

    return () => {
      socket.off('enforce_turn_switch');
      socket.off('timer_tick');
    };
  }, [debateId, currentUserId, localStream]);

  const lockHardwareMicrophone = (muteState: boolean) => {
    setIsMuted(muteState);
    if (localStream) {
      localStream.getAudioTracks().forEach((track: MediaStreamTrack) => {
        track.enabled = !muteState; // Hardware level cutoff
      });
    }
  };

  return (
    <div className="p-4 bg-slate-950 text-white">
      <div className="text-xl font-bold">Time Remaining: {Math.floor(timeLeft / 60)}:{timeLeft % 60 < 10 ? '0' : ''}{timeLeft % 60}</div>
      {isMuted && <div className="text-red-500 font-semibold">Microphone Locked / Muted by Server</div>}
    </div>
  );
}