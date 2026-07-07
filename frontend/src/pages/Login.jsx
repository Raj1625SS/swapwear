import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue swapping.">
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Email</label>
          <input
            className={`input ${errors.email ? 'input-error' : ''}`}
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>
        <div className="field">
          <label>Password</label>
          <input
            className={`input ${errors.password ? 'input-error' : ''}`}
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
          />
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>
        <div className="flex justify-between items-center" style={{ marginBottom: 20 }}>
          <Link to="/forgot-password" className="text-accent" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Forgot password?</Link>
        </div>
        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Log In'}
        </button>
      </form>
      <p className="text-muted" style={{ textAlign: 'center', marginTop: 20, fontSize: '0.9rem' }}>
        New to SwapWear? <Link to="/register" className="text-accent" style={{ fontWeight: 600 }}>Create an account</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
