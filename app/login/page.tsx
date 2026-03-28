'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) return;
    setLoading(true);
    setError('');
    try {
      const { error: err } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/api/auth/callback` },
      });
      if (err) throw err;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send link');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-8"
      style={{ background: 'var(--color-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm glass-panel rounded-2xl p-8 space-y-6"
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center node-glow-hub"
            style={{ background: 'rgba(150,255,150,0.1)', border: '1px solid var(--color-node-hub)' }}
          >
            <Zap size={24} style={{ color: 'var(--color-node-hub)' }} />
          </div>
          <h1 className="text-xl font-mono font-bold" style={{ color: 'var(--color-text)' }}>
            NetCrawl
          </h1>
          <p className="text-xs font-mono text-center" style={{ color: 'var(--color-text-muted)' }}>
            Programmable Network Explorer
          </p>
        </div>

        {!configured && (
          <div
            className="flex items-start gap-3 px-4 py-3 rounded-xl"
            style={{ background: 'rgba(255,200,0,0.1)', border: '1px solid rgba(255,200,0,0.3)' }}
          >
            <AlertCircle size={16} style={{ color: 'hsl(45, 90%, 55%)', flexShrink: 0, marginTop: 1 }} />
            <p className="text-xs font-mono" style={{ color: 'hsl(45, 90%, 55%)' }}>
              Auth is not configured. You can still play without an account — your progress saves locally.
            </p>
          </div>
        )}

        {sent ? (
          <div className="text-center space-y-3">
            <Mail size={32} style={{ color: 'var(--color-accent)', margin: '0 auto' }} />
            <p className="text-sm font-mono" style={{ color: 'var(--color-text)' }}>
              Check your email!
            </p>
            <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
              We sent a magic link to <strong>{email}</strong>
            </p>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest mb-2" style={{ color: 'var(--color-text-muted)' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                disabled={!configured}
                className="w-full px-4 py-3 rounded-xl text-sm font-mono transition-all duration-150 outline-none"
                style={{
                  background: 'var(--color-surface-2)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text)',
                  minHeight: 44,
                }}
              />
            </div>

            {error && (
              <p className="text-xs font-mono" style={{ color: 'var(--color-danger)' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !configured}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-mono font-bold text-sm transition-all duration-150 hover:opacity-90"
              style={{
                background: configured ? 'var(--color-accent)' : 'var(--color-surface-2)',
                color: configured ? 'var(--color-bg)' : 'var(--color-text-muted)',
                cursor: configured ? 'pointer' : 'not-allowed',
                minHeight: 44,
              }}
            >
              {loading ? 'Sending...' : 'Send Magic Link'}
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        <div className="text-center">
          <Link
            href="/game"
            className="text-xs font-mono transition-colors hover:opacity-80"
            style={{ color: 'var(--color-accent)' }}
          >
            Play without account →
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
