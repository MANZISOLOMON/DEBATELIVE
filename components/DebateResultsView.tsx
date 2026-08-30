'use client';
import { useEffect, useState } from 'react';
import { Trophy, Award, FileText, ArrowLeft, CheckCircle2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ScorecardData {
  winnerSide: 'PROPOSER' | 'OPPOSER';
  scorecard: {
    proposerScore: number;
    opposerScore: number;
    reasoning: string;
    createdAt: string;
  };
}

export default function DebateResultsView({ debateId }: { debateId: string }) {
  const [data, setData] = useState<ScorecardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchResults() {
      try {
        const response = await fetch(`/api/debates/${debateId}/judge`, {
          method: 'POST', // Triggers or retrieves existing scorecard from backend
        });
        if (!response.ok) throw new Error('Failed to fetch debate adjudication results.');
        const result = await response.json();
        setData(result);
      } catch (err: any) {
        setError(err.message || 'An error occurred.');
      } finally {
        setLoading(false);
      }
    }
    fetchResults();
  }, [debateId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cyber-bg flex flex-col items-center justify-center text-white space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-cyan-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-mono text-sm tracking-wide animate-pulse">
          AI Judge (GPT-4o) is deliberating and compiling scorecards...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-cyber-bg flex flex-col items-center justify-center text-white space-y-4">
        <div className="text-red-400 font-semibold text-lg bg-red-950/60 border border-red-800 p-4 rounded-xl">
          ⚠️ {error || 'Results not found.'}
        </div>
        <Button onClick={() => window.location.reload()} variant="outline" className="border-slate-700 text-slate-300">
          <RefreshCw className="w-4 h-4 mr-2" /> Retry Loading
        </Button>
      </div>
    );
  }

  const { winnerSide, scorecard } = data;
  const isProposerWinner = winnerSide === 'PROPOSER';

  return (
    <div className="min-h-screen bg-cyber-bg text-slate-100 p-6 md:p-12 flex flex-col items-center">
      <div className="max-w-4xl w-full space-y-8">
        
        {/* Top Navigation Back */}
        <div>
          <a href="/dashboard" className="inline-flex items-center text-sm text-slate-400 hover:text-cyan-400 transition-colors font-mono">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Dashboard
          </a>
        </div>

        {/* Winner Banner */}
        <div className="bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/60 border border-cyan-500/40 rounded-2xl p-8 text-center relative overflow-hidden shadow-cyanGlow">
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex justify-center mb-3">
            <div className="bg-cyan-500/20 p-4 rounded-full border border-cyan-400/40 text-cyan-300 shadow-cyan">
              <Trophy className="w-10 h-10 animate-bounce" />
            </div>
          </div>
          <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold font-mono">Official AI Adjudication Verdict</span>
          <h1 className="text-3xl md:text-5xl font-black text-white mt-1 tracking-tight">
            {winnerSide} VICTORY
          </h1>
          <p className="text-slate-400 text-sm mt-2 font-mono">
            The debate has concluded. 40/40/20 scorecard breakdown permanently recorded.
          </p>
        </div>

        {/* Side-by-Side Score Breakdown Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Proposer Score Card */}
          <div className={`bg-slate-900/90 border rounded-xl p-6 flex flex-col justify-between backdrop-blur-md ${
            isProposerWinner ? 'border-emerald-500/60 bg-emerald-950/20 shadow-lg' : 'border-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold text-slate-200 uppercase tracking-wider text-sm font-mono">Proposer Side</span>
              {isProposerWinner && (
                <span className="flex items-center text-xs text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800/60 font-mono font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Winner
                </span>
              )}
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-5xl font-black text-white font-mono">{scorecard.proposerScore}</span>
              <span className="text-slate-500 text-lg font-mono">/ 100</span>
            </div>
          </div>

          {/* Opposer Score Card */}
          <div className={`bg-slate-900/90 border rounded-xl p-6 flex flex-col justify-between backdrop-blur-md ${
            !isProposerWinner ? 'border-emerald-500/60 bg-emerald-950/20 shadow-lg' : 'border-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold text-slate-200 uppercase tracking-wider text-sm font-mono">Opposer Side</span>
              {!isProposerWinner && (
                <span className="flex items-center text-xs text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800/60 font-mono font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Winner
                </span>
              )}
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-5xl font-black text-white font-mono">{scorecard.opposerScore}</span>
              <span className="text-slate-500 text-lg font-mono">/ 100</span>
            </div>
          </div>
        </div>

        {/* Detailed Judge Reasoning Breakdown */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 md:p-8 space-y-4 shadow-xl backdrop-blur-md">
          <div className="flex items-center space-x-2 text-cyan-400 font-semibold">
            <Award className="w-5 h-5" />
            <h3 className="text-lg text-white font-bold">Adjudicator Rationale & Line-Item Breakdown</h3>
          </div>
          <div className="border-t border-slate-800/80 pt-4 text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
            {scorecard.reasoning}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end space-x-4 pt-2">
          <Button 
            variant="outline" 
            onClick={() => window.print()}
            className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
          >
            <FileText className="w-4 h-4 mr-2" /> Export Scorecard
          </Button>
          <Button 
            onClick={() => window.location.href = '/dashboard'}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-cyan"
          >
            Return to Dashboard
          </Button>
        </div>

      </div>
    </div>
  );
}
