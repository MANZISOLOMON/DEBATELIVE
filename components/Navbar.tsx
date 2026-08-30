'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Radio, User, LogOut, LogIn, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AuthUser {
  id: string;
  email: string;
  username: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAuthUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    } catch (err) {
      console.error('Failed to fetch session user:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthUser();

    // Listen for custom auth-changed events
    const handleAuthChange = () => fetchAuthUser();
    window.addEventListener('auth-changed', handleAuthChange);
    return () => window.removeEventListener('auth-changed', handleAuthChange);
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/signout', { method: 'POST' });
      setUser(null);
      window.dispatchEvent(new Event('auth-changed'));
      router.push('/auth');
      router.refresh();
    } catch (err) {
      console.error('Signout error:', err);
    }
  };

  const navItems = [
    { href: '/', label: 'Explore Motions' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/leaderboard', label: 'Leaderboard' },
    { href: '/guidelines', label: 'Rules & Rubric' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
      <div className="flex items-center justify-between px-4 sm:px-8 py-3.5 max-w-[1440px] mx-auto">
        
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="bg-cyan-500/10 border border-cyan-400/30 p-1.5 rounded-lg group-hover:border-cyan-400 transition-colors shadow-cyan">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
          <span className="text-xl font-black tracking-tight text-white font-sans">
            Debate<span className="text-cyan-400">Live</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-sans text-xs font-semibold uppercase tracking-wider transition-all ${
                  isActive
                    ? 'text-cyan-400 border-b-2 border-cyan-400 pb-1 font-bold'
                    : 'text-slate-400 hover:text-white transition-colors'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Trailing Actions */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full text-xs text-slate-300 font-mono">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-cyan"></span>
            <span>LIVE PLATFORM</span>
          </div>

          <Link href="/debates/create">
            <Button size="sm" className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-mono text-xs shadow-cyan">
              Propose Motion
            </Button>
          </Link>

          {/* User Auth Controls */}
          {loading ? (
            <div className="w-8 h-8 rounded-full bg-slate-800 animate-pulse"></div>
          ) : user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
                <div className="w-6 h-6 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 flex items-center justify-center text-xs font-mono font-bold">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-mono text-slate-200 font-bold hidden sm:inline">
                  {user.username}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-900 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link href="/auth">
              <Button variant="outline" size="sm" className="border-cyan-500/40 text-cyan-400 hover:bg-cyan-950/40 font-mono text-xs">
                <LogIn className="w-3.5 h-3.5 mr-1" /> Sign In
              </Button>
            </Link>
          )}

        </div>

      </div>
    </header>
  );
}
