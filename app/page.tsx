'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Sparkles, Radio, Trophy, ArrowRight, Filter, Plus, Search, CheckCircle2, Clock, Users, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Motion {
  id: string;
  title: string;
  category: string;
  createdAt: string;
}

export default function HomePage() {
  const router = useRouter();
  const [motions, setMotions] = useState<Motion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeFilterTab, setActiveFilterTab] = useState<'LIVE' | 'UPCOMING' | 'ARCHIVED'>('LIVE');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Create Motion modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Technology');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchMotions(selectedCategory);
  }, [selectedCategory]);

  const fetchMotions = async (cat: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/motions?category=${cat}`);
      if (res.ok) {
        const data = await res.json();
        setMotions(data);
      }
    } catch (err) {
      console.error('Failed to fetch motions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMotion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      setCreating(true);
      const res = await fetch('/api/motions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, category: newCategory })
      });
      if (res.status === 401) {
        router.push('/auth?redirect=/');
        return;
      }
      if (res.ok) {
        const created = await res.json();
        setNewTitle('');
        setShowCreateModal(false);
        fetchMotions(selectedCategory);
      }
    } catch (err) {
      console.error('Error creating motion:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleStartDebateWithSide = async (motionId: string, side: 'PROPOSER' | 'OPPOSER') => {
    try {
      const res = await fetch('/api/debates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motionId, side })
      });
      if (res.status === 401) {
        router.push(`/auth?redirect=/debates/create?motionId=${motionId}`);
        return;
      }
      if (res.ok) {
        const debate = await res.json();
        router.push(`/debates/${debate.id}`);
      }
    } catch (err) {
      console.error('Error starting debate:', err);
    }
  };

  const filteredMotions = motions.filter(m =>
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = ['ALL', 'Technology', 'Environment', 'Economics', 'Politics', 'Ethics'];

  return (
    <div className="bg-background text-on-background min-h-screen grid-bg relative overflow-x-hidden pt-20">
      
      {/* Ambient background glows */}
      <div className="fixed top-0 left-1/4 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
      <div className="fixed bottom-0 right-1/4 w-[600px] h-[600px] bg-secondary/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <div className="flex max-w-[1440px] mx-auto min-h-screen">
        
        {/* Sidebar Filters (Exact Match with code.html) */}
        <aside className="hidden md:flex h-[calc(100vh-6rem)] w-64 fixed left-0 top-20 pt-8 bg-surface-container border-r border-white/5 flex-col p-6 gap-4 overflow-y-auto z-30">
          <div className="mb-4 px-2">
            <h2 className="text-xl font-bold text-primary tracking-tight font-sans">Filters</h2>
            <p className="text-on-surface-variant font-sans text-xs mt-1">Browse Motions</p>
          </div>

          <nav className="flex flex-col gap-2">
            <button
              onClick={() => setActiveFilterTab('LIVE')}
              className={`flex items-center gap-3 rounded-lg font-bold p-3 transition-colors text-xs font-mono w-full text-left ${
                activeFilterTab === 'LIVE'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'text-on-surface-variant hover:bg-white/5'
              }`}
            >
              <Radio className="w-4 h-4 text-primary animate-pulse" />
              <span>Live Debates</span>
            </button>

            <button
              onClick={() => setActiveFilterTab('UPCOMING')}
              className={`flex items-center gap-3 rounded-lg p-3 transition-colors text-xs font-mono w-full text-left ${
                activeFilterTab === 'UPCOMING'
                  ? 'bg-secondary-container text-on-secondary-container font-bold'
                  : 'text-on-surface-variant hover:bg-white/5'
              }`}
            >
              <Clock className="w-4 h-4 text-on-surface-variant" />
              <span>Upcoming</span>
            </button>

            <button
              onClick={() => setActiveFilterTab('ARCHIVED')}
              className={`flex items-center gap-3 rounded-lg p-3 transition-colors text-xs font-mono w-full text-left ${
                activeFilterTab === 'ARCHIVED'
                  ? 'bg-secondary-container text-on-secondary-container font-bold'
                  : 'text-on-surface-variant hover:bg-white/5'
              }`}
            >
              <Trophy className="w-4 h-4 text-on-surface-variant" />
              <span>Archived Verdicts</span>
            </button>
          </nav>

          {/* Category Quick Filter */}
          <div className="pt-6 border-t border-white/5 space-y-2">
            <span className="text-[11px] font-mono text-on-surface-variant uppercase font-bold tracking-wider">Categories</span>
            <div className="flex flex-col gap-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-left text-xs font-mono py-1.5 px-2.5 rounded transition-colors ${
                    selectedCategory === cat ? 'bg-primary/20 text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-8">
            <button
              onClick={() => { setSelectedCategory('ALL'); setActiveFilterTab('LIVE'); setSearchQuery(''); }}
              className="w-full text-center text-on-surface-variant font-label-caps text-xs hover:text-primary transition-colors py-2 border border-white/10 rounded-lg hover:border-primary/50"
            >
              Reset Filters
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="w-full md:pl-72 px-4 md:px-10 pb-20 pt-6">
          
          {/* Hero Section (Matching code.html typography & styling) */}
          <section className="py-12 md:py-16 relative">
            <div className="max-w-4xl">
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-on-surface mb-6 leading-tight text-glow">
                Where Argument Meets <span className="text-primary">Intelligence</span>
              </h1>
              <p className="text-lg text-on-surface-variant mb-8 max-w-2xl leading-relaxed font-sans">
                The premier platform for structured logic and competitive discourse. Engage in high-stakes debates, challenge perspectives, and elevate the conversation.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => handleStartDebateWithSide(motions[0]?.id || '', 'PROPOSER')}
                  className="bg-primary-container text-on-primary-container px-8 py-4 rounded-full font-label-caps text-sm font-bold tracking-wider hover:glow-primary-strong transition-all duration-300 active:scale-95 flex items-center gap-2 group cursor-pointer"
                >
                  <span>Start or Join a Debate Room</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={async () => {
                    const res = await fetch('/api/auth/me');
                    const data = await res.json();
                    if (!data.user) {
                      router.push('/auth?redirect=/');
                    } else {
                      setShowCreateModal(true);
                    }
                  }}
                  className="border border-white/10 text-on-surface px-6 py-4 rounded-full font-label-caps text-sm hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer"
                >
                  Propose New Motion
                </button>
              </div>
            </div>
          </section>

          {/* Active Motions Grid (Matching Card 1, Card 2, Card 3 styling) */}
          <section className="mb-16 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-on-surface">Trending Debate Motions</h3>
              <div className="relative w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                <input
                  type="text"
                  placeholder="Search motions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-surface-container-low border border-white/10 rounded-full py-2 pl-9 pr-4 text-xs font-mono text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary w-full"
                />
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-56 bg-surface-container-high border border-white/5 rounded-xl animate-pulse"></div>
                ))}
              </div>
            ) : filteredMotions.length === 0 ? (
              <div className="bg-surface-container p-12 rounded-xl text-center text-on-surface-variant font-mono">
                No active motions found. Propose a new motion above to start!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredMotions.map((m, idx) => (
                  <div
                    key={m.id}
                    className="bg-surface-container-high rounded-xl border border-white/5 p-6 hover:border-primary/50 transition-all duration-300 group flex flex-col relative overflow-hidden shadow-lg"
                  >
                    {/* Glassmorphism glare effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    
                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <span className="bg-secondary-container/20 text-secondary px-3 py-1 rounded-full font-label-caps text-[10px] border border-secondary/20 font-mono">
                        {m.category}
                      </span>
                      
                      <div className="flex items-center gap-2 bg-surface/50 px-3 py-1 rounded-full border border-white/10">
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_#22D3EE]"></span>
                        <span className="font-label-caps text-[10px] text-primary font-mono">LIVE NOW</span>
                      </div>
                    </div>

                    <h4 className="text-base font-semibold text-on-surface mb-3 relative z-10 leading-snug font-sans group-hover:text-primary transition-colors">
                      "{m.title}"
                    </h4>

                    <div className="flex items-center gap-4 text-on-surface-variant font-label-caps text-[10px] mb-8 relative z-10 font-mono">
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> 2 Active Speakers</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 5:00 Parliamentary</span>
                    </div>

                    <div className="mt-auto grid grid-cols-2 gap-3 relative z-10">
                      <button
                        onClick={() => handleStartDebateWithSide(m.id, 'PROPOSER')}
                        className="border border-white/10 hover:border-primary/50 text-on-surface font-label-caps text-[11px] py-2.5 rounded-lg hover:bg-primary/5 transition-all text-center font-mono cursor-pointer"
                      >
                        Join Proposers
                      </button>

                      <button
                        onClick={() => handleStartDebateWithSide(m.id, 'OPPOSER')}
                        className="border border-white/10 hover:border-error/50 text-on-surface font-label-caps text-[11px] py-2.5 rounded-lg hover:bg-error/5 transition-all text-center font-mono cursor-pointer"
                      >
                        Join Opposers
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </section>

        </main>
      </div>

      {/* Propose Motion Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/80 backdrop-blur-md">
          <div className="bg-surface-container border border-primary/40 rounded-2xl p-6 max-w-lg w-full space-y-6 shadow-cyanGlow">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-xl font-bold text-on-surface flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" /> Propose New Debate Motion
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-on-surface-variant hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateMotion} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-on-surface mb-1 font-bold">Motion Resolution Statement</label>
                <textarea
                  required
                  rows={3}
                  placeholder="This house believes that..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-md border border-white/10 bg-surface-container-low p-3 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-on-surface mb-1 font-bold">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-md border border-white/10 bg-surface-container-low p-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="Technology">Technology</option>
                  <option value="Environment">Environment</option>
                  <option value="Economics">Economics</option>
                  <option value="Politics">Politics</option>
                  <option value="Ethics">Ethics</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
                <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <button type="submit" disabled={creating} className="bg-primary-container text-on-primary-container px-6 py-2 rounded-full font-label-caps text-xs font-bold shadow-cyan">
                  {creating ? 'Publishing...' : 'Publish Motion'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
