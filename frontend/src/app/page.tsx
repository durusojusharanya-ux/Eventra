'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Outfit } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'] });

export default function Home() {
  const [tickerIndex, setTickerIndex] = useState(0);
  const activities = [
    "Arjun from CSE just booked Cultural Night! 🎸",
    "New Registration for AI Workshop by Priya 🤖",
    "Global Hackathon list updated: 450+ Teams 🏆",
    "Sneha (IT) joined Varsity Sports Meet 🏀",
    "Trending: Electronic Music Fest (80% Full) ⚡"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % activities.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-[90vh] flex flex-col items-center justify-center pt-20 overflow-hidden">
      {/* Cinematic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] mesh-blob bg-brand-primary" />
      <div className="absolute bottom-[-10%] right-[-10%] mesh-blob bg-brand-secondary opacity-30" />
      <div className="absolute top-[20%] right-[10%] mesh-blob bg-brand-accent opacity-20 w-[300px] h-[300px]" />

      {/* Live Activity Ticker */}
      <div className="absolute top-24 z-10 animate-fade-in">
        <div className="glass-panel px-6 py-2 flex items-center gap-3 border-brand-primary/20">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent"></span>
          </span>
          <p className="text-xs font-bold tracking-wider text-gray-300 uppercase">
            {activities[tickerIndex]}
          </p>
        </div>
      </div>

      <div className="relative z-10 text-center px-6 max-w-6xl mx-auto">
        <span className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-brand-secondary text-xs font-bold uppercase tracking-widest mb-8 animate-fade-in">
          The Future of Campus Life
        </span>

        <h1 className={`text-6xl md:text-8xl font-black tracking-tighter mb-8 animate-slide-up ${outfit.className}`}>
          SCALE YOUR <br />
          <span className="text-gradient">COLLEGE VIBE</span>
        </h1>

        <p className="max-w-2xl mx-auto text-gray-400 text-lg md:text-xl mb-12 animate-slide-up leading-relaxed" style={{ animationDelay: '0.1s' }}>
          Eventra is the premium OS for university ecosystems. Discover high-octane fests, secure your tickets with one click, and manage global registrations in real-time.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <Link href="/events" className="btn-primary flex items-center gap-2 group">
            Explore Events
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <Link href="/dashboard/organizer" className="btn-secondary group">
            Host Experience
          </Link>
        </div>

        {/* Premium Stats/Proof Grid */}
        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8 w-full animate-fade-in" style={{ animationDelay: '0.4s' }}>
          {[
            { 
              title: 'Individual QR Tickets', 
              desc: 'Every team member gets a unique ledger entry and secure QR code.',
              icon: '🎫'
            },
            { 
              title: 'Universal God Mode', 
              desc: 'Complete administrative oversight with live registration tracking.',
              icon: '👑'
            },
            { 
              title: 'Real-time Signal', 
              desc: 'Socket-powered notifications and instant discussion board updates.',
              icon: '📡'
            }
          ].map((feature, i) => (
            <div key={i} className="glass-panel-hover p-8 text-left group">
              <div className="text-4xl mb-6 group-hover:scale-125 transition-transform duration-500 origin-left">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
