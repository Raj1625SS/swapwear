import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { FiRepeat, FiUpload, FiMessageCircle, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import api from '../api/axios';
import ListingCard, { ListingCardSkeleton } from '../components/ListingCard';

const categories = [
  { name: 'Tops', emoji: '👕' },
  { name: 'Dresses', emoji: '👗' },
  { name: 'Outerwear', emoji: '🧥' },
  { name: 'Footwear', emoji: '👞' },
  { name: 'Ethnic Wear', emoji: '🥻' },
  { name: 'Accessories', emoji: '👜' },
];

const steps = [
  { icon: FiUpload, title: 'List your item', desc: 'Snap a few photos, describe the piece, and set its swap value.' },
  { icon: FiRepeat, title: 'Find a match', desc: 'Browse listings or receive swap requests from other members.' },
  { icon: FiMessageCircle, title: 'Chat & agree', desc: 'Message in real time to confirm details and logistics.' },
  { icon: FiCheckCircle, title: 'Swap complete', desc: 'Exchange items and leave a review to build your reputation.' },
];

const testimonials = [
  { name: 'Ananya R.', quote: 'I refreshed my entire festive wardrobe without spending a rupee. SwapWear is addictive.', role: 'Kolkata' },
  { name: 'Rohit M.', quote: 'The swap value estimate makes trading fair and fast. Found a leather jacket I love.', role: 'Bengaluru' },
  { name: 'Priya D.', quote: 'Real-time chat made coordinating pickup so easy. Better than any resale app I have used.', role: 'Pune' },
];

const Landing = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ swaps: 12480, members: 34210, items: 58900, co2: 21.4 });

  useEffect(() => {
    api.get('/listings?limit=8&sort=-views')
      .then(({ data }) => setFeatured(data.listings))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* HERO */}
      <section style={{
        background: `linear-gradient(135deg, var(--color-secondary) 0%, #ece6d8 100%)`,
        padding: '96px 0 72px',
      }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 48, alignItems: 'center' }}>
          <div className="animate-in">
            <span className="badge" style={{ background: 'rgba(201,166,107,0.18)', color: 'var(--color-accent-dark)', marginBottom: 20 }}>
              Circular Fashion Marketplace
            </span>
            <h1 className="font-display" style={{ fontSize: 'clamp(2.4rem, 5vw, 3.6rem)', lineHeight: 1.1, marginBottom: 20 }}>
              Swap clothes,<br /> not cash.
            </h1>
            <p className="text-muted" style={{ fontSize: '1.1rem', maxWidth: 480, marginBottom: 32, lineHeight: 1.6 }}>
              Trade pre-loved fashion with a community that values style and sustainability.
              List what you no longer wear, discover what you'll love next.
            </p>
            <div className="flex gap-3">
              <Link to="/browse" className="btn btn-primary">Start Browsing <FiArrowRight /></Link>
              <Link to="/register" className="btn btn-outline">Join Free</Link>
            </div>
            <div className="flex gap-4" style={{ marginTop: 48 }}>
              {[[`${(stats.swaps / 1000).toFixed(1)}k+`, 'Swaps completed'], [`${(stats.members / 1000).toFixed(0)}k+`, 'Members'], [`${stats.co2}t`, 'CO₂ saved']].map(([val, label]) => (
                <div key={label}>
                  <div className="font-display" style={{ fontSize: '1.6rem', color: 'var(--color-primary)' }}>{val}</div>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="animate-in" style={{ position: 'relative' }}>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16,
            }}>
              <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500&q=80" alt="fashion" style={{ borderRadius: 20, height: 260, objectFit: 'cover' }} />
              <img src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&q=80" alt="fashion" style={{ borderRadius: 20, height: 200, objectFit: 'cover', marginTop: 40 }} />
              <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&q=80" alt="fashion" style={{ borderRadius: 20, height: 200, objectFit: 'cover' }} />
              <img src="https://images.unsplash.com/photo-1516762689617-e1cffcef479d?w=500&q=80" alt="fashion" style={{ borderRadius: 20, height: 260, objectFit: 'cover', marginTop: -40 }} />
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="container">
          <h2 className="font-display" style={{ fontSize: '1.9rem', marginBottom: 8 }}>Shop by Category</h2>
          <p className="text-muted" style={{ marginBottom: 32 }}>Curated closets across every style.</p>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16 }}>
            {categories.map((c) => (
              <Link key={c.name} to={`/browse?category=${encodeURIComponent(c.name)}`} className="card card-hover" style={{ padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>{c.emoji}</div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{c.name}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="section" style={{ background: 'var(--color-surface-alt)' }}>
        <div className="container">
          <div className="flex justify-between items-center" style={{ marginBottom: 32 }}>
            <div>
              <h2 className="font-display" style={{ fontSize: '1.9rem', marginBottom: 8 }}>Featured Finds</h2>
              <p className="text-muted">Popular pieces our community is loving right now.</p>
            </div>
            <Link to="/browse" className="btn btn-outline btn-sm">View all</Link>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <ListingCardSkeleton key={i} />)
              : featured.slice(0, 4).map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" id="how-it-works">
        <div className="container">
          <h2 className="font-display" style={{ fontSize: '1.9rem', marginBottom: 8, textAlign: 'center' }}>How SwapWear Works</h2>
          <p className="text-muted" style={{ textAlign: 'center', marginBottom: 40 }}>Four simple steps to a smarter wardrobe.</p>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
            {steps.map((s, i) => (
              <div key={s.title} className="card" style={{ padding: 28, textAlign: 'center' }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%', background: 'var(--color-primary)', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                }}>
                  <s.icon size={22} />
                </div>
                <div className="text-accent" style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: 6 }}>STEP {i + 1}</div>
                <h4 style={{ marginBottom: 8, fontSize: '1.05rem' }}>{s.title}</h4>
                <p className="text-muted" style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section" style={{ background: 'var(--color-primary)', color: '#fff' }} id="testimonials">
        <div className="container">
          <h2 className="font-display" style={{ fontSize: '1.9rem', marginBottom: 40, textAlign: 'center', color: '#fff' }}>Loved by Swappers</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {testimonials.map((t) => (
              <div key={t.name} style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 28 }}>
                <p style={{ fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 20, opacity: 0.9 }}>"{t.quote}"</p>
                <div style={{ fontWeight: 700 }}>{t.name}</div>
                <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>{t.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" id="about">
        <div className="container" style={{
          background: 'var(--color-accent)', borderRadius: 24, padding: '56px 40px',
          textAlign: 'center', color: '#1b1f1d',
        }}>
          <h2 className="font-display" style={{ fontSize: '2rem', marginBottom: 12 }}>Ready to swap your first piece?</h2>
          <p style={{ marginBottom: 28, opacity: 0.85 }}>Join thousands of members trading style sustainably.</p>
          <Link to="/register" className="btn btn-primary">Create your free account</Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
