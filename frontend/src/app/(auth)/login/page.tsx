'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        // Feature 8: Security Link established
        localStorage.setItem('userLoggedIn', 'true');
        localStorage.setItem('userToken', data.token);
        localStorage.setItem('currentUserEmail', data.email);
        localStorage.setItem('userRole', data.role === 'organizer' ? 'admin' : 'student');
        
        if (data.isOffline) {
          alert('CONNECTED: Zero-Config Resilience Mode Activated.');
        }

        router.push(data.role === 'organizer' ? '/dashboard/organizer' : '/events');
      } else {
        alert(data.message || 'Login failed. Check server status.');
      }
    } catch (err) {
      alert('CRITICAL: Authentication Server Unreachable. Please check your backend connection.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="glass-panel p-8 w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-gray-400 text-sm">Sign in to manage your events and registrations</p>
        </div>
        
        <form className="space-y-4" onSubmit={handleLogin}>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
            <input 
              name="email"
              type="email" 
              className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-brand-primary transition-colors text-white"
              placeholder="student@college.edu"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <input 
              name="password"
              type="password" 
              className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-brand-primary transition-colors text-white"
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full mt-6 py-3">
            Sign In
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Don't have an account?{' '}
          <Link href="/register" className="text-brand-primary hover:text-brand-primary-hover font-medium underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
