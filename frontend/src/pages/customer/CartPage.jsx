import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const PLACEHOLDER = 'https://placehold.co/80x80?text=No+Image';

export default function CartPage() {
  const { cartItems, removeFromCart, updateQty, clearCart, cartTotal } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const shipping = cartTotal > 499 ? 0 : 49;
  const total = cartTotal + shipping;

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please login to proceed to checkout');
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="page-enter" style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '5rem', opacity: 0.3 }}>🛒</div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--gray-700)' }}>Your cart is empty</h2>
        <p style={{ color: 'var(--gray-400)', fontSize: '0.9rem' }}>Looks like you haven't added anything yet.</p>
        <Link to="/products" className="btn btn-primary btn-lg">
          <FiShoppingBag size={18} /> Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Shopping Cart</h1>
          <span style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>{cartItems.length} item{cartItems.length !== 1 ? 's' : ''}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }} className="cart-grid">
          {/* Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {cartItems.map(item => {
              const otherSizeQty = cartItems
                .filter(cartItem => cartItem._id === item._id && (cartItem.selectedSize || '') !== (item.selectedSize || ''))
                .reduce((sum, cartItem) => sum + cartItem.qty, 0);
              const maxQty = item.stock - otherSizeQty;
              return (
              <div key={`${item._id}-${item.selectedSize || 'default'}`} className="card" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <Link to={`/products/${item._id}`}>
                  <img
                    src={item.images?.[0] || item.imageUrls || PLACEHOLDER}
                    alt={item.name}
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius)', flexShrink: 0 }}
                    onError={e => { e.target.src = PLACEHOLDER; }}
                  />
                </Link>
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <Link to={`/products/${item._id}`} style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--gray-800)', textDecoration: 'none' }}>
                    {item.name}
                  </Link>
                  <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.2rem' }}>{item.category}</p>
                  {item.selectedSize && <p style={{ fontSize: '0.8rem', color: 'var(--gray-600)', marginTop: '0.2rem' }}>Size: {item.selectedSize}</p>}
                  <p style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.375rem' }}>
                    ₹{Number(item.price).toLocaleString('en-IN')}
                  </p>
                </div>
                {/* Qty controls */}
                <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--gray-200)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                  <button className="btn btn-ghost btn-icon" style={{ borderRadius: 0, width: '32px', height: '32px' }} onClick={() => updateQty(item._id, item.qty - 1, item.selectedSize || '')}><FiMinus size={13} /></button>
                  <span style={{ width: '36px', textAlign: 'center', fontWeight: 700, fontSize: '0.875rem' }}>{item.qty}</span>
                  <button className="btn btn-ghost btn-icon" style={{ borderRadius: 0, width: '32px', height: '32px' }} onClick={() => updateQty(item._id, item.qty + 1, item.selectedSize || '')} disabled={item.qty >= maxQty}><FiPlus size={13} /></button>
                </div>
                {/* Line total */}
                <span style={{ fontWeight: 700, fontSize: '1rem', minWidth: '80px', textAlign: 'right' }}>
                  ₹{(item.price * item.qty).toLocaleString('en-IN')}
                </span>
                <button
                  className="btn btn-ghost btn-icon"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => { removeFromCart(item._id, item.selectedSize || ''); toast.success('Item removed'); }}
                  aria-label="Remove item"
                >
                  <FiTrash2 size={17} />
                </button>
              </div>
            );})}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => { clearCart(); toast.success('Cart cleared'); }}>
                <FiTrash2 size={14} /> Clear Cart
              </button>
            </div>
          </div>

          {/* Order summary */}
          <div>
            <div className="card" style={{ padding: '1.25rem', position: 'sticky', top: '80px' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '1rem' }}>Order Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {[
                  ['Subtotal', `₹${cartTotal.toLocaleString('en-IN')}`],
                  ['Shipping', shipping === 0 ? 'FREE' : `₹${shipping}`],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--gray-500)' }}>{k}</span>
                    <span style={{ fontWeight: 500, color: shipping === 0 && k === 'Shipping' ? 'var(--success)' : 'var(--gray-800)' }}>{v}</span>
                  </div>
                ))}
                {shipping > 0 && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>Add ₹{499 - cartTotal} more for free shipping</p>
                )}
                <div className="divider" style={{ margin: '0.5rem 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 700, fontSize: '1rem' }}>Total</span>
                  <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)' }}>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <button className="btn btn-primary btn-full btn-lg" style={{ marginTop: '1.25rem' }} onClick={handleCheckout}>
                Proceed to Checkout <FiArrowRight size={17} />
              </button>
              <Link to="/products" style={{ display: 'block', textAlign: 'center', marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`@media(min-width:900px){.cart-grid{grid-template-columns:1fr 320px!important;}}`}</style>
    </div>
  );
}
