'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Trophy, Award, Clock, ArrowRight, Shield, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function UserDashboardPage() {
  const router = useRouter();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check auth first
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (!data.user) {
          router.push('/auth?redirect=/dashboard');
          return;
        }
        setCurrentUser(data.user);
        // Then fetch leaderboard
        return fetch('/api/leaderboard');
      })
      .then(res => res?.json())
      .then(data => {
        if (data) setLeaderboard(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Find current user's stats in leaderboard, or use placeholder
  const me = currentUser
    ? (leaderboard.find((u: any) => u.id === currentUser.id) || {
        username: currentUser.username,
        totalDebates: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        rating: 1400
      })
    : null;

  if (loading || !me) {
    return (
      <div className="min-h-screen bg-cyber-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cyber-bg p-6 md:p-12 space-y-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* User Profile Header */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 backdrop-blur-md">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-2xl font-mono shadow-cyan">
              {me.username.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-white">{me.username}</h1>
                <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded font-mono font-bold">PRO DEBATER</span>
              </div>
              <p className="text-slate-400 text-xs font-mono mt-0.5">Competitive ELO Rating: {me.rating} PTS</p>
            </div>
          </div>

          <Link href="/debates/create">
            <Button className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-mono shadow-cyan">
              <Play className="w-4 h-4 mr-2 fill-slate-950" /> Start New Debate
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-xl space-y-1">
            <div className="text-xs font-mono text-slate-400 uppercase">Total Debates</div>
            <div className="text-3xl font-black text-white font-mono">{me.totalDebates}</div>
            <div className="text-[11px] text-slate-500">2-Sided WebRTC Stage</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-xl space-y-1">
            <div className="text-xs font-mono text-slate-400 uppercase">Victories</div>
            <div className="text-3xl font-black text-emerald-400 font-mono">{me.wins}</div>
            <div className="text-[11px] text-slate-500">GPT-4o Decided</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-xl space-y-1">
            <div className="text-xs font-mono text-slate-400 uppercase">Win Rate</div>
            <div className="text-3xl font-black text-cyan-400 font-mono">{me.winRate}%</div>
            <div className="text-[11px] text-slate-500">Adjudicator Rubric</div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-xl space-y-1">
            <div className="text-xs font-mono text-slate-400 uppercase">Global Rank</div>
            <div className="text-3xl font-black text-indigo-400 font-mono">#1</div>
            <div className="text-[11px] text-slate-500">Platform Standings</div>
          </div>
        </div>

        {/* Debate History Section */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-cyan-400" /> Recent Debate History & Scorecards
            </h3>
            <span className="text-xs font-mono text-slate-400">GPT-4o Verified Records</span>
          </div>

          <div className="space-y-3">
            {[
              {
                id: 'debate_demo_1',
                motion: 'This house believes artificial intelligence will do more harm than good to modern education.',
                side: 'PROPOSER',
                result: 'VICTORY',
                proposerScore: 88.5,
                opposerScore: 82.0,
                date: 'Aug 27, 2026'
              },
              {
                id: 'debate_demo_2',
                motion: 'This house would ban the commercial use of deepfake technology.',
                side: 'OPPOSER',
                result: 'VICTORY',
                proposerScore: 81.0,
                opposerScore: 87.5,
                date: 'Aug 26, 2026'
              }
            ].map((d) => (
              <div key={d.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                      d.result === 'VICTORY' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400'
                    }`}>
                      {d.result}
                    </span>
                    <span className="text-xs font-mono text-slate-400">Side: {d.side}</span>
                    <span className="text-xs text-slate-500 font-mono">• {d.date}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">"{d.motion}"</h4>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right font-mono text-xs">
                    <div className="text-slate-400">Scorecard</div>
                    <div className="font-bold text-cyan-400">{d.proposerScore} vs {d.opposerScore}</div>
                  </div>
                  <Link href={`/debates/${d.id}/results`}>
                    <Button variant="outline" size="sm" className="text-xs font-mono border-slate-700">
                      View Rationale <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
