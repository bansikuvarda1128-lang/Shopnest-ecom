import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { FiCheckCircle, FiPackage, FiArrowRight } from 'react-icons/fi';

export default function OrderConfirmationPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const order = state?.order;

  useEffect(() => {
    if (!order) navigate('/');
  }, [order, navigate]);

  if (!order) return null;

  return (
    <div className="page-enter" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '560px', width: '100%', textAlign: 'center' }}>
        {/* Success icon */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FiCheckCircle size={44} color="var(--success)" />
          </div>
        </div>

        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--gray-900)', marginBottom: '0.5rem' }}>Order Placed!</h1>
        <p style={{ color: 'var(--gray-500)', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Thank you for your purchase. Your order is confirmed and will be processed shortly.
        </p>

        {/* Order details card */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <FiPackage size={18} color="var(--primary)" />
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Order Details</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              ['Order ID', order._id?.slice(-12).toUpperCase()],
              ['Status', order.status || 'Pending'],
              ['Total', `₹${Number(order.totalPrice).toLocaleString('en-IN')}`],
              ['Payment', order.paymentId === 'COD' ? 'Cash on Delivery' : 'Paid Online'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', padding: '0.5rem 0', borderBottom: '1px solid var(--gray-100)' }}>
                <span style={{ color: 'var(--gray-500)' }}>{k}</span>
                <span style={{ fontWeight: 600, color: 'var(--gray-800)', textTransform: k === 'Status' ? 'capitalize' : 'none' }}>{v}</span>
              </div>
            ))}

            {order.address && (
              <div style={{ padding: '0.5rem 0', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--gray-500)' }}>Delivering to</span>
                <p style={{ fontWeight: 600, color: 'var(--gray-800)', marginTop: '0.25rem', lineHeight: 1.6 }}>
                  {order.address.fullName}, {order.address.street}, {order.address.city} - {order.address.postalCode}, {order.address.country}
                </p>
              </div>
            )}
          </div>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginBottom: '1.5rem' }}>
          A confirmation email has been sent to your registered email address.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/orders" className="btn btn-primary btn-lg">
            <FiPackage size={17} /> View My Orders
          </Link>
          <Link to="/products" className="btn btn-outline btn-lg">
            Continue Shopping <FiArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
