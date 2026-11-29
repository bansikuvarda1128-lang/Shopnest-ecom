import { useState, useEffect } from 'react';
import { FiSearch, FiChevronDown } from 'react-icons/fi';
import { getAllOrders, updateOrderStatus } from '../../services/orderService';
import { TableRowSkeleton } from '../../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['pending', 'confirmed', 'shipped', 'delivered', 'returned', 'cancelled'];
const STATUS_STYLES = {
  pending: 'badge-warning',
  confirmed: 'badge-primary',
  shipped: 'badge-primary',
  delivered: 'badge-success',
  returned: 'badge-gray',
  cancelled: 'badge-danger',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updating, setUpdating] = useState(null);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    getAllOrders()
      .then(({ data }) => setOrders(data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter(o => {
    const matchSearch = !search ||
      o._id?.toLowerCase().includes(search.toLowerCase()) ||
      o.user?.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleStatusChange = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, status);
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
      toast.success('Order status updated');
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="page-enter">
      <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>Orders</h1>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px', maxWidth: '360px' }}>
          <FiSearch size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search by order ID or customer..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '2.25rem' }}
          />
        </div>
        <select
          className="form-select"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{ height: '40px', minWidth: '140px' }}
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {/* Summary chips */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {['all', ...STATUS_OPTIONS].map(s => {
          const count = s === 'all' ? orders.length : orders.filter(o => o.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              style={{
                padding: '0.25rem 0.75rem', borderRadius: '9999px', border: 'none', cursor: 'pointer',
                fontSize: '0.75rem', fontWeight: 600, transition: 'all .15s',
                background: statusFilter === s ? 'var(--primary)' : 'var(--gray-100)',
                color: statusFilter === s ? 'white' : 'var(--gray-600)',
              }}
            >
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)} ({count})
            </button>
          );
        })}
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--gray-400)' }}>No orders found</td></tr>
            ) : filtered.map(order => (
              <>
                <tr key={order._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 600 }}>#{order._id?.slice(-8).toUpperCase()}</td>
                  <td style={{ fontWeight: 500 }}>{order.user?.name || 'N/A'}</td>
                  <td style={{ color: 'var(--gray-500)' }}>{order.items?.length}</td>
                  <td style={{ fontWeight: 700 }}>₹{Number(order.totalPrice).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge ${STATUS_STYLES[order.status] || 'badge-gray'}`} style={{ textTransform: 'capitalize' }}>
                      {order.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <select
                        value={order.status}
                        onChange={e => handleStatusChange(order._id, e.target.value)}
                        disabled={updating === order._id}
                        className="form-select"
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', height: '30px', width: 'auto' }}
                      >
                        {STATUS_OPTIONS.map(s => (
                          <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                      <button
                        className="btn btn-ghost btn-sm btn-icon"
                        onClick={() => setExpanded(expanded === order._id ? null : order._id)}
                        style={{ color: 'var(--primary)' }}
                        aria-label="Toggle details"
                      >
                        <FiChevronDown size={15} style={{ transition: 'transform .2s', transform: expanded === order._id ? 'rotate(180deg)' : 'none' }} />
                      </button>
                    </div>
                  </td>
                </tr>
                {expanded === order._id && (
                  <tr key={`${order._id}-detail`}>
                    <td colSpan={7} style={{ background: 'var(--gray-50)', padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div>
                          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', marginBottom: '0.375rem' }}>Items</p>
                          {order.items?.map((item, i) => (
                            <p key={i} style={{ fontSize: '0.8rem', color: 'var(--gray-700)' }}>
                              {item.productId?.name || 'Product'}{item.size ? ` (${item.size})` : ''} × {item.qty} = ₹{(item.price * item.qty).toLocaleString('en-IN')}
                            </p>
                          ))}
                        </div>
                        <div>
                          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', marginBottom: '0.375rem' }}>Delivery Address</p>
                          {order.address ? (
                            <p style={{ fontSize: '0.8rem', color: 'var(--gray-700)', lineHeight: 1.6 }}>
                              {order.address.fullName}<br />
                              {order.address.street}, {order.address.city} - {order.address.postalCode}<br />
                              {order.address.country}
                            </p>
                          ) : <p style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>Not available</p>}
                        </div>
                        <div>
                          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', marginBottom: '0.375rem' }}>Payment</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--gray-700)' }}>
                            {order.paymentId === 'COD' ? 'Cash on Delivery' : order.paymentId ? `Online (${order.paymentId.slice(0, 16)}...)` : 'Pending'}
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
