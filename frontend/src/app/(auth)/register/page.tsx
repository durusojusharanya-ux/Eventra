'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as string;

    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        localStorage.setItem('userLoggedIn', 'true');
        localStorage.setItem('userToken', data.token);
        localStorage.setItem('currentUserEmail', data.email);
        localStorage.setItem('userRole', data.role === 'organizer' ? 'admin' : 'student');
        
        router.push(data.role === 'organizer' ? '/dashboard/organizer' : '/events');
      } else {
        alert(data.message || 'Registration failed.');
      }
    } catch (err) {
      alert('Network Error connecting to Eventra Backend.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] py-8">
      <div className="glass-panel p-8 w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Create Account</h1>
          <p className="text-gray-400 text-sm">Join EVENTRA to start booking events</p>
        </div>
        
        <form className="space-y-4" onSubmit={handleRegister}>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
            <input 
              name="name"
              type="text" 
              className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-brand-primary transition-colors text-white"
              placeholder="John Doe"
              required
            />
          </div>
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Role</label>
              <select name="role" className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-brand-primary transition-colors text-white appearance-none">
                <option value="student">Student</option>
                <option value="organizer">Organizer</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Year</label>
              <select className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-brand-primary transition-colors text-white appearance-none">
                <option value="first">1st Year</option>
                <option value="second">2nd Year</option>
                <option value="third">3rd Year</option>
                <option value="fourth">4th Year</option>
              </select>
            </div>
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
          <button type="submit" className="btn-primary w-full mt-6 py-3 shadow-[0_0_15px_rgba(126,34,206,0.3)] animate-pulse hover:animate-none">
            Register & Sign In
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-brand-primary hover:text-brand-primary-hover font-medium underline underline-offset-4">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
