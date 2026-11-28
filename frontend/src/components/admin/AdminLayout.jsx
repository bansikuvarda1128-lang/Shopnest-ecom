import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiGrid, FiPackage, FiShoppingBag, FiUsers, FiBarChart2,
  FiLogOut, FiMenu, FiX, FiShoppingCart, FiChevronRight,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/admin', icon: FiBarChart2, label: 'Dashboard', exact: true },
  { to: '/admin/products', icon: FiPackage, label: 'Products' },
  { to: '/admin/orders', icon: FiShoppingBag, label: 'Orders' },
  { to: '/admin/users', icon: FiUsers, label: 'Users' },
];

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  const Sidebar = () => (
    <nav className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
      {/* Logo */}
      <div style={{ padding: '1.25rem 1rem', borderBottom: '1px solid rgba(255,255,255,.08)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <FiShoppingCart size={17} color="white" />
        </div>
        <div>
          <p style={{ fontWeight: 800, color: 'white', fontSize: '1rem', lineHeight: 1 }}>ShopNest</p>
          <p style={{ fontSize: '0.65rem', color: 'var(--gray-400)', marginTop: '1px' }}>Admin Panel</p>
        </div>
        <button
          className="mobile-only"
          onClick={() => setSidebarOpen(false)}
          style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer' }}
        >
          <FiX size={18} />
        </button>
      </div>

      {/* Nav items */}
      <div style={{ padding: '0.75rem 0.5rem', flex: 1 }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.625rem',
              padding: '0.625rem 0.875rem', borderRadius: 'var(--radius)',
              margin: '0.125rem 0', fontSize: '0.875rem', fontWeight: 500,
              background: isActive({ to, exact: to === '/admin' }) ? 'rgba(37,99,235,.3)' : 'transparent',
              color: isActive({ to, exact: to === '/admin' }) ? 'white' : 'var(--gray-400)',
              transition: 'all .15s', textDecoration: 'none',
            }}
            onMouseEnter={e => { if (!isActive({ to, exact: to === '/admin' })) e.currentTarget.style.background = 'rgba(255,255,255,.06)'; }}
            onMouseLeave={e => { if (!isActive({ to, exact: to === '/admin' })) e.currentTarget.style.background = 'transparent'; }}
          >
            <Icon size={17} />
            {label}
            {isActive({ to, exact: to === '/admin' }) && <FiChevronRight size={14} style={{ marginLeft: 'auto' }} />}
          </Link>
        ))}
      </div>

      {/* User + logout */}
      <div style={{ padding: '0.75rem', borderTop: '1px solid rgba(255,255,255,.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem', padding: '0.5rem 0.375rem' }}>
          <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
            <p style={{ fontSize: '0.65rem', color: 'var(--gray-500)' }}>Administrator</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%',
            padding: '0.5rem 0.875rem', borderRadius: 'var(--radius)', border: 'none',
            background: 'transparent', color: 'var(--gray-400)', cursor: 'pointer',
            fontSize: '0.875rem', transition: 'all .15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,.15)'; e.currentTarget.style.color = '#fca5a5'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--gray-400)'; }}
        >
          <FiLogOut size={15} /> Logout
        </button>
      </div>
      <style>{`@media (min-width: 769px) { .mobile-only { display: none !important; } }`}</style>
    </nav>
  );

  return (
    <div className="admin-layout">
      <Sidebar />
      <main className="admin-main">
        {/* Mobile topbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }} className="mobile-only">
          <button onClick={() => setSidebarOpen(true)} className="btn btn-ghost btn-icon">
            <FiMenu size={22} />
          </button>
          <span style={{ fontWeight: 700, fontSize: '1rem' }}>Admin Panel</span>
          <Link to="/" style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>View Store</Link>
        </div>
        <div className="page-enter">{children}</div>
      </main>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 49 }}
          className="mobile-only"
        />
      )}
      <style>{`@media (min-width: 769px) { .mobile-only { display: none !important; } }`}</style>
    </div>
  );
}
