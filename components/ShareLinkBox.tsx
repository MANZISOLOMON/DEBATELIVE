'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, Check } from 'lucide-react';

export default function ShareLinkBox({ debateId }: { debateId: string }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/debates/${debateId}`
    : `http://localhost:3000/debates/${debateId}`;

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-xl max-w-md w-full space-y-4 shadow-xl">
      <h3 className="text-lg font-semibold text-white flex items-center justify-between">
        <span>Invite Your Opponent</span>
        <span className="text-xs bg-cyan-950 text-cyan-400 border border-cyan-800/60 px-2 py-0.5 rounded-full font-mono uppercase">
          Live Link
        </span>
      </h3>
      <p className="text-sm text-slate-400">
        Share this unique room link with someone to challenge them on this motion.
      </p>
      <div className="flex items-center space-x-2">
        <Input 
          readOnly 
          value={shareUrl} 
          className="bg-slate-950 border-slate-700 text-slate-300 text-sm font-mono" 
        />
        <Button onClick={handleCopy} className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 shrink-0 font-bold">
          {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  );
}
