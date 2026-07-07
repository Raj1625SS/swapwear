import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiSearch, FiHeart, FiBell, FiMoon, FiSun, FiMenu, FiX, FiPlusCircle,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <header
      style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="container flex items-center justify-between" style={{ height: 76 }}>
        <Link to="/" className="font-display flex items-center gap-2" style={{ fontSize: '1.5rem', color: 'var(--color-primary)' }}>
          Swap<span style={{ color: 'var(--color-accent-dark)' }}>Wear</span>
        </Link>

        <nav className="flex items-center gap-4" style={{ display: open ? 'none' : 'flex' }}>
          {['Browse', 'How It Works', 'About'].map((label) => (
            <Link
              key={label}
              to={label === 'Browse' ? '/browse' : `/#${label.toLowerCase().replace(/\s/g, '-')}`}
              className="btn-ghost btn-sm"
              style={{ fontWeight: 500 }}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button className="btn-ghost btn-sm" onClick={toggleTheme} aria-label="Toggle dark mode" style={{ padding: 10 }}>
            {theme === 'light' ? <FiMoon size={18} /> : <FiSun size={18} />}
          </button>

          {user ? (
            <>
              <Link to="/browse" className="btn-ghost btn-sm" style={{ padding: 10 }} aria-label="Search"><FiSearch size={18} /></Link>
              <Link to="/dashboard?tab=wishlist" className="btn-ghost btn-sm" style={{ padding: 10 }} aria-label="Wishlist"><FiHeart size={18} /></Link>
              <Link to="/dashboard?tab=notifications" className="btn-ghost btn-sm" style={{ padding: 10 }} aria-label="Notifications"><FiBell size={18} /></Link>
              <Link to="/add-listing" className="btn-accent btn-sm">
                <FiPlusCircle size={16} /> List an item
              </Link>
              <div style={{ position: 'relative' }}>
                <button onClick={() => setMenuOpen((o) => !o)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>
                  <img
                    src={user.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                    alt={user.name}
                    style={{ width: 40, height: 40, borderRadius: '50%', border: '2px solid var(--color-accent)', objectFit: 'cover' }}
                  />
                </button>
                {menuOpen && (
                  <div className="card animate-in" style={{
                    position: 'absolute', right: 0, top: 50, width: 200, padding: 8, zIndex: 60,
                  }}>
                    <Link to="/dashboard" className="btn-ghost btn-block" style={{ justifyContent: 'flex-start' }} onClick={() => setMenuOpen(false)}>Dashboard</Link>
                    <Link to={`/profile/${user._id}`} className="btn-ghost btn-block" style={{ justifyContent: 'flex-start' }} onClick={() => setMenuOpen(false)}>My Profile</Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="btn-ghost btn-block" style={{ justifyContent: 'flex-start' }} onClick={() => setMenuOpen(false)}>Admin Panel</Link>
                    )}
                    <button className="btn-ghost btn-block" style={{ justifyContent: 'flex-start', color: 'var(--color-danger)' }} onClick={handleLogout}>Log out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline btn-sm">Log in</Link>
              <Link to="/register" className="btn-primary btn-sm">Join SwapWear</Link>
            </>
          )}

          <button className="btn-ghost btn-sm" style={{ display: 'none' }} onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
