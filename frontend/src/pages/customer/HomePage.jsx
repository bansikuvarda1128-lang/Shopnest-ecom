import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiShoppingBag, FiTruck, FiShield, FiRefreshCw } from 'react-icons/fi';
import { getProducts } from '../../services/productService';
import ProductCard from '../../components/common/ProductCard';
import { ProductsGridSkeleton } from '../../components/common/LoadingSkeleton';

const CATEGORIES = [
  { name: 'Electronics', emoji: '📱', color: '#dbeafe', text: '#1d4ed8' },
  { name: 'Clothing', emoji: '👗', color: '#fce7f3', text: '#be185d' },
  { name: 'Books', emoji: '📚', color: '#d1fae5', text: '#065f46' },
  { name: 'Home & Kitchen', emoji: '🏠', color: '#fef3c7', text: '#92400e' },
  { name: 'Sports', emoji: '⚽', color: '#ede9fe', text: '#5b21b6' },
  { name: 'Beauty', emoji: '💄', color: '#fee2e2', text: '#991b1b' },
  { name: 'Toys', emoji: '🧸', color: '#e0f2fe', text: '#075985' },
  { name: 'Automotive', emoji: '🚗', color: '#f0fdf4', text: '#14532d' },
];

const FEATURES = [
  { icon: FiTruck, title: 'Free Shipping', desc: 'On orders above ₹499', color: '#dbeafe' },
  { icon: FiShield, title: 'Secure Payment', desc: '100% secure transactions', color: '#dcfce7' },
  { icon: FiRefreshCw, title: 'Easy Returns', desc: '7-day return policy', color: '#fef3c7' },
  { icon: FiShoppingBag, title: '24/7 Support', desc: 'Always here to help', color: '#fce7f3' },
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getProducts()
      .then(({ data }) => setProducts(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const featured = products.slice(0, 8);
  const newArrivals = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);

  return (
    <div className="page-enter">
      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 50%, #7c3aed 100%)',
        color: 'white', padding: '4rem 0',
        minHeight: '480px', display: 'flex', alignItems: 'center',
      }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2rem', alignItems: 'center' }}>
          <div>
            <span style={{ display: 'inline-block', background: 'rgba(255,255,255,.15)', padding: '0.25rem 0.875rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 600, marginBottom: '1rem', backdropFilter: 'blur(4px)' }}>
              🛍️ Welcome to ShopNest
            </span>
            <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: '1.25rem' }}>
              Discover Amazing<br />
              <span style={{ color: '#fcd34d' }}>Products</span> at<br />
              Great Prices
            </h1>
            <p style={{ fontSize: '1rem', opacity: 0.8, maxWidth: '480px', marginBottom: '2rem', lineHeight: 1.7 }}>
              Shop from thousands of curated products across all categories. Quality guaranteed, delivered to your door.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button className="btn btn-lg" onClick={() => navigate('/products')}
                style={{ background: 'white', color: 'var(--primary)', fontWeight: 700 }}>
                Shop Now <FiArrowRight size={18} />
              </button>
              <button className="btn btn-lg btn-outline" onClick={() => navigate('/products')}
                style={{ borderColor: 'rgba(255,255,255,.5)', color: 'white' }}>
                View Categories
              </button>
            </div>
            <div style={{ display: 'flex', gap: '2rem', marginTop: '2.5rem', flexWrap: 'wrap' }}>
              {[['10K+', 'Products'], ['50K+', 'Customers'], ['4.8★', 'Rating']].map(([v, l]) => (
                <div key={l}>
                  <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fcd34d' }}>{v}</p>
                  <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'none' }} className="hero-image-col">
            <div style={{
              width: '320px', height: '320px', borderRadius: '50%',
              background: 'rgba(255,255,255,.1)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '8rem', backdropFilter: 'blur(8px)',
            }}>🛒</div>
          </div>
        </div>
        <style>{`@media(min-width:900px){.hero-image-col{display:flex!important;}}`}</style>
      </section>

      {/* Features strip */}
      <section style={{ background: 'white', padding: '1.5rem 0', borderBottom: '1px solid var(--gray-100)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.75rem' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius)', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={20} color="var(--gray-700)" />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--gray-800)' }}>{title}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <p className="section-subtitle">Find exactly what you're looking for</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.875rem' }}>
            {CATEGORIES.map(({ name, emoji, color, text }) => (
              <Link
                key={name}
                to={`/products?category=${encodeURIComponent(name)}`}
                style={{
                  background: color, borderRadius: 'var(--radius-lg)',
                  padding: '1.25rem 1rem', textAlign: 'center',
                  transition: 'transform .2s, box-shadow .2s', cursor: 'pointer',
                  textDecoration: 'none',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{emoji}</div>
                <p style={{ fontSize: '0.8rem', fontWeight: 600, color: text }}>{name}</p>
              </Link>
            ))}
          </div>
        </div>
        <style>{`@media(max-width:640px){section .container>div[style*="repeat(4"]{grid-template-columns:repeat(2,1fr)!important;}}`}</style>
      </section>

      {/* Featured Products */}
      <section className="section" style={{ background: 'white', paddingTop: '2.5rem', paddingBottom: '2.5rem' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 className="section-title" style={{ marginBottom: '0.25rem' }}>Featured Products</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-400)' }}>Handpicked just for you</p>
            </div>
            <Link to="/products" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--primary)', fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none' }}>
              View all <FiArrowRight size={15} />
            </Link>
          </div>
          {loading ? (
            <ProductsGridSkeleton count={8} />
          ) : featured.length === 0 ? (
            <div className="empty-state">
              <span style={{ fontSize: '3rem' }}>📦</span>
              <h3>No products yet</h3>
              <p>Check back soon — new products are coming!</p>
            </div>
          ) : (
            <div className="products-grid">
              {featured.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      {!loading && newArrivals.length > 0 && (
        <section className="section">
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h2 className="section-title">New Arrivals</h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-400)' }}>Fresh products just added</p>
              </div>
              <Link to="/products" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--primary)', fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none' }}>
                View all <FiArrowRight size={15} />
              </Link>
            </div>
            <div className="products-grid">
              {newArrivals.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section style={{ background: 'linear-gradient(135deg, #f97316, #ef4444)', padding: '3rem 0', color: 'white', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>Ready to Start Shopping?</h2>
          <p style={{ opacity: 0.9, marginBottom: '1.5rem', fontSize: '0.95rem' }}>Join thousands of happy customers. New deals every day.</p>
          <button className="btn btn-lg" onClick={() => navigate('/products')} style={{ background: 'white', color: 'var(--accent)', fontWeight: 700 }}>
            Browse All Products <FiArrowRight size={18} />
          </button>
        </div>
      </section>
    </div>
  );
}
