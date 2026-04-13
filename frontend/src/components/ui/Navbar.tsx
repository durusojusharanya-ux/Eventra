'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('student');
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Check initial state
    setIsLoggedIn(localStorage.getItem('userLoggedIn') === 'true');
    setUserRole(localStorage.getItem('userRole') || 'student');
  }, [pathname]); // Refresh state when route changes

  const handleLogout = () => {
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('userRole');
    localStorage.removeItem('currentUserEmail');
    setIsLoggedIn(false);
    router.push('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b-0 border-x-0 rounded-none bg-brand-dark/80 px-6 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 text-2xl font-bold tracking-tighter" style={{ fontFamily: 'var(--font-outfit)' }}>
        <span className="text-brand-primary">EVENT</span>RA.
      </Link>
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
        <Link href="/events" className="hover:text-white transition-colors">Discover</Link>
        {isLoggedIn && userRole === 'student' && (
          <Link href="/dashboard/student" className="hover:text-brand-primary transition-colors font-bold">Student Dashboard</Link>
        )}
        {isLoggedIn && userRole === 'admin' && (
          <Link href="/dashboard/organizer" className="hover:text-emerald-400 transition-colors font-bold">Admin Panel</Link>
        )}
        <Link href="/community" className="hover:text-white transition-colors">Community</Link>
      </div>
      <div className="flex items-center gap-4">
        {isLoggedIn ? (
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-emerald-400 hidden sm:inline-block">● Online</span>
            <button onClick={handleLogout} className="text-sm font-medium text-gray-400 hover:text-red-500 transition-colors">
              Sign Out
            </button>
          </div>
        ) : (
          <>
            <Link href="/login" className="text-sm font-medium hover:text-white transition-colors">Sign in</Link>
            <Link href="/register" className="btn-primary text-sm py-1.5 px-5">Join Now</Link>
          </>
        )}
      </div>
    </nav>
  );
}
