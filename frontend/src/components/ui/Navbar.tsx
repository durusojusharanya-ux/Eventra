'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

import { io } from 'socket.io-client';

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('student');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsLoggedIn(localStorage.getItem('userLoggedIn') === 'true');
    setUserRole(localStorage.getItem('userRole') || 'student');

    const socket = io('http://localhost:5000');
    
    socket.on('new-comment', (data) => {
      setNotifications(prev => [data, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('userRole');
    localStorage.removeItem('currentUserEmail');
    setIsLoggedIn(false);
    router.push('/');
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
      scrolled 
        ? 'py-4 bg-brand-dark/80 backdrop-blur-xl border-b border-white/10 shadow-2xl' 
        : 'py-6 bg-transparent border-b border-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-xl flex items-center justify-center font-black text-white text-xl shadow-[0_0_20px_rgba(126,34,206,0.5)] group-hover:rotate-12 transition-transform">E</div>
          <span className="text-2xl font-black tracking-tighter text-white group-hover:text-brand-primary transition-colors">EVENTRA</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-bold uppercase tracking-widest">
          <Link href="/events" className="text-gray-400 hover:text-white transition-colors">Discover</Link>
          {isLoggedIn && (
            <Link href={userRole === 'admin' ? '/dashboard/organizer' : '/dashboard/student'} className="text-gray-400 hover:text-white transition-colors">
              Dashboard
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4 relative">
          {isLoggedIn && userRole === 'admin' && (
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-brand-primary/20 border border-brand-primary/50 rounded-full animate-pulse shadow-[0_0_15px_rgba(126,34,206,0.2)]">
              <span className="w-1.5 h-1.5 bg-brand-primary rounded-full"></span>
              <span className="text-[10px] font-bold text-brand-primary uppercase tracking-tighter">Admin Control</span>
            </div>
          )}

          {isLoggedIn && (
            <div className="relative group">
              <button 
                onClick={() => setShowNotifs(!showNotifs)}
                className={`p-2 rounded-lg transition-all duration-300 ${notifications.length > 0 ? 'bg-brand-accent/20 text-brand-accent animate-bounce' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                🔔
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-brand-accent rounded-full border-2 border-brand-dark shadow-[0_0_10px_rgba(244,63,94,0.6)]"></span>
                )}
              </button>
              
              {showNotifs && notifications.length > 0 && (
                <div className="absolute top-full right-0 mt-4 w-72 glass-panel p-4 z-50 animate-fade-in origin-top-right border-brand-primary/30">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-brand-secondary mb-3 pb-2 border-b border-white/5">Recent Activity</h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {notifications.map((n, i) => (
                      <div key={i} className="text-[11px] bg-white/5 p-2 rounded border-l-2 border-l-brand-primary animate-slide-up">
                        <p className="font-bold text-white mb-1">{n.userName}</p>
                        <p className="text-gray-400 leading-relaxed font-light">{n.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {isLoggedIn ? (
            <div className="flex items-center gap-4 ml-2">
              <span className="text-[10px] font-bold text-emerald-400 hidden sm:inline-block animate-pulse uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span> Online
              </span>
              <button onClick={handleLogout} className="text-sm font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-widest border border-white/5 px-4 py-1.5 rounded-full hover:bg-white/5">
                Exit
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <Link href="/login" className="text-sm font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors">Sign in</Link>
              <Link href="/register" className="btn-primary text-[10px] py-1.5 px-6 uppercase tracking-widest">Join Elite</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
