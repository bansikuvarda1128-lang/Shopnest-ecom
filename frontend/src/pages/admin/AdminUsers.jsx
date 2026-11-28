import { useState, useEffect } from 'react';
import { FiSearch, FiUser, FiShield } from 'react-icons/fi';
import { getUsers } from '../../services/authService';
import { TableRowSkeleton } from '../../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    getUsers()
      .then(({ data }) => setUsers(data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u => {
    const matchSearch = !search ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const admins = users.filter(u => u.role === 'admin').length;
  const customers = users.filter(u => u.role === 'user').length;

  return (
    <div className="page-enter">
      <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>Users</h1>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Users', value: users.length, icon: FiUser, bg: '#dbeafe', color: 'var(--primary)' },
          { label: 'Customers', value: customers, icon: FiUser, bg: '#dcfce7', color: 'var(--success)' },
          { label: 'Admins', value: admins, icon: FiShield, bg: '#fef3c7', color: 'var(--warning)' },
        ].map(({ label, value, icon: Icon, bg, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={20} color={color} />
            </div>
            <div>
              <p className="stat-label">{label}</p>
              <p className="stat-value">{loading ? '...' : value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px', maxWidth: '360px' }}>
          <FiSearch size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '2.25rem' }}
          />
        </div>
        <select
          className="form-select"
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
          style={{ height: '40px', minWidth: '130px' }}
        >
          <option value="all">All Roles</option>
          <option value="user">Customers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Avatar</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>User ID</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--gray-400)' }}>No users found</td></tr>
            ) : filtered.map(user => (
              <tr key={user._id}>
                <td>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '50%',
                    background: user.role === 'admin' ? '#fef3c7' : 'var(--primary-light)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '0.875rem',
                    color: user.role === 'admin' ? 'var(--warning)' : 'var(--primary)',
                  }}>
                    {user.name?.charAt(0)?.toUpperCase()}
                  </div>
                </td>
                <td style={{ fontWeight: 600 }}>{user.name}</td>
                <td style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>{user.email}</td>
                <td>
                  <span className={`badge ${user.role === 'admin' ? 'badge-warning' : 'badge-primary'}`} style={{ textTransform: 'capitalize' }}>
                    {user.role === 'admin' ? '👑 Admin' : '👤 Customer'}
                  </span>
                </td>
                <td style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                  {user._id?.slice(-10).toUpperCase()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
