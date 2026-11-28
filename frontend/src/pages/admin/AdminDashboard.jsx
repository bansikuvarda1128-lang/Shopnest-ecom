import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiShoppingBag, FiPackage, FiDollarSign, FiArrowRight, FiTrendingUp } from 'react-icons/fi';
import { getAdminStats } from '../../services/analyticsService';
import { getAllOrders } from '../../services/orderService';
import Spinner from '../../components/common/Spinner';

const STATUS_STYLES = {
  pending: 'badge-warning',
  shipped: 'badge-primary',
  delivered: 'badge-success',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.allSettled([getAdminStats(), getAllOrders()])
      .then(([statsResult, ordersResult]) => {
        if (statsResult.status === 'fulfilled') {
          setStats(statsResult.value.data);
        }
        if (ordersResult.status === 'fulfilled') {
          setRecentOrders(ordersResult.value.data.slice(0, 5));
        }
        const failedRequest = [statsResult, ordersResult].find(result => result.status === 'rejected');
        if (failedRequest) {
          setError(failedRequest.reason?.response?.data?.message || 'Unable to load some dashboard data.');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spinner size="xl" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: FiUsers, bg: '#dbeafe', color: '#2563eb' },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: FiShoppingBag, bg: '#dcfce7', color: '#16a34a' },
    { label: 'Total Products', value: stats?.totalProducts ?? 0, icon: FiPackage, bg: '#fef3c7', color: '#d97706' },
    { label: 'Revenue', value: `₹${Number(stats?.totalRevenue ?? 0).toLocaleString('en-IN')}`, icon: FiDollarSign, bg: '#ede9fe', color: '#7c3aed' },
  ];

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)' }}>Dashboard</h1>
          <p style={{ color: 'var(--gray-400)', fontSize: '0.875rem', marginTop: '0.125rem' }}>
            Welcome back! Here's what's happening with your store.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--primary-light)', padding: '0.4rem 0.875rem', borderRadius: 'var(--radius)', fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
          <FiTrendingUp size={14} /> Live Data
        </div>
      </div>

      {error && (
        <div role="alert" style={{ marginBottom: '1.25rem', padding: '0.75rem 1rem', borderRadius: 'var(--radius)', background: '#fef2f2', color: '#b91c1c', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {cards.map(({ label, value, icon: Icon, bg, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={22} color={color} />
            </div>
            <div>
              <p className="stat-label">{label}</p>
              <p className="stat-value">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="card">
        <div style={{ padding: '1.25rem 1.25rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Recent Orders</h2>
          <Link to="/admin/orders" style={{ fontSize: '0.8rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none', fontWeight: 600 }}>
            View all <FiArrowRight size={13} />
          </Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '2rem' }}>No orders yet</td></tr>
              ) : recentOrders.map(order => (
                <tr key={order._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 600 }}>#{order._id?.slice(-8).toUpperCase()}</td>
                  <td>{order.user?.name || 'Guest'}</td>
                  <td style={{ fontWeight: 700 }}>₹{Number(order.totalPrice).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge ${STATUS_STYLES[order.status] || 'badge-gray'}`} style={{ textTransform: 'capitalize' }}>
                      {order.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.875rem', marginTop: '1.5rem' }}>
        {[
          { to: '/admin/products/new', label: 'Add Product', icon: FiPackage, bg: '#dbeafe', color: '#2563eb' },
          { to: '/admin/orders', label: 'Manage Orders', icon: FiShoppingBag, bg: '#dcfce7', color: '#16a34a' },
          { to: '/admin/users', label: 'View Users', icon: FiUsers, bg: '#fef3c7', color: '#d97706' },
        ].map(({ to, label, icon: Icon, bg, color }) => (
          <Link key={to} to={to} style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem',
            background: 'white', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow)',
            textDecoration: 'none', transition: 'box-shadow .2s, transform .2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow)'; e.currentTarget.style.transform = 'none'; }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius)', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={17} color={color} />
            </div>
            <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)' }}>{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
