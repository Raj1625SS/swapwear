import { Link } from 'react-router-dom';
import { FiHeart, FiMapPin } from 'react-icons/fi';
import { useState } from 'react';

export const ListingCardSkeleton = () => (
  <div className="card" style={{ overflow: 'hidden' }}>
    <div className="skeleton" style={{ height: 240, borderRadius: 0 }} />
    <div style={{ padding: 16 }}>
      <div className="skeleton" style={{ height: 16, width: '70%', marginBottom: 10 }} />
      <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 14 }} />
      <div className="skeleton" style={{ height: 32, width: '100%' }} />
    </div>
  </div>
);

const badgeClass = {
  available: 'badge-available',
  pending: 'badge-pending',
  swapped: 'badge-swapped',
};

const ListingCard = ({ listing, onToggleLike, isLiked }) => {
  const [liked, setLiked] = useState(isLiked);

  const handleLike = (e) => {
    e.preventDefault();
    setLiked((l) => !l);
    onToggleLike?.(listing._id);
  };

  return (
    <Link to={`/listing/${listing._id}`} className="card card-hover animate-in" style={{ overflow: 'hidden', display: 'block' }}>
      <div style={{ position: 'relative', height: 240, overflow: 'hidden', background: 'var(--color-surface-alt)' }}>
        <img
          src={listing.images?.[0]?.url}
          alt={listing.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 400ms' }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.06)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        />
        <span className={`badge ${badgeClass[listing.status] || 'badge-available'}`} style={{ position: 'absolute', top: 12, left: 12 }}>
          {listing.status}
        </span>
        <button
          onClick={handleLike}
          aria-label="Save to wishlist"
          style={{
            position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: '50%',
            border: 'none', background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}
        >
          <FiHeart size={16} fill={liked ? '#c9a66b' : 'none'} color={liked ? '#c9a66b' : '#1b1f1d'} />
        </button>
      </div>
      <div style={{ padding: 16 }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 4 }}>
          <span className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>{listing.brand}</span>
          <span className="text-accent" style={{ fontSize: '0.8rem', fontWeight: 700 }}>{listing.swapPoints ?? Math.round(listing.estimatedValue * 0.8)} pts</span>
        </div>
        <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }} className="truncate-2">{listing.title}</h3>
        <div className="flex items-center gap-2 text-muted" style={{ fontSize: '0.82rem' }}>
          <FiMapPin size={13} /> {listing.location} · {listing.size} · {listing.condition}
        </div>
      </div>
    </Link>
  );
};

export default ListingCard;
