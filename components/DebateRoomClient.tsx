'use client';
import { useEffect, useState, useRef } from 'react';
import { socket } from '@/lib/socketClient';
import { Mic, MicOff, Clock, ShieldCheck, AlertCircle } from 'lucide-react';
import { formatTime } from '@/lib/utils';

interface DebateRoomClientProps {
  debateId: string;
  currentUserId: string;
  speakerId: string;
  side: 'PROPOSER' | 'OPPOSER';
  localStream?: MediaStream | null;
  onTimerTick?: (timeLeft: number) => void;
  onTurnEnd?: () => void;
}

export default function DebateRoomClient({
  debateId,
  currentUserId,
  speakerId,
  side,
  localStream,
  onTimerTick,
  onTurnEnd
}: DebateRoomClientProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 05:00
  const [isMyTurn, setIsMyTurn] = useState(speakerId === currentUserId);
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(speakerId);

  const localStreamRef = useRef<MediaStream | null>(localStream || null);

  useEffect(() => {
    localStreamRef.current = localStream || null;
  }, [localStream]);

  // Lock or unlock hardware audio track
  const lockHardwareMicrophone = (muteState: boolean) => {
    setIsMuted(muteState);
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((track: MediaStreamTrack) => {
        track.enabled = !muteState; // Hardware level cutoff
      });
      console.log(`[HARDWARE_MIC_LOCK] Audio tracks enabled set to: ${!muteState}`);
    }
  };

  useEffect(() => {
    // 1. Request room state upon mount/reconnect
    socket.emit('request_room_state', { debateId, currentUserId }, (serverState: any) => {
      if (serverState) {
        setTimeLeft(serverState.timeLeft ?? 300);
        setActiveSpeaker(serverState.currentSpeakerId);
        const myTurn = serverState.currentSpeakerId === currentUserId;
        setIsMyTurn(myTurn);
        if (!myTurn || serverState.timeLeft <= 0) {
          lockHardwareMicrophone(true);
        }
      }
    });

    // 2. Timer tick listener
    socket.on('timer_tick', ({ speakerId: activeId, timeLeft: newTimeLeft }: any) => {
      setTimeLeft(newTimeLeft);
      if (onTimerTick) onTimerTick(newTimeLeft);
    });

    // 3. Strict 5-minute timeout / force_mute trigger
    socket.on('force_mute', ({ speakerId: expiredSpeakerId }: any) => {
      if (expiredSpeakerId === currentUserId) {
        lockHardwareMicrophone(true);
        console.warn(`[STRICT_TIMEKEEPER] Speaker 5-min duration expired. Microphones hard-muted.`);
      }
    });

    // 4. Force unmute override from host
    socket.on('force_unmute', ({ userId }: any) => {
      if (userId === currentUserId) {
        lockHardwareMicrophone(false);
      }
    });

    // 5. Turn switch listener
    socket.on('enforce_turn_switch', ({ expiredSpeakerId, nextSide }: any) => {
      if (expiredSpeakerId === currentUserId) {
        lockHardwareMicrophone(true);
      }
      if (onTurnEnd) onTurnEnd();
    });

    socket.on('turn_started', ({ speakerId: newSpeakerId }: any) => {
      setActiveSpeaker(newSpeakerId);
      const myTurn = newSpeakerId === currentUserId;
      setIsMyTurn(myTurn);
      if (myTurn) {
        lockHardwareMicrophone(false);
      } else {
        lockHardwareMicrophone(true);
      }
    });

    return () => {
      socket.off('timer_tick');
      socket.off('force_mute');
      socket.off('force_unmute');
      socket.off('enforce_turn_switch');
      socket.off('turn_started');
    };
  }, [debateId, currentUserId, onTimerTick, onTurnEnd]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-md">
      {/* Speaker & Side Indicator */}
      <div className="flex items-center gap-3">
        <div className={`px-3 py-1 rounded-full border text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 ${
          side === 'PROPOSER' 
            ? 'bg-cyan-950/80 text-cyan-400 border-cyan-700/60 shadow-cyan'
            : 'bg-indigo-950/80 text-indigo-300 border-indigo-700/60 shadow-indigoGlow'
        }`}>
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
          {side} SPEAKER TURN
        </div>

        {isMyTurn ? (
          <span className="text-xs bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-md flex items-center gap-1 font-mono">
            <ShieldCheck className="w-3.5 h-3.5" /> Your Turn Active
          </span>
        ) : (
          <span className="text-xs bg-slate-950 text-slate-400 border border-slate-800 px-2 py-0.5 rounded-md font-mono">
            Listening Mode
          </span>
        )}
      </div>

      {/* Countdown Clock Display */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-lg border border-slate-800 font-mono text-2xl font-black text-white shadow-inner">
          <Clock className={`w-5 h-5 ${timeLeft <= 30 ? 'text-red-500 animate-bounce' : 'text-cyan-400'}`} />
          <span className={timeLeft <= 30 ? 'text-red-400' : 'text-cyan-400'}>
            {formatTime(timeLeft)}
          </span>
        </div>

        {/* Mic Hardware Status Pill */}
        <div className={`px-3 py-2 rounded-lg border flex items-center gap-2 text-xs font-mono font-semibold ${
          isMuted
            ? 'bg-red-950/60 text-red-400 border-red-800/60'
            : 'bg-emerald-950/60 text-emerald-400 border-emerald-800/60'
        }`}>
          {isMuted ? (
            <>
              <MicOff className="w-4 h-4 text-red-400" />
              <span>Mic Locked</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Mic Live</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
