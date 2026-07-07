import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from 'recharts';
import { FiUsers, FiGrid, FiRepeat, FiCheckCircle, FiSlash, FiTrash2, FiSearch } from 'react-icons/fi';
import api from '../api/axios';
import PageLoader from '../components/PageLoader';

const COLORS = ['#2e5e4e', '#c9a66b', '#b3453b', '#3f7a54', '#c9862f', '#4a5049'];
const TABS = ['Overview', 'Users', 'Listings'];

const AdminDashboard = () => {
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const load = async () => {
      try {
        if (tab === 'Overview') {
          const { data } = await api.get('/admin/stats');
          setStats(data.stats);
        }
        if (tab === 'Users') {
          const { data } = await api.get(`/admin/users?search=${search}`);
          setUsers(data.users);
        }
        if (tab === 'Listings') {
          const { data } = await api.get('/admin/listings');
          setListings(data.listings);
        }
      } catch {
        toast.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [tab, search]);

  const handleBan = async (id) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/ban`);
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, isBanned: data.isBanned } : u)));
      toast.success(data.isBanned ? 'User banned' : 'User unbanned');
    } catch {
      toast.error('Action failed');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success('User deleted');
    } catch {
      toast.error('Action failed');
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Remove this listing?')) return;
    try {
      await api.delete(`/admin/listings/${id}`);
      setListings((prev) => prev.filter((l) => l._id !== id));
      toast.success('Listing removed');
    } catch {
      toast.error('Action failed');
    }
  };

  return (
    <div className="container section">
      <h1 className="font-display" style={{ fontSize: '1.9rem', marginBottom: 6 }}>Admin Dashboard</h1>
      <p className="text-muted" style={{ marginBottom: 28 }}>Monitor platform health, moderate users, and manage listings.</p>

      <div className="flex gap-2" style={{ marginBottom: 28 }}>
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={tab === t ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}>{t}</button>
        ))}
      </div>

      {loading ? <PageLoader /> : (
        <>
          {tab === 'Overview' && stats && (
            <div>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
                {[
                  [FiUsers, stats.userCount, 'Total Users'],
                  [FiGrid, stats.listingCount, 'Active Listings'],
                  [FiRepeat, stats.swapCount, 'Total Swaps'],
                  [FiCheckCircle, stats.completedSwaps, 'Completed'],
                  [FiSlash, stats.bannedUsers, 'Banned Users'],
                ].map(([Icon, val, label]) => (
                  <div key={label} className="card" style={{ padding: 20 }}>
                    <Icon className="text-accent" size={20} style={{ marginBottom: 8 }} />
                    <div className="font-display" style={{ fontSize: '1.7rem' }}>{val}</div>
                    <div className="text-muted" style={{ fontSize: '0.82rem' }}>{label}</div>
                  </div>
                ))}
              </div>

              <div className="grid" style={{ gridTemplateColumns: '1.3fr 1fr', gap: 24 }}>
                <div className="card" style={{ padding: 20 }}>
                  <h4 style={{ marginBottom: 16 }}>Listings by Category</h4>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={stats.listingsByCategory.map((d) => ({ name: d._id, count: d.count }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#2e5e4e" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="card" style={{ padding: 20 }}>
                  <h4 style={{ marginBottom: 16 }}>Swaps by Status</h4>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={stats.swapsByStatus.map((d) => ({ name: d._id, value: d.count }))} dataKey="value" nameKey="name" outerRadius={90} label>
                        {stats.swapsByStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {tab === 'Users' && (
            <div>
              <div className="flex gap-2" style={{ marginBottom: 16 }}>
                <input className="input" placeholder="Search by name or email" value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
                <FiSearch style={{ alignSelf: 'center' }} />
              </div>
              <div className="card" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead style={{ background: 'var(--color-surface-alt)' }}>
                    <tr>{['Name', 'Email', 'Role', 'Status', 'Actions'].map((h) => <th key={h} style={{ textAlign: 'left', padding: 12 }}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id} style={{ borderTop: '1px solid var(--color-border)' }}>
                        <td style={{ padding: 12 }}>{u.name}</td>
                        <td style={{ padding: 12 }}>{u.email}</td>
                        <td style={{ padding: 12 }}>{u.role}</td>
                        <td style={{ padding: 12 }}>{u.isBanned ? <span className="badge badge-swapped">Banned</span> : <span className="badge badge-available">Active</span>}</td>
                        <td style={{ padding: 12 }}>
                          <div className="flex gap-2">
                            {u.role !== 'admin' && (
                              <>
                                <button className="btn btn-outline btn-sm" onClick={() => handleBan(u._id)}>{u.isBanned ? 'Unban' : 'Ban'}</button>
                                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u._id)}><FiTrash2 size={13} /></button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'Listings' && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead style={{ background: 'var(--color-surface-alt)' }}>
                  <tr>{['Title', 'Owner', 'Category', 'Status', 'Actions'].map((h) => <th key={h} style={{ textAlign: 'left', padding: 12 }}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {listings.map((l) => (
                    <tr key={l._id} style={{ borderTop: '1px solid var(--color-border)' }}>
                      <td style={{ padding: 12 }}>{l.title}</td>
                      <td style={{ padding: 12 }}>{l.owner?.name}</td>
                      <td style={{ padding: 12 }}>{l.category}</td>
                      <td style={{ padding: 12 }}><span className={`badge badge-${l.status === 'available' ? 'available' : 'swapped'}`}>{l.status}</span></td>
                      <td style={{ padding: 12 }}>
                        {l.status !== 'removed' && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDeleteListing(l._id)}><FiTrash2 size={13} /></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
