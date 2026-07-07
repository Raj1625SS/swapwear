const AuthLayout = ({ title, subtitle, children }) => (
  <div className="flex items-center justify-center" style={{
    minHeight: '80vh', padding: '48px 16px',
    background: 'linear-gradient(135deg, var(--color-secondary), #ece6d8)',
  }}>
    <div className="card animate-in" style={{ width: '100%', maxWidth: 420, padding: 40 }}>
      <h1 className="font-display" style={{ fontSize: '1.8rem', marginBottom: 6, textAlign: 'center' }}>{title}</h1>
      <p className="text-muted" style={{ textAlign: 'center', marginBottom: 28, fontSize: '0.92rem' }}>{subtitle}</p>
      {children}
    </div>
  </div>
);

export default AuthLayout;
