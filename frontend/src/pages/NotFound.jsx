import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="container flex flex-col items-center justify-center" style={{ minHeight: '70vh', textAlign: 'center' }}>
    <h1 className="font-display" style={{ fontSize: '4rem', color: 'var(--color-accent)' }}>404</h1>
    <p className="text-muted" style={{ marginBottom: 24, fontSize: '1.05rem' }}>This page seems to have swapped itself away.</p>
    <Link to="/" className="btn btn-primary">Back to Home</Link>
  </div>
);

export default NotFound;
