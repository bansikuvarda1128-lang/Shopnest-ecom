import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FiShoppingCart, FiHeart, FiUser, FiSearch, FiMenu, FiX,
  FiLogOut, FiPackage, FiSettings, FiChevronDown, FiGrid,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports', 'Beauty', 'Toys', 'Automotive'];

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const userMenuRef = useRef(null);
  const catMenuRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
      if (catMenuRef.current && !catMenuRef.current.contains(e.target)) setCatMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <header style={{ background: 'var(--white)', boxShadow: '0 1px 0 var(--gray-200)', position: 'sticky', top: 0, zIndex: 100 }}>
      {/* Top bar */}
      <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '1rem', height: '64px' }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0, textDecoration: 'none' }}>
          <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FiShoppingCart size={18} color="white" />
          </div>
          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.02em' }}>
            Shop<span style={{ color: 'var(--accent)' }}>Nest</span>
          </span>
        </Link>

        {/* Categories dropdown — desktop */}
        <div ref={catMenuRef} style={{ position: 'relative', display: 'none' }} className="desktop-only">
          <button
            onClick={() => setCatMenuOpen(v => !v)}
            className="btn btn-ghost"
            style={{ gap: '0.25rem', color: 'var(--gray-700)', fontSize: '0.875rem' }}
          >
            <FiGrid size={15} />
            Categories
            <FiChevronDown size={14} style={{ transition: 'transform .2s', transform: catMenuOpen ? 'rotate(180deg)' : 'none' }} />
          </button>
          {catMenuOpen && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', left: 0, background: 'white',
              borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', padding: '0.5rem',
              minWidth: '180px', zIndex: 200,
            }}>
              {CATEGORIES.map(cat => (
                <Link
                  key={cat}
                  to={`/products?category=${encodeURIComponent(cat)}`}
                  onClick={() => setCatMenuOpen(false)}
                  style={{
                    display: 'block', padding: '0.5rem 0.875rem', borderRadius: 'var(--radius)',
                    fontSize: '0.875rem', color: 'var(--gray-700)',
                    transition: 'background .15s',
                  }}
                  onMouseEnter={e => e.target.style.background = 'var(--gray-50)'}
                  onMouseLeave={e => e.target.style.background = 'transparent'}
                >
                  {cat}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearch} style={{ flex: 1, display: 'flex', maxWidth: '520px', margin: '0 auto' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <FiSearch size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', pointerEvents: 'none' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="form-input"
              style={{ paddingLeft: '2.25rem', paddingRight: '4rem', width: '100%', height: '40px' }}
            />
            <button
              type="submit"
              className="btn btn-primary"
              style={{ position: 'absolute', right: 0, top: 0, height: '40px', borderRadius: '0 var(--radius) var(--radius) 0', padding: '0 1rem' }}
            >
              Search
            </button>
          </div>
        </form>

        {/* Right icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
          {/* Wishlist */}
          <Link to="/wishlist" className="btn btn-ghost btn-icon" style={{ position: 'relative' }} aria-label="Wishlist">
            <FiHeart size={20} />
            {wishlistCount > 0 && <Badge count={wishlistCount} />}
          </Link>

          {/* Cart */}
          <Link to="/cart" className="btn btn-ghost btn-icon" style={{ position: 'relative' }} aria-label="Cart">
            <FiShoppingCart size={20} />
            {cartCount > 0 && <Badge count={cartCount} />}
          </Link>

          {/* User menu */}
          <div ref={userMenuRef} style={{ position: 'relative' }}>
            <button onClick={() => setUserMenuOpen(v => !v)} className="btn btn-ghost btn-icon" aria-label="Account">
              <FiUser size={20} />
            </button>
            {userMenuOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                background: 'white', borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)', padding: '0.5rem',
                minWidth: '200px', zIndex: 200,
              }}>
                {user ? (
                  <>
                    <div style={{ padding: '0.625rem 0.875rem', borderBottom: '1px solid var(--gray-100)', marginBottom: '0.25rem' }}>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)' }}>{user.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{user.email}</p>
                    </div>
                    <MenuLink to="/profile" icon={<FiUser size={15} />} label="My Profile" onClick={() => setUserMenuOpen(false)} />
                    <MenuLink to="/orders" icon={<FiPackage size={15} />} label="My Orders" onClick={() => setUserMenuOpen(false)} />
                    {isAdmin && (
                      <MenuLink to="/admin" icon={<FiSettings size={15} />} label="Admin Panel" onClick={() => setUserMenuOpen(false)} />
                    )}
                    <div style={{ borderTop: '1px solid var(--gray-100)', marginTop: '0.25rem', paddingTop: '0.25rem' }}>
                      <button
                        onClick={handleLogout}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.5rem',
                          width: '100%', padding: '0.5rem 0.875rem', borderRadius: 'var(--radius)',
                          border: 'none', background: 'transparent', cursor: 'pointer',
                          fontSize: '0.875rem', color: 'var(--danger)', fontWeight: 500,
                          transition: 'background .15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = '#fee2e2'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <FiLogOut size={15} /> Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <MenuLink to="/login" icon={<FiUser size={15} />} label="Login" onClick={() => setUserMenuOpen(false)} />
                    <MenuLink to="/register" icon={<FiUser size={15} />} label="Create Account" onClick={() => setUserMenuOpen(false)} />
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="btn btn-ghost btn-icon mobile-only"
            onClick={() => setMobileOpen(v => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{ background: 'white', borderTop: '1px solid var(--gray-100)', padding: '1rem' }}>
          <form onSubmit={handleSearch} style={{ marginBottom: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <FiSearch size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="form-input"
                style={{ paddingLeft: '2.25rem', width: '100%' }}
              />
            </div>
          </form>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <p style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '.06em', padding: '0.25rem 0.5rem' }}>Categories</p>
            {CATEGORIES.map(cat => (
              <Link
                key={cat}
                to={`/products?category=${encodeURIComponent(cat)}`}
                style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius)', fontSize: '0.875rem', color: 'var(--gray-700)' }}
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @media (min-width: 768px) { .desktop-only { display: block !important; } .mobile-only { display: none !important; } }
        @media (max-width: 767px) { .desktop-only { display: none !important; } }
      `}</style>
    </header>
  );
}

function Badge({ count }) {
  return (
    <span style={{
      position: 'absolute', top: '-2px', right: '-2px',
      background: 'var(--accent)', color: 'white',
      borderRadius: '50%', width: '17px', height: '17px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '0.6rem', fontWeight: 700, lineHeight: 1,
    }}>
      {count > 99 ? '99+' : count}
    </span>
  );
}

function MenuLink({ to, icon, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        padding: '0.5rem 0.875rem', borderRadius: 'var(--radius)',
        fontSize: '0.875rem', color: 'var(--gray-700)',
        transition: 'background .15s',
      }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {icon} {label}
    </Link>
  );
}
