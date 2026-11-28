export function ProductCardSkeleton() {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div className="skeleton" style={{ height: '200px', borderRadius: 0 }} />
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div className="skeleton" style={{ height: '0.75rem', width: '40%' }} />
        <div className="skeleton" style={{ height: '1rem', width: '80%' }} />
        <div className="skeleton" style={{ height: '0.875rem', width: '60%' }} />
        <div className="skeleton" style={{ height: '2rem', marginTop: '0.5rem' }} />
      </div>
    </div>
  );
}

export function ProductsGridSkeleton({ count = 8 }) {
  return (
    <div className="products-grid">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TableRowSkeleton({ cols = 5 }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i}>
          <div className="skeleton" style={{ height: '1rem', borderRadius: '4px' }} />
        </td>
      ))}
    </tr>
  );
}

export function DetailSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', padding: '2rem 0' }}>
      <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-lg)' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {[80, 40, 60, 30, 90, 50].map((w, i) => (
          <div key={i} className="skeleton" style={{ height: '1.2rem', width: `${w}%` }} />
        ))}
        <div className="skeleton" style={{ height: '3rem', marginTop: '1rem' }} />
      </div>
    </div>
  );
}
