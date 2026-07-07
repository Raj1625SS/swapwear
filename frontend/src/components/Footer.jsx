import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiFacebook } from 'react-icons/fi';

const Footer = () => (
  <footer style={{ background: 'var(--color-primary-dark)', color: '#f4f1ec', marginTop: 'auto' }}>
    <div className="container section" style={{ paddingBottom: 32 }}>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 32 }}>
        <div>
          <h3 className="font-display" style={{ color: '#fff', fontSize: '1.4rem', marginBottom: 12 }}>SwapWear</h3>
          <p style={{ opacity: 0.75, fontSize: '0.9rem', lineHeight: 1.6 }}>
            Swap clothes, not cash. A circular fashion marketplace for the conscious wardrobe.
          </p>
          <div className="flex gap-3" style={{ marginTop: 16 }}>
            {[FiInstagram, FiTwitter, FiFacebook].map((Icon, i) => (
              <span key={i} style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <Icon size={16} />
              </span>
            ))}
          </div>
        </div>
        <div>
          <h4 style={{ color: '#fff', fontSize: '0.95rem', marginBottom: 14 }}>Explore</h4>
          <div className="flex flex-col gap-2" style={{ opacity: 0.8, fontSize: '0.88rem' }}>
            <Link to="/browse">Browse Listings</Link>
            <Link to="/add-listing">List an Item</Link>
            <Link to="/#how-it-works">How It Works</Link>
          </div>
        </div>
        <div>
          <h4 style={{ color: '#fff', fontSize: '0.95rem', marginBottom: 14 }}>Company</h4>
          <div className="flex flex-col gap-2" style={{ opacity: 0.8, fontSize: '0.88rem' }}>
            <Link to="/#about">About Us</Link>
            <Link to="/#testimonials">Testimonials</Link>
            <a href="mailto:hello@swapwear.com">Contact</a>
          </div>
        </div>
        <div>
          <h4 style={{ color: '#fff', fontSize: '0.95rem', marginBottom: 14 }}>Legal</h4>
          <div className="flex flex-col gap-2" style={{ opacity: 0.8, fontSize: '0.88rem' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', marginTop: 40, paddingTop: 20, opacity: 0.6, fontSize: '0.8rem', textAlign: 'center' }}>
        © {new Date().getFullYear()} SwapWear. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
