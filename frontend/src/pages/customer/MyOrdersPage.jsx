import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiXCircle, FiRotateCcw } from 'react-icons/fi';
import { cancelMyOrder, getMyOrders, returnMyOrder } from '../../services/orderService';
import { TableRowSkeleton } from '../../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  pending: 'badge-warning',
  confirmed: 'badge-primary',
  shipped: 'badge-primary',
  delivered: 'badge-success',
  returned: 'badge-gray',
  cancelled: 'badge-danger',
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    getMyOrders()
      .then(({ data }) => setOrders(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (order) => {
    setUpdating(order._id);
    try {
      const { data } = await cancelMyOrder(order._id);
      setOrders(prev => prev.map(item => item._id === order._id ? data.order : item));
      setSelected(selected?._id === order._id ? data.order : selected);
      toast.success('Order cancelled');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel order');
    } finally {
      setUpdating(null);
    }
  };

  const handleReturn = async (order) => {
    setUpdating(order._id);
    try {
      const { data } = await returnMyOrder(order._id);
      setOrders(prev => prev.map(item => item._id === order._id ? data.order : item));
      setSelected(selected?._id === order._id ? data.order : selected);
      toast.success('Return requested');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to request return');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 1rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>My Orders</h1>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Order ID</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
            <tbody>{Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)}</tbody>
          </table>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="empty-state page-enter" style={{ minHeight: '70vh' }}>
        <div style={{ fontSize: '4rem', opacity: 0.3 }}>📦</div>
        <h3>No orders yet</h3>
        <p>You haven't placed any orders. Start shopping!</p>
        <Link to="/products" className="btn btn-primary">Shop Now</Link>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>My Orders</h1>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.8rem' }}>
                    #{order._id?.slice(-8).toUpperCase()}
                  </td>
                  <td style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td style={{ color: 'var(--gray-600)' }}>
                    {order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
                  </td>
                  <td style={{ fontWeight: 700 }}>₹{Number(order.totalPrice).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge ${STATUS_STYLES[order.status] || 'badge-gray'}`} style={{ textTransform: 'capitalize' }}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSelected(selected?._id === order._id ? null : order)}
                        style={{ color: 'var(--primary)', fontSize: '0.8rem' }}
                      >
                        <FiEye size={14} /> Details
                      </button>
                      {['pending', 'confirmed'].includes(order.status) && (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleCancel(order)}
                          disabled={updating === order._id}
                          style={{ color: 'var(--danger)' }}
                          aria-label="Cancel order"
                        >
                          <FiXCircle size={14} /> Cancel
                        </button>
                      )}
                      {order.status === 'delivered' && order.deliveredAt && now >= new Date(order.deliveredAt).getTime() && now - new Date(order.deliveredAt).getTime() <= 7 * 24 * 60 * 60 * 1000 && (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleReturn(order)}
                          disabled={updating === order._id}
                          style={{ color: 'var(--primary)' }}
                          aria-label="Return order"
                        >
                          <FiRotateCcw size={14} /> Return
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Order detail panel */}
        {selected && (
          <div className="card" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontWeight: 700 }}>Order #{selected._id?.slice(-8).toUpperCase()}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>Close</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Status</p>
                <span className={`badge ${STATUS_STYLES[selected.status] || 'badge-gray'}`} style={{ textTransform: 'capitalize' }}>{selected.status}</span>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Date</p>
                <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>{new Date(selected.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Total</p>
                <p style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)' }}>₹{Number(selected.totalPrice).toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Payment</p>
                <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>{selected.paymentId === 'COD' ? 'Cash on Delivery' : 'Online'}</p>
              </div>
            </div>

            {selected.address && (
              <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius)', padding: '0.875rem', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
                <p style={{ fontWeight: 600, color: 'var(--gray-700)', marginBottom: '0.25rem' }}>Delivery Address</p>
                <p style={{ color: 'var(--gray-500)', lineHeight: 1.7 }}>
                  {selected.address.fullName}, {selected.address.street}, {selected.address.city} - {selected.address.postalCode}, {selected.address.country}
                </p>
              </div>
            )}

            <div>
              <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-700)', marginBottom: '0.75rem' }}>Items</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {selected.items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)', fontSize: '0.875rem' }}>
                    <div>
                      <p style={{ fontWeight: 600 }}>{item.productId?.name || 'Product'}{item.size ? ` (${item.size})` : ''}</p>
                      <p style={{ color: 'var(--gray-400)', fontSize: '0.75rem' }}>Qty: {item.qty}</p>
                    </div>
                    <span style={{ fontWeight: 700 }}>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
