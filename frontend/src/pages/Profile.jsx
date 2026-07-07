import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FiStar, FiMapPin, FiAward } from 'react-icons/fi';
import api from '../api/axios';
import PageLoader from '../components/PageLoader';
import ListingCard from '../components/ListingCard';

const Profile = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/users/${id}`).then(({ data }) => setData(data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;
  if (!data) return null;
  const { user, listings, reviews } = data;

  return (
    <div className="container section">
      <div className="card" style={{ padding: 32, marginBottom: 32, textAlign: 'center' }}>
        <img src={user.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} alt="" style={{ width: 96, height: 96, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 16px', border: '3px solid var(--color-accent)' }} />
        <h1 className="font-display" style={{ fontSize: '1.7rem' }}>{user.name}</h1>
        {user.location && <div className="flex items-center justify-center gap-1 text-muted" style={{ marginTop: 6 }}><FiMapPin size={14} /> {user.location}</div>}
        {user.bio && <p className="text-muted" style={{ maxWidth: 460, margin: '16px auto 0' }}>{user.bio}</p>}
        <div className="flex items-center justify-center gap-6" style={{ marginTop: 24 }}>
          <div>
            <div className="font-display" style={{ fontSize: '1.4rem' }}>{user.completedSwaps}</div>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>Completed Swaps</div>
          </div>
          <div>
            <div className="flex items-center gap-1 font-display" style={{ fontSize: '1.4rem' }}>
              <FiStar fill="#c9a66b" color="#c9a66b" size={18} /> {user.ratingAverage?.toFixed(1) || 'New'}
            </div>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>{user.ratingCount} reviews</div>
          </div>
          <div>
            <div className="font-display" style={{ fontSize: '1.4rem' }}>{listings.length}</div>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>Active Listings</div>
          </div>
        </div>
        {user.achievements?.length > 0 && (
          <div className="flex items-center justify-center gap-2" style={{ marginTop: 20, flexWrap: 'wrap' }}>
            {user.achievements.map((a) => (
              <span key={a} className="badge" style={{ background: 'rgba(201,166,107,0.15)', color: 'var(--color-accent-dark)' }}><FiAward size={12} /> {a}</span>
            ))}
          </div>
        )}
      </div>

      <h2 className="font-display" style={{ fontSize: '1.4rem', marginBottom: 16 }}>Current Listings</h2>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20, marginBottom: 40 }}>
        {listings.map((l) => <ListingCard key={l._id} listing={l} />)}
        {listings.length === 0 && <p className="text-muted">No active listings right now.</p>}
      </div>

      <h2 className="font-display" style={{ fontSize: '1.4rem', marginBottom: 16 }}>Reviews</h2>
      <div className="flex flex-col gap-3">
        {reviews.map((r) => (
          <div key={r._id} className="card" style={{ padding: 16 }}>
            <div className="flex items-center gap-2" style={{ marginBottom: 6 }}>
              <img src={r.reviewer.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${r.reviewer.name}`} alt="" style={{ width: 28, height: 28, borderRadius: '50%' }} />
              <span style={{ fontWeight: 600 }}>{r.reviewer.name}</span>
              <span style={{ color: '#c9a66b' }}>{'★'.repeat(r.rating)}</span>
            </div>
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>{r.comment}</p>
          </div>
        ))}
        {reviews.length === 0 && <p className="text-muted">No reviews yet.</p>}
      </div>
    </div>
  );
};

export default Profile;
