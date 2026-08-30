'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  Radio, Shield, Trophy, User, Mail, Lock, Eye, EyeOff, 
  ArrowRight, Sparkles, CheckCircle2, AlertCircle, Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  
  // Form fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Clear errors when mode changes
  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/signin';
      const payload = mode === 'signup' 
        ? { username, email, password }
        : { identifier: email || username, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      setSuccessMsg(mode === 'signup' ? 'Account created! Entering arena...' : 'Signed in! Redirecting...');

      // Notify Navbar & App of login update
      window.dispatchEvent(new Event('auth-changed'));

      setTimeout(() => {
        router.push(redirectUrl);
        router.refresh();
      }, 800);
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-bg text-slate-100 flex flex-col md:flex-row antialiased">
      
      {/* Left Panel: Cyber Brand Showcase (Desktop) */}
      <aside className="hidden md:flex flex-col flex-1 relative overflow-hidden bg-slate-950 border-r border-slate-900 justify-center items-center p-12">
        
        {/* Background Ambient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-10 right-10 w-[400px] h-[300px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Content */}
        <div className="relative z-10 text-center space-y-6 max-w-lg">
          <div className="inline-flex items-center space-x-2 bg-cyan-950/80 border border-cyan-800/80 px-4 py-1.5 rounded-full text-xs font-mono text-cyan-400 shadow-cyan mb-2">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>AI-Powered Debating Arena</span>
          </div>

          <h1 className="text-5xl font-black text-white tracking-tight leading-none">
            Debate<span className="text-cyan-400">Live</span>
          </h1>

          <p className="text-slate-400 text-lg font-sans leading-relaxed">
            Master the Art of Structured Argument. Real-time 2-sided WebRTC video stage, server-authoritative timers & automated GPT-4o adjudication scorecards.
          </p>

          <div className="pt-8 flex justify-center items-center space-x-8 text-slate-500">
            <div className="flex flex-col items-center space-y-1">
              <Shield className="w-6 h-6 text-cyan-400" />
              <span className="text-xs font-mono">Server Timers</span>
            </div>
            <div className="flex flex-col items-center space-y-1">
              <Sparkles className="w-6 h-6 text-indigo-400" />
              <span className="text-xs font-mono">GPT-4o Rubric</span>
            </div>
            <div className="flex flex-col items-center space-y-1">
              <Trophy className="w-6 h-6 text-amber-400" />
              <span className="text-xs font-mono">ELO Standings</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Panel: Interactive Auth Card */}
      <main className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 relative bg-slate-900/40">
        
        <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-8 shadow-2xl backdrop-blur-xl space-y-6">
          
          {/* Mobile Header */}
          <div className="md:hidden text-center space-y-1">
            <h2 className="text-3xl font-black text-white">
              Debate<span className="text-cyan-400">Live</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">Structured Video Debating Platform</p>
          </div>

          {/* Tabbed Switcher (Sign In vs Create Account) */}
          <div className="flex border-b border-slate-800">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`flex-1 pb-3 text-center text-sm font-semibold font-mono transition-all ${
                mode === 'signin'
                  ? 'text-cyan-400 border-b-2 border-cyan-400 font-bold shadow-cyan'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 pb-3 text-center text-sm font-semibold font-mono transition-all ${
                mode === 'signup'
                  ? 'text-cyan-400 border-b-2 border-cyan-400 font-bold shadow-cyan'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Alert Banners */}
          {error && (
            <div className="bg-red-950/60 border border-red-800 text-red-300 p-3 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-300 p-3 rounded-lg text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Username Field (Required for Signup) */}
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-mono uppercase text-slate-300 font-bold">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <Input
                    required
                    type="text"
                    placeholder="e.g. LogicMaster99"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-9 bg-slate-950 border-slate-800 text-sm text-white"
                  />
                </div>
              </div>
            )}

            {/* Email / Identifier Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-mono uppercase text-slate-300 font-bold">
                {mode === 'signup' ? 'Email Address' : 'Email or Username'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <Input
                  required
                  type={mode === 'signup' ? 'email' : 'text'}
                  placeholder={mode === 'signup' ? 'name@domain.com' : 'Enter email or username'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 bg-slate-950 border-slate-800 text-sm text-white"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-mono uppercase text-slate-300 font-bold">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <Input
                  required
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-10 bg-slate-950 border-slate-800 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-400 text-slate-950 hover:bg-cyan-300 font-black font-mono text-sm py-6 shadow-cyanGlow mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-slate-950 border-t-transparent"></span>
                  Processing...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  {mode === 'signup' ? 'Create Account & Enter Arena' : 'Sign In to Debate Stage'}
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>

          {/* SSO / Alternative Auth Divider */}
          <div className="flex items-center my-4">
            <div className="flex-1 border-t border-slate-800"></div>
            <span className="px-3 font-mono text-[10px] text-slate-500 uppercase tracking-widest">
              OR CONTINUE WITH
            </span>
            <div className="flex-1 border-t border-slate-800"></div>
          </div>

          {/* Social SSO Mock Button */}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              // Demo quick signin for fast testing
              setEmail('proposer@debatelive.com');
              setPassword('demo_hash');
            }}
            className="w-full bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800 text-xs font-mono py-5 flex items-center justify-center gap-2"
          >
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>Use Demo Account (ProposerAlex)</span>
          </Button>

          {/* Footer Terms */}
          <p className="text-center font-mono text-[11px] text-slate-500 pt-2">
            By joining, you agree to our{' '}
            <Link href="/guidelines" className="text-cyan-400 hover:underline">
              Rules of Engagement & Adjudication Standards
            </Link>
          </p>

        </div>
      </main>

    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-cyber-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    }>
      <AuthPageContent />
    </Suspense>
  );
}
