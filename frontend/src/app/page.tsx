import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-primary/20 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-brand-secondary/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      <span className="px-4 py-1.5 rounded-full border border-brand-primary/30 bg-brand-primary/10 text-brand-primary text-sm font-medium mb-8 animate-fade-in">
        Elevating Campus Experiences
      </span>

      <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 animate-slide-up" style={{ fontFamily: 'var(--font-outfit)' }}>
        Discover the Next <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-secondary to-brand-primary">
          Big Event
        </span>
      </h1>

      <p className="max-w-2xl text-gray-400 text-lg md:text-xl mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        EVENTRA is the ultimate platform for college students and organizers to discover, manage, and scale world-class cultural, technical, and sports festivals.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <Link href="/events" className="btn-primary px-8 py-3 text-lg w-full sm:w-auto">
          Explore Events
        </Link>
        <Link href="/dashboard/organizer" className="glass-panel px-8 py-3 text-lg font-medium hover:bg-white/10 transition-colors w-full sm:w-auto">
          Host an Event
        </Link>
      </div>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl animate-fade-in" style={{ animationDelay: '0.4s' }}>
        {[
          { title: 'Lightning Fast', desc: 'One-click registrations and instant QR tickets.' },
          { title: 'Secure Checkouts', desc: 'Powered by Razorpay for seamless paid event ticketing.' },
          { title: 'Real-time Analytics', desc: 'Live dashboards for organizers to track attendance.' }
        ].map((feature, i) => (
          <div key={i} className="glass-panel p-6 text-left group hover:-translate-y-1 transition-transform duration-300">
            <h3 className="text-xl font-bold mb-2 group-hover:text-brand-primary transition-colors">{feature.title}</h3>
            <p className="text-gray-400 text-sm">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
