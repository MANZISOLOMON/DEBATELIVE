'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Shield, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Motion {
  id: string;
  title: string;
  category: string;
}

function CreateDebateInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMotionId = searchParams.get('motionId');

  const [motions, setMotions] = useState<Motion[]>([]);
  const [selectedMotionId, setSelectedMotionId] = useState<string>(initialMotionId || '');
  const [side, setSide] = useState<'PROPOSER' | 'OPPOSER'>('PROPOSER');
  const [loading, setLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // Auth guard — redirect to /auth if not logged in
  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (!data.user) {
          router.push('/auth?redirect=/debates/create');
        } else {
          setCurrentUserId(data.user.id);
        }
      })
      .catch(() => router.push('/auth?redirect=/debates/create'));
  }, []);

  useEffect(() => {
    fetch('/api/motions')
      .then(res => res.json())
      .then(data => {
        setMotions(data);
        if (!selectedMotionId && data.length > 0) {
          setSelectedMotionId(data[0].id);
        }
      });
  }, []);

  const handleLaunchDebate = async () => {
    if (!selectedMotionId) return;
    try {
      setLoading(true);
      const res = await fetch('/api/debates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motionId: selectedMotionId, side, userId: currentUserId || undefined })
      });
      if (res.ok) {
        const debate = await res.json();
        router.push(`/debates/${debate.id}`);
      }
    } catch (err) {
      console.error('Failed to create debate room:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentMotion = motions.find(m => m.id === selectedMotionId);

  return (
    <div className="min-h-screen bg-cyber-bg p-6 md:p-12 flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-8 shadow-2xl backdrop-blur-md">
        
        <div className="space-y-2 border-b border-slate-800 pb-6">
          <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs">
            <Shield className="w-4 h-4" /> Room Setup & Side Selection
          </div>
          <h1 className="text-3xl font-black text-white">Initialize Debate Stage</h1>
          <p className="text-slate-400 text-sm">
            Select your motion resolution and declare your stance before entering the WebRTC video room.
          </p>
        </div>

        {/* Motion Selector */}
        <div className="space-y-3">
          <label className="block text-xs font-mono uppercase text-slate-300 font-bold">1. Select Debate Motion</label>
          <select
            value={selectedMotionId}
            onChange={(e) => setSelectedMotionId(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-white font-sans focus:outline-none focus:ring-2 focus:ring-cyan-400"
          >
            {motions.map(m => (
              <option key={m.id} value={m.id}>
                [{m.category}] {m.title}
              </option>
            ))}
          </select>
        </div>

        {/* Selected Motion Highlight Card */}
        {currentMotion && (
          <div className="bg-slate-950 border border-cyan-500/30 p-4 rounded-xl space-y-1">
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
              {currentMotion.category}
            </span>
            <p className="text-sm font-bold text-white pt-1">"{currentMotion.title}"</p>
          </div>
        )}

        {/* Side Selection Grid */}
        <div className="space-y-3">
          <label className="block text-xs font-mono uppercase text-slate-300 font-bold">2. Declare Your Stance</label>
          <div className="grid grid-cols-2 gap-4">
            
            {/* Proposer Option */}
            <div
              onClick={() => setSide('PROPOSER')}
              className={`cursor-pointer rounded-xl p-5 border text-center space-y-2 transition-all ${
                side === 'PROPOSER'
                  ? 'bg-cyan-950/40 border-cyan-400 shadow-cyan text-white ring-2 ring-cyan-500/30'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="text-sm font-black font-mono tracking-wider text-cyan-400 uppercase">PROPOSER</div>
              <p className="text-xs text-slate-400">Defend the motion statement & present structural framework.</p>
              {side === 'PROPOSER' && <CheckCircle2 className="w-5 h-5 text-cyan-400 mx-auto pt-1" />}
            </div>

            {/* Opposer Option */}
            <div
              onClick={() => setSide('OPPOSER')}
              className={`cursor-pointer rounded-xl p-5 border text-center space-y-2 transition-all ${
                side === 'OPPOSER'
                  ? 'bg-indigo-950/40 border-indigo-400 shadow-indigoGlow text-white ring-2 ring-indigo-500/30'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="text-sm font-black font-mono tracking-wider text-indigo-300 uppercase">OPPOSER</div>
              <p className="text-xs text-slate-400">Challenge arguments, raise clash points & offer rebuttal.</p>
              {side === 'OPPOSER' && <CheckCircle2 className="w-5 h-5 text-indigo-400 mx-auto pt-1" />}
            </div>

          </div>
        </div>

        {/* Launch Button */}
        <Button
          onClick={handleLaunchDebate}
          disabled={loading}
          size="lg"
          className="w-full bg-cyan-400 text-slate-950 hover:bg-cyan-300 font-black text-base shadow-cyanGlow"
        >
          {loading ? 'Initializing Stage...' : (
            <span className="flex items-center justify-center gap-2">
              Launch Debate Room & Challenge <ArrowRight className="w-5 h-5" />
            </span>
          )}
        </Button>

      </div>
    </div>
  );
}

export default function CreateDebatePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-cyber-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    }>
      <CreateDebateInner />
    </Suspense>
  );
}

