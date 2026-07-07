import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiMapPin, FiStar, FiHeart, FiMessageSquare } from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ListingCard, { ListingCardSkeleton } from '../components/ListingCard';
import PageLoader from '../components/PageLoader';

const ItemDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [myListings, setMyListings] = useState([]);
  const [offeredId, setOfferedId] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/listings/${id}`)
      .then(({ data }) => {
        setListing(data.listing);
        setRelated(data.relatedListings);
      })
      .catch(() => toast.error('Listing not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const openSwapModal = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.get(`/users/${user._id}`);
      setMyListings(data.listings.filter((l) => l._id !== id));
    } catch {}
    setShowModal(true);
  };

  const handleRequestSwap = async () => {
    setSubmitting(true);
    try {
      await api.post('/swaps', {
        requestedListingId: id,
        offeredListingId: offeredId || undefined,
        message,
      });
      toast.success('Swap request sent!');
      setShowModal(false);
      navigate('/dashboard?tab=swaps');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send swap request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!listing) return null;

  const isOwner = user && user._id === listing.owner._id;

  return (
    <div className="container section">
      <div className="grid" style={{ gridTemplateColumns: '1.1fr 0.9fr', gap: 48 }}>
        {/* Gallery */}
        <div>
          <div className="card" style={{ overflow: 'hidden', height: 460, marginBottom: 12 }}>
            <img src={listing.images[activeImg]?.url} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div className="flex gap-2">
            {listing.images.map((img, i) => (
              <button key={img.publicId} onClick={() => setActiveImg(i)} style={{
                width: 70, height: 70, borderRadius: 10, overflow: 'hidden', border: i === activeImg ? '2px solid var(--color-accent)' : '2px solid transparent', padding: 0, cursor: 'pointer',
              }}>
                <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div>
          <span className={`badge badge-${listing.status}`}>{listing.status}</span>
          <h1 className="font-display" style={{ fontSize: '2rem', margin: '12px 0 6px' }}>{listing.title}</h1>
          <div className="flex items-center gap-2 text-muted" style={{ marginBottom: 20 }}>
            <FiMapPin size={14} /> {listing.location} · {listing.brand} · Size {listing.size}
          </div>

          <div className="card" style={{ padding: 20, marginBottom: 20 }}>
            <div className="flex justify-between items-center">
              <div>
                <div className="text-muted" style={{ fontSize: '0.8rem' }}>Estimated Swap Value</div>
                <div className="font-display" style={{ fontSize: '1.6rem', color: 'var(--color-primary)' }}>₹{listing.estimatedValue}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="text-muted" style={{ fontSize: '0.8rem' }}>Swap Points</div>
                <div className="text-accent" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{listing.swapPoints}</div>
              </div>
            </div>
          </div>

          <p style={{ lineHeight: 1.7, marginBottom: 20 }}>{listing.description}</p>

          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
            {[['Category', listing.category], ['Condition', listing.condition], ['Gender', listing.gender], ['Views', listing.views]].map(([k, v]) => (
              <div key={k} style={{ background: 'var(--color-surface-alt)', borderRadius: 10, padding: '10px 14px' }}>
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>{k}</div>
                <div style={{ fontWeight: 600 }}>{v}</div>
              </div>
            ))}
          </div>

          {listing.tags?.length > 0 && (
            <div className="flex gap-2" style={{ marginBottom: 24, flexWrap: 'wrap' }}>
              {listing.tags.map((t) => (
                <span key={t} className="badge" style={{ background: 'var(--color-border)', color: 'var(--color-ink-soft)' }}>#{t}</span>
              ))}
            </div>
          )}

          {/* Owner */}
          <Link to={`/profile/${listing.owner._id}`} className="card flex items-center gap-3" style={{ padding: 16, marginBottom: 24 }}>
            <img src={listing.owner.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${listing.owner.name}`} alt="" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{listing.owner.name}</div>
              <div className="flex items-center gap-1 text-muted" style={{ fontSize: '0.82rem' }}>
                <FiStar size={13} fill="#c9a66b" color="#c9a66b" /> {listing.owner.ratingAverage?.toFixed(1) || 'New'} · {listing.owner.completedSwaps} swaps
              </div>
            </div>
          </Link>

          {!isOwner && (
            <div className="flex gap-3">
              <button className="btn btn-primary btn-block" onClick={openSwapModal} disabled={listing.status !== 'available'}>
                <FiMessageSquare /> Request Swap
              </button>
              <button className="btn btn-outline" onClick={async () => { if (!user) return navigate('/login'); await api.post(`/wishlist/${id}`); toast.success('Added to wishlist'); }}>
                <FiHeart />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div style={{ marginTop: 64 }}>
          <h2 className="font-display" style={{ fontSize: '1.5rem', marginBottom: 20 }}>You may also like</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
            {related.map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
        </div>
      )}

      {/* Swap request modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 16,
        }} onClick={() => setShowModal(false)}>
          <div className="card animate-in" style={{ maxWidth: 460, width: '100%', padding: 28 }} onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display" style={{ fontSize: '1.3rem', marginBottom: 16 }}>Request this swap</h3>
            <div className="field">
              <label>Offer one of your listings (optional)</label>
              <select className="input" value={offeredId} onChange={(e) => setOfferedId(e.target.value)}>
                <option value="">No specific item — negotiate in chat</option>
                {myListings.map((l) => <option key={l._id} value={l._id}>{l.title}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Message to owner</label>
              <textarea className="input" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Introduce yourself and explain the swap..." />
            </div>
            <div className="flex gap-3">
              <button className="btn btn-ghost btn-block" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary btn-block" onClick={handleRequestSwap} disabled={submitting}>
                {submitting ? <span className="spinner" /> : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetail;
