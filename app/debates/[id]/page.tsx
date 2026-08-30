'use client';

import { useState, useEffect, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import DebateRoomClient from '@/components/DebateRoomClient';
import HostControlPanel from '@/components/HostControlPanel';
import ShareLinkBox from '@/components/ShareLinkBox';
import { socket } from '@/lib/socketClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Video, VideoOff, Mic, MicOff, Send, Award, Play, Pause, 
  SkipForward, ShieldAlert, Sparkles, User, Users, CheckCircle2, MessageSquare
} from 'lucide-react';

interface Participant {
  id: string;
  userId: string;
  side: 'PROPOSER' | 'OPPOSER';
  user: {
    id: string;
    username: string;
  };
}

interface TranscriptSegment {
  id?: string;
  speakerId: string;
  side: 'PROPOSER' | 'OPPOSER';
  text: string;
  timestamp: number;
  speaker?: { username: string };
}

export default function DebateRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const debateId = resolvedParams.id;
  const router = useRouter();

  const [debate, setDebate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [mySide, setMySide] = useState<'PROPOSER' | 'OPPOSER'>('PROPOSER');
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [currentUsername, setCurrentUsername] = useState<string>('');
  const [activeSpeakerId, setActiveSpeakerId] = useState<string>('');
  const [activeSide, setActiveSide] = useState<'PROPOSER' | 'OPPOSER'>('PROPOSER');

  // Video / Audio Stream states
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);

  // Transcripts
  const [transcripts, setTranscripts] = useState<TranscriptSegment[]>([]);
  const [newSpeechText, setNewSpeechText] = useState('');
  const [isSubmittingSpeech, setIsSubmittingSpeech] = useState(false);

  // Timekeeper state
  const [timeLeft, setTimeLeft] = useState(300);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  // Step 1: Check auth — redirect to /auth if not logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!data.user) {
          router.push(`/auth?redirect=/debates/${debateId}`);
          return;
        }
        setCurrentUserId(data.user.id);
        setCurrentUsername(data.user.username);
        setAuthChecked(true);
      } catch (err) {
        router.push(`/auth?redirect=/debates/${debateId}`);
      }
    };
    checkAuth();
  }, [debateId]);

  // Step 2: Once auth is confirmed, fetch debate data and join socket room
  useEffect(() => {
    if (!authChecked || !currentUserId) return;

    fetchDebateData();
    initMediaDevice();

    socket.emit('join_room', {
      debateId,
      userId: currentUserId,
      username: currentUsername,
      side: mySide
    });

    socket.on('new_transcript_segment', (segment: TranscriptSegment) => {
      setTranscripts(prev => [...prev, segment]);
    });

    socket.on('debate_concluded', () => {
      router.push(`/debates/${debateId}/results`);
    });

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(t => t.stop());
      }
      socket.off('new_transcript_segment');
      socket.off('debate_concluded');
    };
  }, [debateId, authChecked, currentUserId]);

  const fetchDebateData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/debates/${debateId}`);
      if (res.ok) {
        const data = await res.json();
        setDebate(data);
        if (data.participants && data.participants.length > 0) {
          const myParticipant = data.participants.find((p: any) => p.userId === currentUserId);
          if (myParticipant) setMySide(myParticipant.side);
          setActiveSpeakerId(data.participants[0]?.userId || currentUserId);
        }
        if (data.transcripts) {
          setTranscripts(data.transcripts);
        }
      }
    } catch (err) {
      console.error('Failed to load debate:', err);
    } finally {
      setLoading(false);
    }
  };

  const initMediaDevice = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setLocalStream(stream);
        setCameraActive(true);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      }
    } catch (err) {
      console.warn('Camera/Microphone access not granted or unavailable, fallback stream mode initialized:', err);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const vTrack = localStream.getVideoTracks()[0];
      if (vTrack) {
        vTrack.enabled = !videoEnabled;
        setVideoEnabled(!videoEnabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const aTrack = localStream.getAudioTracks()[0];
      if (aTrack) {
        aTrack.enabled = !audioEnabled;
        setAudioEnabled(!audioEnabled);
      }
    }
  };

  const handleStartTurn = () => {
    socket.emit('start_speaker_timer', {
      debateId,
      speakerId: currentUserId,
      side: mySide,
      duration: 300
    });
  };

  const handleSendSpeechTranscript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpeechText.trim()) return;

    try {
      setIsSubmittingSpeech(true);
      const timestamp = 300 - timeLeft;

      const payload = {
        speakerId: currentUserId,
        side: mySide,
        text: newSpeechText,
        timestamp
      };

      const res = await fetch(`/api/debates/${debateId}/transcript`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const saved = await res.json();
        socket.emit('send_transcript_segment', {
          ...saved,
          debateId
        });
        setNewSpeechText('');
      }
    } catch (err) {
      console.error('Error logging transcript:', err);
    } finally {
      setIsSubmittingSpeech(false);
    }
  };

  const handleConcludeDebate = async () => {
    socket.emit('conclude_debate', { debateId });
    router.push(`/debates/${debateId}/results`);
  };

  const handleJoinSide = async (selectedSide: 'PROPOSER' | 'OPPOSER') => {
    try {
      const res = await fetch(`/api/debates/${debateId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserId,
          username: currentUsername,
          side: selectedSide
        })
      });
      if (res.ok) {
        setMySide(selectedSide);
        fetchDebateData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!authChecked || loading) {
    return (
      <div className="min-h-screen bg-cyber-bg flex flex-col items-center justify-center text-white space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
        <p className="text-slate-400 font-mono text-sm">
          {!authChecked ? 'Verifying Session...' : 'Initializing WebRTC Debate Stage...'}
        </p>
      </div>
    );
  }

  const proposerParticipant = debate?.participants?.find((p: any) => p.side === 'PROPOSER');
  const opposerParticipant = debate?.participants?.find((p: any) => p.side === 'OPPOSER');

  return (
    <div className="min-h-screen bg-cyber-bg text-slate-100 p-4 md:p-6 flex flex-col space-y-6">
      
      {/* Top Header Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold">
              {debate?.motion?.category || 'Debate Stage'}
            </span>
            <span className="text-xs font-mono text-slate-400">ID: {debateId.slice(0, 8)}</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-white leading-tight">
            "{debate?.motion?.title}"
          </h1>
        </div>

        {/* Action Controls & Finish Trigger */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleStartTurn}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-mono text-xs shadow-cyan"
          >
            <Play className="w-3.5 h-3.5 mr-1" /> Start My 5:00 Turn
          </Button>

          <Button
            onClick={handleConcludeDebate}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold font-mono text-xs shadow-indigoGlow"
          >
            <Award className="w-3.5 h-3.5 mr-1" /> Conclude & Judge Debate
          </Button>
        </div>
      </div>

      {/* Server Authoritative Timekeeper Header Bar */}
      <DebateRoomClient
        debateId={debateId}
        currentUserId={currentUserId}
        speakerId={activeSpeakerId}
        side={mySide}
        localStream={localStream}
        onTimerTick={(t) => setTimeLeft(t)}
      />

      {/* Host Controls Section */}
      <HostControlPanel
        debateId={debateId}
        isHost={true}
        targetUserId={currentUserId}
      />

      {/* Main 2-Sided WebRTC Video Stage Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Proposer Video Stream */}
        <div className="lg:col-span-6 space-y-4">
          <div className={`relative bg-slate-900 border rounded-2xl overflow-hidden aspect-video shadow-xl transition-all ${
            activeSide === 'PROPOSER' ? 'border-cyan-400 shadow-cyanGlow ring-2 ring-cyan-500/20' : 'border-slate-800'
          }`}>
            {cameraActive && mySide === 'PROPOSER' ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-500 p-6 space-y-3">
                <div className="w-20 h-20 rounded-full bg-cyan-950/40 border border-cyan-800/40 flex items-center justify-center text-cyan-400 text-2xl font-bold font-mono">
                  {proposerParticipant?.user?.username?.charAt(0) || 'P'}
                </div>
                <span className="font-mono text-sm text-slate-300">
                  {proposerParticipant?.user?.username || 'Proposer Speaker'}
                </span>
                <span className="text-xs text-slate-500 font-mono">WebRTC Video Active</span>
              </div>
            )}

            {/* Video overlay badges */}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="bg-cyan-950/90 text-cyan-400 border border-cyan-700/80 px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase shadow-cyan">
                PROPOSER SIDE
              </span>
              {activeSide === 'PROPOSER' && (
                <span className="bg-emerald-950/90 text-emerald-400 border border-emerald-700 px-2.5 py-1 rounded-full text-xs font-mono font-bold animate-pulse">
                  ● SPEAKING
                </span>
              )}
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-300 font-mono bg-slate-950/80 p-2 rounded-lg border border-slate-800 backdrop-blur-md">
              <span>{proposerParticipant?.user?.username || 'Proposer Speaker'}</span>
              <div className="flex items-center gap-2">
                {mySide === 'PROPOSER' && (
                  <button onClick={toggleAudio} className="p-1 hover:text-white">
                    {audioEnabled ? <Mic className="w-4 h-4 text-emerald-400" /> : <MicOff className="w-4 h-4 text-red-400" />}
                  </button>
                )}
                {mySide === 'PROPOSER' && (
                  <button onClick={toggleVideo} className="p-1 hover:text-white">
                    {videoEnabled ? <Video className="w-4 h-4 text-cyan-400" /> : <VideoOff className="w-4 h-4 text-red-400" />}
                  </button>
                )}
              </div>
            </div>
          </div>

          {!proposerParticipant && (
            <Button onClick={() => handleJoinSide('PROPOSER')} className="w-full bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-400 font-mono text-xs">
              Join as Proposer
            </Button>
          )}
        </div>

        {/* Right Column: Opposer Video Stream */}
        <div className="lg:col-span-6 space-y-4">
          <div className={`relative bg-slate-900 border rounded-2xl overflow-hidden aspect-video shadow-xl transition-all ${
            activeSide === 'OPPOSER' ? 'border-indigo-400 shadow-indigoGlow ring-2 ring-indigo-500/20' : 'border-slate-800'
          }`}>
            {cameraActive && mySide === 'OPPOSER' ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-500 p-6 space-y-3">
                <div className="w-20 h-20 rounded-full bg-indigo-950/40 border border-indigo-800/40 flex items-center justify-center text-indigo-400 text-2xl font-bold font-mono">
                  {opposerParticipant?.user?.username?.charAt(0) || 'O'}
                </div>
                <span className="font-mono text-sm text-slate-300">
                  {opposerParticipant?.user?.username || 'Opposer Speaker'}
                </span>
                <span className="text-xs text-slate-500 font-mono">WebRTC Video Active</span>
              </div>
            )}

            {/* Video overlay badges */}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="bg-indigo-950/90 text-indigo-300 border border-indigo-700/80 px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase shadow-indigoGlow">
                OPPOSER SIDE
              </span>
              {activeSide === 'OPPOSER' && (
                <span className="bg-emerald-950/90 text-emerald-400 border border-emerald-700 px-2.5 py-1 rounded-full text-xs font-mono font-bold animate-pulse">
                  ● SPEAKING
                </span>
              )}
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-300 font-mono bg-slate-950/80 p-2 rounded-lg border border-slate-800 backdrop-blur-md">
              <span>{opposerParticipant?.user?.username || 'Opposer Speaker'}</span>
              <div className="flex items-center gap-2">
                {mySide === 'OPPOSER' && (
                  <button onClick={toggleAudio} className="p-1 hover:text-white">
                    {audioEnabled ? <Mic className="w-4 h-4 text-emerald-400" /> : <MicOff className="w-4 h-4 text-red-400" />}
                  </button>
                )}
                {mySide === 'OPPOSER' && (
                  <button onClick={toggleVideo} className="p-1 hover:text-white">
                    {videoEnabled ? <Video className="w-4 h-4 text-indigo-400" /> : <VideoOff className="w-4 h-4 text-red-400" />}
                  </button>
                )}
              </div>
            </div>
          </div>

          {!opposerParticipant && (
            <Button onClick={() => handleJoinSide('OPPOSER')} className="w-full bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 text-indigo-300 font-mono text-xs">
              Join as Opposer
            </Button>
          )}
        </div>

      </div>

      {/* Bottom Grid: Speech Transcript Logger & Share Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Transcript Logger Panel (Module C) */}
        <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-xl p-6 space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-cyan-400" /> Live Speech Transcript Logger
            </h3>
            <span className="text-xs font-mono text-slate-400">{transcripts.length} Segments Recorded</span>
          </div>

          {/* Transcript Scroll Area */}
          <div className="h-60 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
            {transcripts.length === 0 ? (
              <div className="text-slate-500 text-xs font-mono text-center py-12">
                No transcript speech recorded yet. Speak into microphone or enter text below.
              </div>
            ) : (
              transcripts.map((t, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800/80 p-3 rounded-lg text-xs space-y-1">
                  <div className="flex items-center justify-between font-mono">
                    <span className={`font-bold ${t.side === 'PROPOSER' ? 'text-cyan-400' : 'text-indigo-400'}`}>
                      {t.side === 'PROPOSER' ? 'Proposer' : 'Opposer'} ({t.speaker?.username || t.speakerId})
                    </span>
                    <span className="text-slate-500">{t.timestamp.toFixed(1)}s</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed font-sans">{t.text}</p>
                </div>
              ))
            )}
          </div>

          {/* Speech Ingestion Form */}
          <form onSubmit={handleSendSpeechTranscript} className="flex gap-2 pt-2 border-t border-slate-800">
            <Input
              type="text"
              placeholder="Type speech argument segment to log into room transcript array..."
              value={newSpeechText}
              onChange={(e) => setNewSpeechText(e.target.value)}
              className="bg-slate-950 border-slate-800 text-xs text-white"
            />
            <Button
              type="submit"
              disabled={isSubmittingSpeech}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shrink-0 font-mono"
            >
              <Send className="w-3.5 h-3.5 mr-1" /> Log Speech
            </Button>
          </form>
        </div>

        {/* Right: Challenge Share Box */}
        <div className="lg:col-span-4 flex flex-col justify-start">
          <ShareLinkBox debateId={debateId} />
        </div>

      </div>

    </div>
  );
}
