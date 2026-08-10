import React from 'react';
import { ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export default function LandingPage({ onGoogleSignIn }) {
  return (
    <div className="min-h-screen w-full bg-white text-[#1F2937] flex flex-col font-sans selection:bg-[#9E0047] selection:text-white">
      {/* Header Bar */}
      <header className="w-full bg-[#9E0047] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/pramiti-logo.png"
              alt="Pramiti Logo"
              className="w-10 h-10 rounded-2xl object-cover shadow-lg border border-white/30"
            />
            <span className="text-xl font-bold tracking-tight text-white">Pramiti</span>
          </div>

          <button
            onClick={onGoogleSignIn}
            className="bg-white hover:bg-rose-50 text-[#9E0047] font-semibold px-4 py-2 rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-2 text-sm cursor-pointer border border-white/40"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            Sign In w/ Google
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-5xl mx-auto px-6 pt-12 pb-20 flex flex-col items-center text-center">
        {/* Brand App Logo Showcase */}
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden shadow-2xl shadow-[#9E0047]/25 border border-[#D82B6B]/40 mb-6 p-1 bg-gradient-to-b from-[#9E0047]/20 via-[#D82B6B]/15 to-rose-300/30 transform hover:scale-105 transition-transform">
          <img src="/pramiti-logo.png" alt="Pramiti AI Logo" className="w-full h-full object-cover rounded-2xl" />
        </div>

        {/* Feature Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FDE8E8] border border-[#D82B6B]/40 text-[#9E0047] text-xs font-semibold mb-8 shadow-sm">
          <Zap className="w-3.5 h-3.5 text-[#9E0047]"/>
          <span>Multi-Model AI Router · Groq + Gemini + OpenRouter</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#1F2937] leading-[1.15] mb-6 max-w-4xl">
          Real Knowledge.{' '}
          <span className="bg-gradient-to-r from-[#9E0047] via-[#D82B6B] to-rose-500 bg-clip-text text-transparent">
            Instant Answers.
          </span>{' '}
          Zero Clutter.
        </h1>

        {/* Subtitle */}
        <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed mb-10">
          The developer-focused AI assistant created by <span className="text-[#9E0047] font-semibold">Aman Mishra</span>. Built with real-time token streaming, multi-tier provider failover, and automated 7-day privacy retention.
        </p>

        {/* Main CTA */}
        <div className="flex flex-col items-center gap-4 w-full max-w-sm mb-12">
          <button
            onClick={onGoogleSignIn}
            className="w-full bg-[#9E0047] hover:bg-[#800039] text-white font-semibold text-base py-3.5 px-6 rounded-xl shadow-xl shadow-[#9E0047]/30 transition-all transform hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-3 cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            Continue with Google
            <ArrowRight className="w-4 h-4 ml-1"/>
          </button>

          <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
            <ShieldCheck className="w-4 h-4 text-[#10B981]"/>
            <span>Free Forever · No Passwords · Auto-purged in 7 Days</span>
          </div>
        </div>

        {/* Terminal Code Mockup Block */}
        <div className="w-full max-w-3xl rounded-2xl bg-[#111827] border border-[#334155] shadow-2xl overflow-hidden text-left">
          <div className="bg-[#1E293B] px-4 py-3 border-b border-[#334155] flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-xs text-[#CBD5E1] font-mono ml-2">pramiti-engine.js</span>
          </div>
          <div className="p-5 font-mono text-xs sm:text-sm text-[#F8FAFC] leading-relaxed overflow-x-auto bg-[#090D16]">
            <p className="text-[#818CF8]">// Priority Fallback Engine</p>
            <p className="text-[#CBD5E1]">
              <span className="text-[#C084FC]">const</span> router = createAIRouter([
              <span className="text-[#10B981]">'Groq-Llama-3.3'</span>, 
              <span className="text-[#10B981]">'Gemini-2.0-Flash'</span>, 
              <span className="text-[#10B981]">'OpenRouter'</span>
              ]);
            </p>
            <p className="mt-2 text-[#CBD5E1]">
              <span className="text-[#C084FC]">await</span> router.streamResponse(&#123; prompt, user &#125;);
            </p>
            <p className="mt-2 text-[#10B981]">🟢 Streaming 120 tokens/sec via SSE...</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 border-t border-[#334155]/40 text-center text-xs text-[#CBD5E1] bg-[#090D16]">
        © 2026 Pramiti. All rights reserved. Built by Aman Mishra.
      </footer>
    </div>
  );
}
