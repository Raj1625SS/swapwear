import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome to SwapWear.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Join SwapWear" subtitle="Create a free account and start swapping.">
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Full name</label>
          <input className={`input ${errors.name ? 'input-error' : ''}`} value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>
        <div className="field">
          <label>Email</label>
          <input className={`input ${errors.email ? 'input-error' : ''}`} type="email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>
        <div className="field">
          <label>Password</label>
          <input className={`input ${errors.password ? 'input-error' : ''}`} type="password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" />
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>
        <div className="field">
          <label>Confirm password</label>
          <input className={`input ${errors.confirm ? 'input-error' : ''}`} type="password" value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })} placeholder="Re-enter password" />
          {errors.confirm && <span className="error-text">{errors.confirm}</span>}
        </div>
        <button className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: 8 }}>
          {loading ? <span className="spinner" /> : 'Create Account'}
        </button>
      </form>
      <p className="text-muted" style={{ textAlign: 'center', marginTop: 20, fontSize: '0.9rem' }}>
        Already have an account? <Link to="/login" className="text-accent" style={{ fontWeight: 600 }}>Log in</Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
