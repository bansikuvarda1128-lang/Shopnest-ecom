import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const delta = 1;
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
      pages.push(i);
    }
  }

  const withEllipsis = [];
  let prev = null;
  for (const p of pages) {
    if (prev && p - prev > 1) withEllipsis.push('...');
    withEllipsis.push(p);
    prev = p;
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', padding: '1.5rem 0' }}>
      <button
        className="btn btn-ghost btn-icon"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        <FiChevronLeft size={18} />
      </button>

      {withEllipsis.map((p, i) =>
        p === '...' ? (
          <span key={`e${i}`} style={{ padding: '0 0.25rem', color: 'var(--gray-400)' }}>…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            style={{
              width: '2rem', height: '2rem', borderRadius: 'var(--radius)',
              border: 'none', fontSize: '0.875rem', fontWeight: 600,
              background: p === currentPage ? 'var(--primary)' : 'transparent',
              color: p === currentPage ? 'var(--white)' : 'var(--gray-700)',
              cursor: 'pointer',
              transition: 'all .15s',
            }}
          >
            {p}
          </button>
        )
      )}

      <button
        className="btn btn-ghost btn-icon"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        <FiChevronRight size={18} />
      </button>
    </div>
  );
}
