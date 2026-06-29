export function HomeStatsSkeleton() {
  return (
    <div className="home-hero-stats">
      {[1, 2, 3].map((i) => (
        <div key={i} className="home-stat skeleton-stat">
          <strong className="skeleton skeleton-text" style={{ width: '60%' }} />
          <span className="skeleton skeleton-text" style={{ width: '80%', marginTop: '8px' }} />
        </div>
      ))}
    </div>
  );
}

export function HomeFeaturesSkeleton() {
  return (
    <div className="home-feature-grid">
      {[1, 2].map((i) => (
        <div key={i} className="home-feature skeleton-feature">
          <h3 className="skeleton skeleton-text" style={{ width: '70%' }} />
          <p className="skeleton skeleton-text" style={{ width: '100%', marginTop: '12px' }} />
        </div>
      ))}
    </div>
  );
}
