import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiUser, FiGrid, FiRepeat, FiHeart, FiBell, FiBarChart2, FiTrash2, FiMessageCircle,
} from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PageLoader from '../components/PageLoader';
import ListingCard from '../components/ListingCard';

const TABS = [
  { key: 'overview', label: 'Overview', icon: FiUser },
  { key: 'listings', label: 'My Listings', icon: FiGrid },
  { key: 'swaps', label: 'Swap Requests', icon: FiRepeat },
  { key: 'wishlist', label: 'Wishlist', icon: FiHeart },
  { key: 'notifications', label: 'Notifications', icon: FiBell },
  { key: 'analytics', label: 'Analytics', icon: FiBarChart2 },
];

const statusColors = {
  pending: 'badge-pending', accepted: 'badge-available', completed: 'badge-available',
  rejected: 'badge-swapped', cancelled: 'badge-swapped',
};

const Dashboard = () => {
  const { user, updateUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const tab = params.get('tab') || 'overview';

  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState([]);
  const [swaps, setSwaps] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', bio: user?.bio || '', location: user?.location || '' });

  useEffect(() => {
    let active = true;
    setLoading(true);
    const load = async () => {
      try {
        if (tab === 'overview' || tab === 'listings') {
          const { data } = await api.get(`/users/${user._id}`);
          if (active) setListings(data.listings);
        }
        if (tab === 'overview' || tab === 'swaps') {
          const { data } = await api.get('/swaps');
          if (active) setSwaps(data.swaps);
        }
        if (tab === 'wishlist') {
          const { data } = await api.get('/wishlist');
          if (active) setWishlist(data.items);
        }
        if (tab === 'notifications') {
          const { data } = await api.get('/notifications');
          if (active) setNotifications(data.notifications);
        }
      } catch {
        toast.error('Could not load dashboard data');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [tab, user._id]);

  const handleSwapAction = async (id, action) => {
    try {
      await api.patch(`/swaps/${id}`, { action });
      toast.success(`Swap ${action}ed`);
      const { data } = await api.get('/swaps');
      setSwaps(data.swaps);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await api.delete(`/listings/${id}`);
      setListings((prev) => prev.filter((l) => l._id !== id));
      toast.success('Listing deleted');
    } catch {
      toast.error('Could not delete listing');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch('/users/profile', profileForm);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch {
      toast.error('Could not update profile');
    }
  };

  return (
    <div className="container section">
      <div className="grid" style={{ gridTemplateColumns: '240px 1fr', gap: 32 }}>
        {/* Sidebar */}
        <aside>
          <div className="card" style={{ padding: 20, marginBottom: 20, textAlign: 'center' }}>
            <img
              src={user.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
              alt={user.name}
              style={{ width: 72, height: 72, borderRadius: '50%', margin: '0 auto 12px', objectFit: 'cover', border: '3px solid var(--color-accent)' }}
            />
            <div style={{ fontWeight: 700 }}>{user.name}</div>
            <div className="text-muted" style={{ fontSize: '0.85rem' }}>{user.completedSwaps} completed swaps</div>
          </div>
          <nav className="flex flex-col gap-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setParams({ tab: t.key })}
                className={tab === t.key ? 'btn btn-primary btn-block' : 'btn btn-ghost btn-block'}
                style={{ justifyContent: 'flex-start' }}
              >
                <t.icon size={16} /> {t.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div>
          {loading ? <PageLoader /> : (
            <>
              {tab === 'overview' && (
                <div>
                  <h2 className="font-display" style={{ fontSize: '1.6rem', marginBottom: 20 }}>Welcome back, {user.name.split(' ')[0]}</h2>
                  <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
                    {[
                      ['Active Listings', listings.filter((l) => l.status === 'available').length],
                      ['Pending Swaps', swaps.filter((s) => s.status === 'pending').length],
                      ['Completed Swaps', user.completedSwaps],
                      ['Rating', user.ratingAverage ? user.ratingAverage.toFixed(1) : 'New'],
                    ].map(([label, val]) => (
                      <div key={label} className="card" style={{ padding: 20 }}>
                        <div className="font-display" style={{ fontSize: '1.8rem', color: 'var(--color-primary)' }}>{val}</div>
                        <div className="text-muted" style={{ fontSize: '0.85rem' }}>{label}</div>
                      </div>
                    ))}
                  </div>
                  <h3 style={{ marginBottom: 16 }}>Recent Activity</h3>
                  <div className="flex flex-col gap-2">
                    {swaps.slice(0, 5).map((s) => (
                      <div key={s._id} className="card flex justify-between items-center" style={{ padding: 14 }}>
                        <span>{s.requestedListing?.title} — <span className={`badge ${statusColors[s.status]}`}>{s.status}</span></span>
                        <Link to={`/chat/${s._id}`} className="btn btn-ghost btn-sm"><FiMessageCircle /></Link>
                      </div>
                    ))}
                    {swaps.length === 0 && <p className="text-muted">No swap activity yet — go browse some listings!</p>}
                  </div>
                </div>
              )}

              {tab === 'listings' && (
                <div>
                  <div className="flex justify-between items-center" style={{ marginBottom: 20 }}>
                    <h2 className="font-display" style={{ fontSize: '1.6rem' }}>My Listings</h2>
                    <Link to="/add-listing" className="btn btn-accent btn-sm">+ New Listing</Link>
                  </div>
                  <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
                    {listings.map((l) => (
                      <div key={l._id} style={{ position: 'relative' }}>
                        <ListingCard listing={l} />
                        <button onClick={() => handleDeleteListing(l._id)} className="btn btn-danger btn-sm" style={{ position: 'absolute', bottom: 12, right: 12, padding: 8 }}>
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  {listings.length === 0 && <p className="text-muted">You haven't listed anything yet.</p>}
                </div>
              )}

              {tab === 'swaps' && (
                <div>
                  <h2 className="font-display" style={{ fontSize: '1.6rem', marginBottom: 20 }}>Swap Requests</h2>
                  <div className="flex flex-col gap-3">
                    {swaps.map((s) => {
                      const isOwner = s.owner._id === user._id;
                      return (
                        <div key={s._id} className="card" style={{ padding: 18 }}>
                          <div className="flex justify-between items-center" style={{ marginBottom: 10 }}>
                            <div className="flex items-center gap-2">
                              <span className={`badge ${statusColors[s.status]}`}>{s.status}</span>
                              <span className="text-muted" style={{ fontSize: '0.85rem' }}>{isOwner ? 'Incoming request' : 'Your request'}</span>
                            </div>
                            <Link to={`/chat/${s._id}`} className="btn btn-ghost btn-sm"><FiMessageCircle /> Chat</Link>
                          </div>
                          <div className="flex gap-3" style={{ marginBottom: 12 }}>
                            {s.requestedListing && (
                              <Link to={`/listing/${s.requestedListing._id}`} className="flex items-center gap-2">
                                <img src={s.requestedListing.images?.[0]?.url} alt="" style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }} />
                                <span style={{ fontSize: '0.9rem' }}>{s.requestedListing.title}</span>
                              </Link>
                            )}
                          </div>
                          {s.message && <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: 12 }}>"{s.message}"</p>}
                          <div className="flex gap-2">
                            {isOwner && s.status === 'pending' && (
                              <>
                                <button className="btn btn-primary btn-sm" onClick={() => handleSwapAction(s._id, 'accept')}>Accept</button>
                                <button className="btn btn-outline btn-sm" onClick={() => handleSwapAction(s._id, 'reject')}>Reject</button>
                              </>
                            )}
                            {s.status === 'accepted' && (
                              <button className="btn btn-primary btn-sm" onClick={() => handleSwapAction(s._id, 'complete')}>Mark Complete</button>
                            )}
                            {['pending', 'accepted'].includes(s.status) && (
                              <button className="btn btn-ghost btn-sm" onClick={() => handleSwapAction(s._id, 'cancel')}>Cancel</button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {swaps.length === 0 && <p className="text-muted">No swap requests yet.</p>}
                  </div>
                </div>
              )}

              {tab === 'wishlist' && (
                <div>
                  <h2 className="font-display" style={{ fontSize: '1.6rem', marginBottom: 20 }}>Wishlist</h2>
                  <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
                    {wishlist.map((w) => <ListingCard key={w._id} listing={w.listing} />)}
                  </div>
                  {wishlist.length === 0 && <p className="text-muted">Save items you love while browsing.</p>}
                </div>
              )}

              {tab === 'notifications' && (
                <div>
                  <h2 className="font-display" style={{ fontSize: '1.6rem', marginBottom: 20 }}>Notifications</h2>
                  <div className="flex flex-col gap-2">
                    {notifications.map((n) => (
                      <div key={n._id} className="card" style={{ padding: 16, opacity: n.isRead ? 0.65 : 1 }}>
                        <div style={{ fontWeight: 600 }}>{n.title}</div>
                        <div className="text-muted" style={{ fontSize: '0.85rem' }}>{n.body}</div>
                      </div>
                    ))}
                    {notifications.length === 0 && <p className="text-muted">You're all caught up.</p>}
                  </div>
                </div>
              )}

              {tab === 'analytics' && (
                <div>
                  <h2 className="font-display" style={{ fontSize: '1.6rem', marginBottom: 20 }}>Analytics</h2>
                  <div className="card" style={{ padding: 24, marginBottom: 20 }}>
                    <h4 style={{ marginBottom: 6 }}>Profile</h4>
                    <form onSubmit={handleProfileSave}>
                      <div className="field">
                        <label>Name</label>
                        <input className="input" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Bio</label>
                        <textarea className="input" rows={3} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Location</label>
                        <input className="input" value={profileForm.location} onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })} />
                      </div>
                      <button className="btn btn-primary">Save Profile</button>
                    </form>
                  </div>
                  <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
                    {[['Total Listings', listings.length], ['Total Swaps', swaps.length], ['Success Rate', swaps.length ? `${Math.round((swaps.filter((s) => s.status === 'completed').length / swaps.length) * 100)}%` : '—']].map(([l, v]) => (
                      <div key={l} className="card" style={{ padding: 20 }}>
                        <div className="font-display" style={{ fontSize: '1.6rem', color: 'var(--color-primary)' }}>{v}</div>
                        <div className="text-muted" style={{ fontSize: '0.85rem' }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
