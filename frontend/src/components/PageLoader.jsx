const PageLoader = () => (
  <div className="flex items-center justify-center" style={{ minHeight: '60vh' }}>
    <div style={{
      width: 36, height: 36, borderRadius: '50%',
      border: '3px solid var(--color-border)', borderTopColor: 'var(--color-primary)',
      animation: 'spin 0.8s linear infinite',
    }} />
  </div>
);

export default PageLoader;
