import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

export default function NotFoundPage() {
  return (
    <div className="page-enter" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem 1rem' }}>
      <div style={{ fontSize: '6rem', marginBottom: '1rem', opacity: 0.4 }}>🛍️</div>
      <h1 style={{ fontSize: '5rem', fontWeight: 900, color: 'var(--primary)', lineHeight: 1, marginBottom: '0.5rem' }}>404</h1>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--gray-700)', marginBottom: '0.75rem' }}>Page Not Found</h2>
      <p style={{ color: 'var(--gray-400)', maxWidth: '360px', marginBottom: '2rem', fontSize: '0.925rem', lineHeight: 1.7 }}>
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/" className="btn btn-primary btn-lg">
          <FiArrowLeft size={18} /> Back to Home
        </Link>
        <Link to="/products" className="btn btn-outline btn-lg">Browse Products</Link>
      </div>
    </div>
  );
}
