'use client';

import { useState, useEffect } from 'react';
import { Trophy, Award, Shield, User, Star } from 'lucide-react';

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => {
        setLeaderboard(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const defaultLeaderboard = [
    { id: '1', username: 'ProposerAlex', totalDebates: 14, wins: 11, winRate: 79, rating: 1675 },
    { id: '2', username: 'OpposerJordan', totalDebates: 12, wins: 9, winRate: 75, rating: 1625 },
    { id: '3', username: 'DebateMaster', totalDebates: 10, wins: 7, winRate: 70, rating: 1575 },
    { id: '4', username: 'SpeechCraft', totalDebates: 8, wins: 5, winRate: 63, rating: 1520 },
    { id: '5', username: 'LogicClash', totalDebates: 6, wins: 3, winRate: 50, rating: 1475 }
  ];

  const list = leaderboard.length > 0 ? leaderboard : defaultLeaderboard;

  return (
    <div className="min-h-screen bg-cyber-bg p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="text-center space-y-2 border-b border-slate-800 pb-6">
          <div className="inline-flex items-center space-x-2 bg-cyan-950 text-cyan-400 border border-cyan-800 px-3 py-1 rounded-full text-xs font-mono">
            <Trophy className="w-3.5 h-3.5" /> Official Platform Rankings
          </div>
          <h1 className="text-4xl font-black text-white">Public Debater Leaderboard</h1>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">
            Rankings based on competitive ELO ratings, debate volume, and AI GPT-4o adjudication scorecard outcomes.
          </p>
        </div>

        {/* Leaderboard Table */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-xs font-mono uppercase">
                <th className="p-4">Rank</th>
                <th className="p-4">Debater</th>
                <th className="p-4">ELO Rating</th>
                <th className="p-4">Win / Loss</th>
                <th className="p-4">Win Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {list.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 font-mono font-bold">
                    {idx === 0 ? <span className="text-amber-400 font-black">🥇 #1</span> :
                     idx === 1 ? <span className="text-slate-300 font-black">🥈 #2</span> :
                     idx === 2 ? <span className="text-amber-600 font-black">🥉 #3</span> :
                     <span className="text-slate-500 font-mono">#{idx + 1}</span>}
                  </td>
                  <td className="p-4 font-bold text-white flex items-center space-x-2">
                    <User className="w-4 h-4 text-cyan-400" />
                    <span>{item.username}</span>
                  </td>
                  <td className="p-4 font-mono text-cyan-400 font-bold">{item.rating} PTS</td>
                  <td className="p-4 font-mono text-slate-300">{item.wins}W / {item.totalDebates - item.wins}L</td>
                  <td className="p-4 font-mono">
                    <span className="bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded text-xs font-bold">
                      {item.winRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
