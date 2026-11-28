import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiShield, FiLogOut, FiPackage } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <div className="page-enter">
      <div className="container" style={{ padding: '1.5rem 1rem', maxWidth: '720px' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>My Profile</h1>

        {/* Profile card */}
        <div className="card" style={{ padding: '1.75rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{
              width: '72px', height: '72px', borderRadius: '50%',
              background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.75rem', fontWeight: 800, color: 'white', flexShrink: 0,
            }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--gray-900)' }}>{user?.name}</h2>
              <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>{user?.email}</p>
              <span className={`badge ${isAdmin ? 'badge-warning' : 'badge-primary'}`} style={{ marginTop: '0.375rem' }}>
                {isAdmin ? '👑 Administrator' : '👤 Customer'}
              </span>
            </div>
          </div>

          <div className="divider" />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
            {[
              { icon: FiUser, label: 'Full Name', value: user?.name },
              { icon: FiMail, label: 'Email', value: user?.email },
              { icon: FiShield, label: 'Account Type', value: user?.role === 'admin' ? 'Administrator' : 'Customer' },
              { icon: FiShield, label: 'Account ID', value: user?._id?.slice(-8).toUpperCase() },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.75rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
                <div style={{ width: '34px', height: '34px', borderRadius: 'var(--radius)', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={15} color="var(--primary)" />
                </div>
                <div>
                  <p style={{ fontSize: '0.7rem', color: 'var(--gray-400)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</p>
                  <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)', marginTop: '0.125rem', wordBreak: 'break-all' }}>{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          <button
            className="card"
            onClick={() => navigate('/orders')}
            style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'box-shadow .2s' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius)', background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiPackage size={17} color="var(--primary)" />
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>My Orders</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>View and track your orders</p>
            </div>
          </button>

          {isAdmin && (
            <button
              className="card"
              onClick={() => navigate('/admin')}
              style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'box-shadow .2s' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
            >
              <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius)', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiShield size={17} color="var(--warning)" />
              </div>
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>Admin Panel</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>Manage your store</p>
              </div>
            </button>
          )}

          <button
            onClick={handleLogout}
            style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem', border: '1.5px solid #fee2e2', borderRadius: 'var(--radius-lg)', cursor: 'pointer', background: 'white', color: 'var(--danger)', fontWeight: 600, fontSize: '0.9rem', transition: 'background .15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#fff5f5'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'white'; }}
          >
            <FiLogOut size={17} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
