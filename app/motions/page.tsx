'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, Plus, Search, ArrowRight, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Motion {
  id: string;
  title: string;
  category: string;
  createdAt: string;
}

export default function MotionsPage() {
  const router = useRouter();
  const [motions, setMotions] = useState<Motion[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  useEffect(() => {
    fetch('/api/motions')
      .then(res => res.json())
      .then(data => {
        setMotions(data);
        setLoading(false);
      })
      .catch(err => setLoading(false));
  }, []);

  const handleStartDebate = async (motionId: string) => {
    try {
      const res = await fetch('/api/debates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motionId, side: 'PROPOSER' })
      });
      if (res.ok) {
        const debate = await res.json();
        router.push(`/debates/${debate.id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = motions.filter(m => 
    (category === 'ALL' || m.category === category) &&
    m.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-cyber-bg p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-2">
              <Shield className="w-8 h-8 text-cyan-400" /> Debate Motion Index
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Browse formal resolutions curated for 2-sided parliamentary style WebRTC competition.
            </p>
          </div>
          <Link href="/" className="inline-block">
            <Button className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-cyan">
              <Plus className="w-4 h-4 mr-2" /> Submit Motion
            </Button>
          </Link>
        </div>

        {/* Filter controls */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-900/60 p-4 rounded-xl border border-slate-800">
          <div className="flex flex-wrap gap-2">
            {['ALL', 'Technology', 'Environment', 'Economics', 'Politics', 'Ethics'].map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors ${
                  category === cat ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <Input
            placeholder="Search motions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64 bg-slate-950 border-slate-800"
          />
        </div>

        {/* Motions Grid */}
        {loading ? (
          <div className="text-slate-400 font-mono text-center py-12">Loading motions...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(m => (
              <div key={m.id} className="bg-slate-900/90 border border-slate-800 p-6 rounded-xl space-y-4 hover:border-cyan-500/40 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono uppercase bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800">
                      {m.category}
                    </span>
                    <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> 5:00 Turn Limit
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white leading-snug">"{m.title}"</h3>
                </div>

                <div className="pt-4 border-t border-slate-800 flex justify-end">
                  <Button
                    onClick={() => handleStartDebate(m.id)}
                    size="sm"
                    className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono"
                  >
                    Challenge Motion <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

