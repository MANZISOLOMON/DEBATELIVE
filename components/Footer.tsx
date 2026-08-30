import Link from 'next/link';
import { Shield, Radio, Github, Cpu, Scale } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-400 text-sm py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center space-x-2">
            <Radio className="w-5 h-5 text-cyan-400" />
            <span className="text-lg font-bold text-white tracking-tight">Debate<span className="text-cyan-400">Live</span></span>
          </div>
          <p className="text-slate-400 max-w-sm text-xs leading-relaxed font-sans">
            AI-Powered Video Conferencing Debating Platform. Structured 2-sided WebRTC debates, server-authoritative timer enforcement, hard hardware auto-mute, and automated OpenAI GPT-4o adjudication.
          </p>
          <div className="flex items-center space-x-4 text-xs font-mono text-slate-500">
            <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-cyan-400" /> GPT-4o Rubric</span>
            <span className="flex items-center gap-1"><Scale className="w-3.5 h-3.5 text-indigo-400" /> 40/40/20 Standard</span>
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-xs uppercase tracking-wider font-mono">Platform</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/" className="hover:text-cyan-400 transition-colors">Motion Hub</Link></li>
            <li><Link href="/dashboard" className="hover:text-cyan-400 transition-colors">My Dashboard</Link></li>
            <li><Link href="/leaderboard" className="hover:text-cyan-400 transition-colors">Leaderboard</Link></li>
            <li><Link href="/guidelines" className="hover:text-cyan-400 transition-colors">Debate Guidelines & FAQ</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-xs uppercase tracking-wider font-mono">Technical Modules</h4>
          <ul className="space-y-2 text-xs">
            <li><span className="text-slate-400">Module A: Motion Engine</span></li>
            <li><span className="text-slate-400">Module B: Timekeeper & Auto-Mute</span></li>
            <li><span className="text-slate-400">Module C: Transcript Logger</span></li>
            <li><span className="text-slate-400">Module D: AI GPT-4o Adjudicator</span></li>
          </ul>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
        <p>© 2026 DebateLive Platform. All rights reserved.</p>
        <p className="font-mono">Server-Authoritative Timekeeper Enabled</p>
      </div>
    </footer>
  );
}
