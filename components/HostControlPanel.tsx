'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { socket } from '@/lib/socketClient';
import { Play, Pause, SkipForward, ShieldAlert, Mic } from 'lucide-react';

export default function HostControlPanel({ debateId, isHost, targetUserId }: { debateId: string, isHost: boolean, targetUserId: string }) {
  const [isPaused, setIsPaused] = useState(false);

  if (!isHost) return null; // Only render for the creator/host

  const handleSkipTurn = () => {
    socket.emit('host_override_skip', { debateId });
  };

  const handleTogglePause = () => {
    const newPauseState = !isPaused;
    setIsPaused(newPauseState);
    socket.emit('host_override_pause', { debateId, pause: newPauseState });
  };

  const handleManualUnmute = () => {
    socket.emit('host_override_unmute', { debateId, userId: targetUserId });
  };

  return (
    <div className="bg-slate-900/90 border border-amber-500/40 p-4 rounded-xl flex flex-wrap items-center gap-3 shadow-lg backdrop-blur-md">
      <div className="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5 font-mono">
        <ShieldAlert className="w-4 h-4 text-amber-400" /> Host Controls
      </div>
      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleTogglePause}
          className="bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
        >
          {isPaused ? <Play className="w-3.5 h-3.5 mr-1 text-cyan-400" /> : <Pause className="w-3.5 h-3.5 mr-1 text-amber-400" />}
          {isPaused ? 'Resume Timer' : 'Pause Timer'}
        </Button>

        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleSkipTurn}
          className="bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
        >
          <SkipForward className="w-3.5 h-3.5 mr-1 text-indigo-400" /> Skip Turn
        </Button>

        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleManualUnmute}
          className="bg-amber-950/40 text-amber-300 border-amber-800/50 hover:bg-amber-900/50"
        >
          <Mic className="w-3.5 h-3.5 mr-1" /> Force Unmute
        </Button>
      </div>
    </div>
  );
}
