// Frontend Component: DebateResultsView.tsx (React / Tailwind)
'use client';
import { useEffect, useState } from 'react';
import { Trophy, Award, FileText, ArrowLeft, CheckCircle2 } from 'lucide-react';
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
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        <p className="text-slate-400 font-medium">AI Judge is deliberating and compiling final scorecards...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="text-red-400 font-semibold text-lg">⚠️ {error || 'Results not found.'}</div>
        <Button onClick={() => window.location.reload()} variant="outline" className="border-slate-700 text-slate-300">
          Retry Loading
        </Button>
      </div>
    );
  }

  const { winnerSide, scorecard } = data;
  const isProposerWinner = winnerSide === 'PROPOSER';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 flex flex-col items-center">
      <div className="max-w-4xl w-full space-y-8">
        
        {/* Top Navigation Back */}
        <div>
          <a href="/dashboard" className="inline-flex items-center text-sm text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Dashboard
          </a>
        </div>

        {/* Winner Banner */}
        <div className="bg-gradient-to-r from-indigo-900/50 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-8 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex justify-center mb-3">
            <div className="bg-indigo-600/20 p-3 rounded-full border border-indigo-500/40 text-indigo-400">
              <Trophy className="w-8 h-8" />
            </div>
          </div>
          <span className="text-xs uppercase tracking-widest text-indigo-400 font-bold">Official AI Adjudication Verdict</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-1">
            {winnerSide} VICTORY
          </h1>
          <p className="text-slate-400 text-sm mt-2">
            The debate has concluded. Scores and reasoning have been permanently recorded.
          </p>
        </div>

        {/* Side-by-Side Score Breakdown Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Proposer Score Card */}
          <div className={`bg-slate-900/80 border rounded-xl p-6 flex flex-col justify-between ${isProposerWinner ? 'border-emerald-500/50 bg-emerald-950/10' : 'border-slate-800'}`}>
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold text-slate-300 uppercase tracking-wide text-sm">Proposer Side</span>
              {isProposerWinner && <span className="flex items-center text-xs text-emerald-400 bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-800/50"><CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Winner</span>}
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-5xl font-extrabold text-white">{scorecard.proposerScore}</span>
              <span className="text-slate-500 text-lg">/ 100</span>
            </div>
          </div>

          {/* Opposer Score Card */}
          <div className={`bg-slate-900/80 border rounded-xl p-6 flex flex-col justify-between ${!isProposerWinner ? 'border-emerald-500/50 bg-emerald-950/10' : 'border-slate-800'}`}>
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold text-slate-300 uppercase tracking-wide text-sm">Opposer Side</span>
              {!isProposerWinner && <span className="flex items-center text-xs text-emerald-400 bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-800/50"><CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Winner</span>}
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-5xl font-extrabold text-white">{scorecard.opposerScore}</span>
              <span className="text-slate-500 text-lg">/ 100</span>
            </div>
          </div>
        </div>

        {/* Detailed Judge Reasoning Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 md:p-8 space-y-4">
          <div className="flex items-center space-x-2 text-indigo-400 font-semibold">
            <Award className="w-5 h-5" />
            <h3 className="text-lg text-white">Adjudicator Breakdown & Rationale</h3>
          </div>
          <div className="border-t border-slate-800 pt-4 text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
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
            className="bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            Return to Dashboard
          </Button>
        </div>

      </div>
    </div>
  );
}