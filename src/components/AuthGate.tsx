/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lock, Sparkles, ShieldCheck, Mail, AlertCircle, ArrowRight, KeyRound } from 'lucide-react';

interface AuthGateProps {
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string, name: string) => Promise<void>;
  onGoogleSignIn?: () => Promise<void>;
}

export default function AuthGate({ onSignIn, onSignUp, onGoogleSignIn }: AuthGateProps) {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (activeTab === 'signup') {
      if (!name) {
        setError("Please enter your name.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters long.");
        return;
      }
    }

    setLoading(true);
    try {
      if (activeTab === 'signin') {
        await onSignIn(email, password);
      } else {
        await onSignUp(email, password, name);
      }
    } catch (err: any) {
      console.error("Authentication Error:", err);
      setError(err.message || "An authentication error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center max-w-xl mx-auto font-sans animate-in fade-in zoom-in-95 duration-300" id="scholarly-auth-gate">
      <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-purple-400 p-[2px] shadow-lg shadow-purple-500/10 mb-6">
        <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
          <Lock className="w-6 h-6 text-purple-600 animate-pulse" />
        </div>
      </div>

      <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight mb-2">
        Access Celesté Workspace
      </h1>
      
      <p className="text-xs text-slate-500 leading-relaxed max-w-sm mb-6">
        Log in or register with your email and password to access your secure R&D ledger and collaboration space.
      </p>

      {/* Trust Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md mb-6 text-left">
        <div className="flex gap-2.5 p-3 bg-white rounded-xl border border-slate-200/50 shadow-xs">
          <ShieldCheck className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-slate-800">Secure Escrow Protection</span>
            <span className="text-[9px] text-slate-400 mt-0.5">Platform service and milestone-gated payment releases.</span>
          </div>
        </div>

        <div className="flex gap-2.5 p-3 bg-white rounded-xl border border-slate-200/50 shadow-xs">
          <Sparkles className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-slate-800">AI Research Matchmaking</span>
            <span className="text-[9px] text-slate-400 mt-0.5">Automated proposal reviews and researcher matches.</span>
          </div>
        </div>
      </div>

      <div className="w-full max-w-md bg-white border border-slate-200/60 rounded-2xl p-6 shadow-xs text-left">
        {/* Tab Switcher */}
        <div className="flex border-b border-slate-100 mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('signin');
              setError(null);
            }}
            className={`flex-1 pb-3 text-xs font-bold tracking-wider font-mono uppercase text-center border-b-2 transition-all cursor-pointer ${
              activeTab === 'signin'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('signup');
              setError(null);
            }}
            className={`flex-1 pb-3 text-xs font-bold tracking-wider font-mono uppercase text-center border-b-2 transition-all cursor-pointer ${
              activeTab === 'signup'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Register
          </button>
        </div>

        {/* Google Sign-In Button Option */}
        {onGoogleSignIn && (
          <div className="mb-5">
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                setError(null);
                setLoading(true);
                try {
                  await onGoogleSignIn();
                } catch (err: any) {
                  setError(err.message || "Google sign-in failed. Please try again.");
                } finally {
                  setLoading(false);
                }
              }}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-xs font-bold font-mono tracking-wider transition-all cursor-pointer shadow-xs active:scale-98"
            >
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{activeTab === 'signin' ? 'SIGN IN WITH GOOGLE' : 'REGISTER WITH GOOGLE'}</span>
            </button>

            <div className="flex items-center my-5">
              <div className="flex-1 border-t border-slate-100" />
              <span className="px-3 text-[9.5px] font-bold text-slate-400 tracking-wider uppercase font-mono bg-white">or use email</span>
              <div className="flex-1 border-t border-slate-100" />
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-200 rounded-xl mb-4 text-xs text-red-600">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'signup' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-700 tracking-wider uppercase mb-1.5 font-mono">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Dr. Marie Curie"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-slate-50/50"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-700 tracking-wider uppercase mb-1.5 font-mono">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                placeholder="scholar@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-slate-50/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 tracking-wider uppercase mb-1.5 font-mono">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-slate-50/50"
              />
            </div>
          </div>

          {activeTab === 'signup' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-700 tracking-wider uppercase mb-1.5 font-mono">Confirm Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-slate-50/50"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold font-mono tracking-wider transition-all cursor-pointer shadow-xs active:scale-98"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>{activeTab === 'signin' ? 'SIGN IN TO CELESTÉ' : 'REGISTER & CREATE ACCOUNT'}</span>
                <ArrowRight className="w-4 h-4 text-purple-200" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
