import { BookOpen, Scale, Clock, ShieldAlert, Award, HelpCircle } from 'lucide-react';

export default function GuidelinesPage() {
  return (
    <div className="min-h-screen bg-cyber-bg p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="space-y-2 border-b border-slate-800 pb-6">
          <div className="inline-flex items-center space-x-2 bg-cyan-950 text-cyan-400 border border-cyan-800 px-3 py-1 rounded-full text-xs font-mono">
            <BookOpen className="w-3.5 h-3.5" /> Official Rulebook & Scoring Rubric
          </div>
          <h1 className="text-4xl font-black text-white">DebateLive Regulations & Guidelines</h1>
          <p className="text-slate-400 text-sm">
            Everything you need to know about 2-sided parliamentary WebRTC debates, server-authoritative time limits, hardware auto-muting, and AI GPT-4o adjudication.
          </p>
        </div>

        {/* AI Judge Rubric 40/40/20 Breakdown */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6 shadow-xl backdrop-blur-md">
          <div className="flex items-center space-x-2 text-cyan-400">
            <Scale className="w-6 h-6" />
            <h2 className="text-xl font-bold text-white">1. AI Judge Adjudication Scoring Rubric</h2>
          </div>

          <p className="text-slate-300 text-sm leading-relaxed">
            The AI Judge (powered by OpenAI GPT-4o) evaluates full dialogue text transcripts using a strict three-dimensional rubric:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
            <div className="bg-slate-950 border border-cyan-500/30 p-5 rounded-xl space-y-2">
              <div className="text-cyan-400 font-bold text-lg">40% WEIGHT</div>
              <div className="text-white font-bold">Argument Logic & Consistency</div>
              <p className="text-slate-400 font-sans leading-snug text-xs">
                Structural clarity of motion premises, internal consistency, lack of logical fallacies, and sound deductive framework.
              </p>
            </div>

            <div className="bg-slate-950 border border-indigo-500/30 p-5 rounded-xl space-y-2">
              <div className="text-indigo-300 font-bold text-lg">40% WEIGHT</div>
              <div className="text-white font-bold">Rebuttal & Clash Quality</div>
              <p className="text-slate-400 font-sans leading-snug text-xs">
                Direct engagement with opponent contentions, effective point neutralization, and strategic prioritization of main arguments.
              </p>
            </div>

            <div className="bg-slate-950 border border-emerald-500/30 p-5 rounded-xl space-y-2">
              <div className="text-emerald-400 font-bold text-lg">20% WEIGHT</div>
              <div className="text-white font-bold">Evidence & Delivery Form</div>
              <p className="text-slate-400 font-sans leading-snug text-xs">
                Use of empirical data, historical precedent, vocal delivery posture, and efficient use of speaking duration within 5:00.
              </p>
            </div>
          </div>
        </div>

        {/* Server Authoritative Timekeeper & Hardware Auto-Mute */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-4 shadow-xl backdrop-blur-md">
          <div className="flex items-center space-x-2 text-amber-400">
            <Clock className="w-6 h-6" />
            <h2 className="text-xl font-bold text-white">2. Server-Authoritative Timekeeper & Auto-Mute</h2>
          </div>

          <ul className="space-y-3 text-slate-300 text-sm font-sans list-disc list-inside leading-relaxed">
            <li>Each speaker turn is allocated exactly <strong>5:00 minutes (300 seconds)</strong>.</li>
            <li>The countdown is enforced strictly by the Socket.io server interval ticker to prevent client clock tampering.</li>
            <li>When the countdown hits <strong>00:00</strong>, a WebSocket command fires a hardware lock targeting the browser MediaStream API: <code className="bg-slate-950 text-cyan-400 px-1.5 py-0.5 rounded font-mono text-xs">stream.getAudioTracks()[0].enabled = false</code>.</li>
            <li>Refreshing or closing the page mid-debate will re-sync your hardware status directly from current room state.</li>
          </ul>
        </div>

        {/* FAQ Section */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-4 shadow-xl backdrop-blur-md">
          <div className="flex items-center space-x-2 text-cyan-400">
            <HelpCircle className="w-6 h-6" />
            <h2 className="text-xl font-bold text-white">3. Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4 text-sm">
            <div className="space-y-1">
              <h4 className="font-bold text-white">Q: How do I challenge an opponent?</h4>
              <p className="text-slate-400">A: Select any motion on the Motion Hub, launch a room, and click "Copy Share Link" to send the invite code to your challenger.</p>
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-white">Q: How are transcripts generated?</h4>
              <p className="text-slate-400">A: Speech output is captured real-time and mapped directly to <code className="font-mono text-cyan-400">speakerId</code>, <code className="font-mono text-cyan-400">side</code>, and room <code className="font-mono text-cyan-400">timestamp</code>.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
