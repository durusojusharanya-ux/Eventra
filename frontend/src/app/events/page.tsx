import Link from 'next/link';

// Helper to fetch events
async function getEvents() {
  try {
    const res = await fetch('http://localhost:5000/api/events', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Failed to fetch events');
    }
    return res.json();
  } catch (error: any) {
    console.error('Backend fetch failed, returning mock data:', error.message);
    const mockEvents = [
      { _id: '1', title: 'Global Hackathon 2026', description: 'A 48-hour global hackathon covering AI, Web3, and Open Source apps.', category: 'technical', date: '2026-06-15T09:00:00Z', capacity: 1000, isPaid: false, price: 0 },
      { _id: '2', title: 'Cultural Night: Aurora', description: 'A vibrant night of music, dance, and art. Experience the vibe.', category: 'cultural', date: '2026-05-10T18:00:00Z', capacity: 2000, isPaid: true, price: 150 },
      { _id: '3', title: 'TechX Symposium', description: 'Annual technology symposium on cloud computing and scaling.', category: 'technical', date: '2026-05-20T10:00:00Z', capacity: 300, isPaid: true, price: 250 },
      { _id: '4', title: 'Varsity Sports Meet', description: 'Inter-college sports tournament spanning tracks and basketball.', category: 'sports', date: '2026-04-28T08:00:00Z', capacity: 5000, isPaid: false, price: 0 },
      { _id: '5', title: 'AI & Robotics Workshop', description: 'Hands-on workshop teaching Machine Learning and robotics.', category: 'workshop', date: '2026-05-02T10:00:00Z', capacity: 50, isPaid: true, price: 400 },
      { _id: '6', title: 'Electronic Music Fest', description: 'Spectacular evening featuring top electronic DJs and laser shows.', category: 'cultural', date: '2026-08-20T20:00:00Z', capacity: 3000, isPaid: true, price: 500 }
    ];
    return { data: mockEvents }; // Return mock data on failure to display UI
  }
}

export default async function EventsPage(props: { searchParams?: Promise<{ category?: string }> }) {
  const searchParams = props.searchParams ? await props.searchParams : {};
  const currentCategory = searchParams?.category || 'all';

  const { data: events } = await getEvents();

  const filteredEvents = currentCategory === 'all' 
    ? events 
    : events.filter((e: any) => e.category === currentCategory);

  const categories = [
    { id: 'all', label: 'All Events' },
    { id: 'technical', label: 'Technical' },
    { id: 'cultural', label: 'Cultural' },
    { id: 'sports', label: 'Sports' },
    { id: 'workshop', label: 'Workshops' },
  ];

  return (
    <div className="w-full">
      <div className="mb-6 p-6 glass-panel flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-slide-up">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ fontFamily: 'var(--font-outfit)' }}>Discover Events</h1>
          <p className="text-gray-400">Find your next technical workshop or cultural fest.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <input 
            type="text" 
            placeholder="Search events..." 
            className="bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-brand-primary transition-colors w-full md:w-64"
          />
          <button className="btn-primary">Search</button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-3 mb-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
        {categories.map((cat) => (
          <Link 
            key={cat.id} 
            href={cat.id === 'all' ? '/events' : `/events?category=${cat.id}`}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
              currentCategory === cat.id 
                ? 'bg-brand-primary text-white shadow-[0_0_15px_rgba(126,34,206,0.4)]' 
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
            }`}
          >
            {cat.label}
          </Link>
        ))}
      </div>

      {filteredEvents.length === 0 ? (
        <div className="glass-panel p-10 text-center text-gray-400 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          No events found in the "{currentCategory}" category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          {filteredEvents.map((event: any, i: number) => (
            <div key={event._id} className="glass-panel overflow-hidden group hover:shadow-[0_0_20px_rgba(126,34,206,0.2)] transition-shadow duration-300 flex flex-col h-full fade-in" style={{ animationDelay: `${0.1 * i}s` }}>
              <div className="h-48 bg-gradient-to-br from-gray-800 to-brand-muted relative object-cover flex-shrink-0 flex items-center justify-center">
                <span className="text-white/10 uppercase tracking-widest text-xl font-bold">EVENTRA</span>
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium border border-white/10 uppercase tracking-wide">
                  {event.category}
                </div>
              </div>
              <div className="p-5 flex flex-col flex-grow">
                <h3 className="text-xl font-bold group-hover:text-brand-primary transition-colors mb-2 line-clamp-1">
                  {event.title}
                </h3>
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                  {event.description}
                </p>
                <div className="mt-auto">
                  <div className="flex items-center gap-2 mb-4 text-xs text-brand-secondary">
                    <span>{new Date(event.date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{event.capacity} capacity</span>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <span className={`font-bold ${event.isPaid ? 'text-brand-accent' : 'text-emerald-400'}`}>
                      {event.isPaid ? `₹${event.price}` : 'FREE'}
                    </span>
                    <Link href={`/events/${event._id}`} className="text-sm hover:text-white transition-colors underline underline-offset-4">
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
