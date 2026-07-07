import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiSliders, FiX } from 'react-icons/fi';
import api from '../api/axios';
import ListingCard, { ListingCardSkeleton } from '../components/ListingCard';

const CATEGORIES = ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Footwear', 'Accessories', 'Ethnic Wear', 'Activewear'];
const GENDERS = ['Men', 'Women', 'Unisex', 'Kids'];
const CONDITIONS = ['New with tags', 'Like new', 'Good', 'Fair', 'Worn'];

const Browse = () => {
  const [params, setParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [search, setSearch] = useState(params.get('search') || '');

  const filters = {
    search: params.get('search') || '',
    category: params.get('category') || '',
    gender: params.get('gender') || '',
    condition: params.get('condition') || '',
    brand: params.get('brand') || '',
    location: params.get('location') || '',
    sort: params.get('sort') || '-createdAt',
    page: parseInt(params.get('page') || '1', 10),
  };

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setParams(next);
  };

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams(params);
      query.set('limit', '12');
      const { data } = await api.get(`/listings?${query.toString()}`);
      setListings(data.listings);
      setMeta({ total: data.total, totalPages: data.totalPages });
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const handleToggleLike = async (id) => {
    try { await api.patch(`/listings/${id}/like`); } catch {}
  };

  const clearFilters = () => setParams({});

  return (
    <div className="container section">
      <div className="flex justify-between items-center" style={{ marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="font-display" style={{ fontSize: '1.9rem' }}>Browse Listings</h1>
          <p className="text-muted">{meta.total} pieces waiting for a new home</p>
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); updateParam('search', search); }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input
            className="input" placeholder="Search by title, brand, tag..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width: 260 }}
          />
          <button className="btn btn-primary btn-sm"><FiSearch /></button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowFilters((s) => !s)}>
            <FiSliders /> Filters
          </button>
        </form>
      </div>

      {showFilters && (
        <div className="card animate-in" style={{ padding: 20, marginBottom: 24 }}>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Category</label>
              <select className="input" value={filters.category} onChange={(e) => updateParam('category', e.target.value)}>
                <option value="">All</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Gender</label>
              <select className="input" value={filters.gender} onChange={(e) => updateParam('gender', e.target.value)}>
                <option value="">All</option>
                {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Condition</label>
              <select className="input" value={filters.condition} onChange={(e) => updateParam('condition', e.target.value)}>
                <option value="">Any</option>
                {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Brand</label>
              <input className="input" placeholder="e.g. Levi's" value={filters.brand} onChange={(e) => updateParam('brand', e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Location</label>
              <input className="input" placeholder="City" value={filters.location} onChange={(e) => updateParam('location', e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Sort by</label>
              <select className="input" value={filters.sort} onChange={(e) => updateParam('sort', e.target.value)}>
                <option value="-createdAt">Newest first</option>
                <option value="estimatedValue">Value: Low to High</option>
                <option value="-estimatedValue">Value: High to Low</option>
                <option value="-views">Most Popular</option>
              </select>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={clearFilters}>
            <FiX /> Clear all filters
          </button>
        </div>
      )}

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <ListingCardSkeleton key={i} />)
          : listings.map((l) => <ListingCard key={l._id} listing={l} onToggleLike={handleToggleLike} />)}
      </div>

      {!loading && listings.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60 }} className="text-muted">
          No listings match your filters yet. Try adjusting them.
        </div>
      )}

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2" style={{ marginTop: 40 }}>
          {Array.from({ length: meta.totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => updateParam('page', String(i + 1))}
              className={filters.page === i + 1 ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
              style={{ minWidth: 40 }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Browse;
