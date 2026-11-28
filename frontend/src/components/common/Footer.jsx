import { Link } from 'react-router-dom';
import { FiShoppingCart, FiMail, FiPhone, FiMapPin, FiFacebook, FiTwitter, FiInstagram } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--gray-900)', color: 'var(--gray-300)', marginTop: 'auto' }}>
      <div className="container" style={{ padding: '3rem 2rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>

          {/* Brand */}
          <div>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', textDecoration: 'none' }}>
              <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiShoppingCart size={18} color="white" />
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'white' }}>
                Shop<span style={{ color: 'var(--accent)' }}>Nest</span>
              </span>
            </Link>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: 'var(--gray-400)' }}>
              Your trusted destination for quality products at the best prices. Shop with confidence.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              {[FiFacebook, FiTwitter, FiInstagram].map((Icon, i) => (
                <a key={i} href="#" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '34px', height: '34px', borderRadius: '50%', background: 'var(--gray-800)', color: 'var(--gray-400)', transition: 'background .2s, color .2s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = 'white'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--gray-800)'; e.currentTarget.style.color = 'var(--gray-400)'; }}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'white', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '.08em' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                { to: '/', label: 'Home' },
                { to: '/products', label: 'All Products' },
                { to: '/cart', label: 'Cart' },
                { to: '/orders', label: 'My Orders' },
                { to: '/wishlist', label: 'Wishlist' },
              ].map(({ to, label }) => (
                <Link key={to} to={to} style={{ fontSize: '0.875rem', color: 'var(--gray-400)', transition: 'color .15s' }}
                  onMouseEnter={e => e.target.style.color = 'white'}
                  onMouseLeave={e => e.target.style.color = 'var(--gray-400)'}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'white', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '.08em' }}>Categories</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports'].map(cat => (
                <Link key={cat} to={`/products?category=${encodeURIComponent(cat)}`}
                  style={{ fontSize: '0.875rem', color: 'var(--gray-400)', transition: 'color .15s' }}
                  onMouseEnter={e => e.target.style.color = 'white'}
                  onMouseLeave={e => e.target.style.color = 'var(--gray-400)'}
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'white', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '.08em' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { Icon: FiMail, text: 'support@shopnest.com' },
                { Icon: FiPhone, text: '+91 98765 43210' },
                { Icon: FiMapPin, text: 'Mumbai, Maharashtra, India' },
              ].map(({ Icon, text }, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--gray-400)' }}>
                  <Icon size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--gray-800)', paddingTop: '1.25rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
            © {new Date().getFullYear()} ShopNest. All rights reserved.
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
            Built with ❤️ using MERN Stack
          </p>
        </div>
      </div>
    </footer>
  );
}
