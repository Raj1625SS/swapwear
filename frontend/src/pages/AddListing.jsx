import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiUploadCloud, FiX } from 'react-icons/fi';
import api from '../api/axios';

const CATEGORIES = ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Footwear', 'Accessories', 'Ethnic Wear', 'Activewear'];
const GENDERS = ['Men', 'Women', 'Unisex', 'Kids'];
const CONDITIONS = ['New with tags', 'Like new', 'Good', 'Fair', 'Worn'];

const AddListing = () => {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', category: '', gender: '', brand: '', size: '',
    condition: '', tags: '', location: '', estimatedValue: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const addFiles = (list) => {
    const arr = Array.from(list).slice(0, 8 - files.length);
    setFiles((prev) => [...prev, ...arr].slice(0, 8));
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(e.dataTransfer.files);
  }, [files]);

  const removeFile = (i) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) return toast.error('Add at least one photo');
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach((f) => fd.append('images', f));

      const { data } = await api.post('/listings', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Listing published!');
      navigate(`/listing/${data.listing._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create listing');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: 760 }}>
      <h1 className="font-display" style={{ fontSize: '1.9rem', marginBottom: 6 }}>List an Item</h1>
      <p className="text-muted" style={{ marginBottom: 32 }}>Share the details — clear photos and honest condition ratings get faster swaps.</p>

      <form onSubmit={handleSubmit}>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className="card"
          style={{
            padding: 32, textAlign: 'center', marginBottom: 20, cursor: 'pointer',
            borderStyle: 'dashed', borderWidth: 2, borderColor: dragOver ? 'var(--color-accent)' : 'var(--color-border)',
            background: dragOver ? 'rgba(201,166,107,0.06)' : 'var(--color-surface)',
          }}
          onClick={() => document.getElementById('file-input').click()}
        >
          <input id="file-input" type="file" multiple accept="image/*" hidden onChange={(e) => addFiles(e.target.files)} />
          <FiUploadCloud size={32} className="text-accent" style={{ marginBottom: 8 }} />
          <p style={{ fontWeight: 600 }}>Drag & drop photos here, or click to browse</p>
          <p className="text-muted" style={{ fontSize: '0.85rem' }}>Up to 8 images, JPG/PNG/WEBP, max 5MB each</p>
        </div>

        {files.length > 0 && (
          <div className="flex gap-3" style={{ flexWrap: 'wrap', marginBottom: 24 }}>
            {files.map((f, i) => (
              <div key={i} style={{ position: 'relative', width: 90, height: 90 }}>
                <img src={URL.createObjectURL(f)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }} />
                <button type="button" onClick={() => removeFile(i)} style={{
                  position: 'absolute', top: -6, right: -6, background: 'var(--color-danger)', color: '#fff',
                  border: 'none', borderRadius: '50%', width: 22, height: 22, cursor: 'pointer',
                }}><FiX size={12} /></button>
              </div>
            ))}
          </div>
        )}

        <div className="field">
          <label>Title</label>
          <input className="input" required value={form.title} onChange={handleChange('title')} placeholder="e.g. Vintage Denim Jacket" />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea className="input" required rows={4} value={form.description} onChange={handleChange('description')} placeholder="Describe fit, fabric, flaws, and why you're swapping it..." />
        </div>

        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="field">
            <label>Category</label>
            <select className="input" required value={form.category} onChange={handleChange('category')}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Gender</label>
            <select className="input" required value={form.gender} onChange={handleChange('gender')}>
              <option value="">Select</option>
              {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Brand</label>
            <input className="input" value={form.brand} onChange={handleChange('brand')} placeholder="e.g. Zara (optional)" />
          </div>
          <div className="field">
            <label>Size</label>
            <input className="input" required value={form.size} onChange={handleChange('size')} placeholder="e.g. M, UK 8, 32" />
          </div>
          <div className="field">
            <label>Condition</label>
            <select className="input" required value={form.condition} onChange={handleChange('condition')}>
              <option value="">Select condition</option>
              {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Estimated Value (₹)</label>
            <input className="input" required type="number" min="0" value={form.estimatedValue} onChange={handleChange('estimatedValue')} placeholder="e.g. 1200" />
          </div>
          <div className="field">
            <label>Location</label>
            <input className="input" required value={form.location} onChange={handleChange('location')} placeholder="City" />
          </div>
          <div className="field">
            <label>Tags (comma separated)</label>
            <input className="input" value={form.tags} onChange={handleChange('tags')} placeholder="denim, winter, streetwear" />
          </div>
        </div>

        <button className="btn btn-primary btn-block" disabled={submitting} style={{ marginTop: 12 }}>
          {submitting ? <span className="spinner" /> : 'Publish Listing'}
        </button>
      </form>
    </div>
  );
};

export default AddListing;
