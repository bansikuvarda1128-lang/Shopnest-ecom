import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiCreditCard, FiCheck, FiX, FiShield, FiSmartphone } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { createOrder } from '../../services/orderService';
import toast from 'react-hot-toast';
import Spinner from '../../components/common/Spinner';

const PLACEHOLDER = 'https://placehold.co/60x60?text=No+Image';

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = address, 2 = review + pay
  const [loading, setLoading] = useState(false);
  const [demoPaymentOpen, setDemoPaymentOpen] = useState(false);
  const [demoMethod, setDemoMethod] = useState('card');
  const [demoPaymentError, setDemoPaymentError] = useState('');
  const [demoDetails, setDemoDetails] = useState({ cardNumber: '', expiry: '', cvv: '', upiId: '' });

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    street: '',
    city: '',
    postalCode: '',
    country: 'India',
  });
  const [errors, setErrors] = useState({});

  const shipping = cartTotal > 499 ? 0 : 49;
  const total = cartTotal + shipping;

  const validate = () => {
    const e = {};
    if (!address.fullName.trim()) e.fullName = 'Full name is required';
    if (!address.street.trim()) e.street = 'Street address is required';
    if (!address.city.trim()) e.city = 'City is required';
    if (!address.postalCode.trim()) e.postalCode = 'Postal code is required';
    if (!/^\d{6}$/.test(address.postalCode)) e.postalCode = 'Enter a valid 6-digit postal code';
    if (!address.country.trim()) e.country = 'Country is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAddressNext = (e) => {
    e.preventDefault();
    if (validate()) setStep(2);
  };

  const openDemoPayment = () => {
    setDemoPaymentError('');
    setDemoPaymentOpen(true);
  };

  const finishPaidOrder = async (paymentId) => {
    setLoading(true);
    try {
      const orderItems = cartItems.map(item => ({
        productId: item._id,
        qty: item.qty,
        price: item.price,
        size: item.selectedSize || '',
      }));
      const { data } = await createOrder({
        items: orderItems,
        totalAmount: total,
        address,
        paymentId,
      });
      clearCart();
      setDemoPaymentOpen(false);
      toast.success('Demo payment successful. Order placed!');
      navigate('/order-confirmation', { state: { order: data.order } });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoPayment = () => {
    if (demoMethod === 'card' && (!demoDetails.cardNumber.trim() || !demoDetails.expiry.trim() || !demoDetails.cvv.trim())) {
      setDemoPaymentError('Enter the demo card details to continue.');
      return;
    }
    if (demoMethod === 'upi' && !demoDetails.upiId.trim()) {
      setDemoPaymentError('Enter a demo UPI ID to continue.');
      return;
    }
    setDemoPaymentError('');
    finishPaidOrder(`demo_pay_${Date.now()}`);
  };

  const simulateDemoFailure = () => {
    setDemoPaymentError('Demo payment declined. Try again or choose another method.');
  };

  const handleCOD = async () => {
    setLoading(true);
    try {
      const orderItems = cartItems.map(item => ({
        productId: item._id,
        qty: item.qty,
        price: item.price,
        size: item.selectedSize || '',
      }));
      const { data } = await createOrder({
        items: orderItems,
        totalAmount: total,
        address,
        paymentId: 'COD',
      });
      clearCart();
      toast.success('Order placed! Pay on delivery.');
      navigate('/order-confirmation', { state: { order: data.order } });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="page-enter">
      <div className="container" style={{ padding: '1.5rem 1rem', maxWidth: '1100px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Checkout</h1>

        {/* Steps */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginBottom: '2rem' }}>
          {['Delivery Address', 'Review & Pay'].map((s, i) => {
            const n = i + 1;
            const active = step === n;
            const done = step > n;
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < 1 ? 1 : 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: done || active ? 'var(--primary)' : 'var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {done ? <FiCheck size={14} color="white" /> : <span style={{ fontSize: '0.75rem', fontWeight: 700, color: active ? 'white' : 'var(--gray-500)' }}>{n}</span>}
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: done || active ? 600 : 400, color: done || active ? 'var(--gray-800)' : 'var(--gray-400)' }}>{s}</span>
                </div>
                {i < 1 && <div style={{ flex: 1, height: '2px', background: done ? 'var(--primary)' : 'var(--gray-200)', margin: '0 0.75rem' }} />}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }} className="checkout-grid">
          {/* Left */}
          <div>
            {step === 1 && (
              <div className="card" style={{ padding: '1.5rem' }}>
                <h2 style={{ fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <FiMapPin size={18} color="var(--primary)" /> Delivery Address
                </h2>
                <form onSubmit={handleAddressNext} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {[
                    { key: 'fullName', label: 'Full Name', placeholder: 'John Doe' },
                    { key: 'street', label: 'Street Address', placeholder: '123, Main Street, Apartment 4B' },
                    { key: 'city', label: 'City', placeholder: 'Mumbai' },
                    { key: 'postalCode', label: 'Postal Code', placeholder: '400001' },
                    { key: 'country', label: 'Country', placeholder: 'India' },
                  ].map(({ key, label, placeholder }) => (
                    <div key={key} className="form-group">
                      <label className="form-label">{label}</label>
                      <input
                        type="text"
                        className={`form-input ${errors[key] ? 'error' : ''}`}
                        placeholder={placeholder}
                        value={address[key]}
                        onChange={e => setAddress(a => ({ ...a, [key]: e.target.value }))}
                      />
                      {errors[key] && <span className="form-error">{errors[key]}</span>}
                    </div>
                  ))}
                  <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: '0.5rem' }}>
                    Continue to Review
                  </button>
                </form>
              </div>
            )}

            {step === 2 && (
              <div className="card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h2 style={{ fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FiMapPin size={18} color="var(--primary)" /> Delivering to
                  </h2>
                  <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)} style={{ color: 'var(--primary)', fontSize: '0.8rem' }}>Change</button>
                </div>
                <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius)', padding: '0.875rem', fontSize: '0.875rem', color: 'var(--gray-700)', lineHeight: 1.8 }}>
                  <strong>{address.fullName}</strong><br />
                  {address.street}, {address.city} - {address.postalCode}, {address.country}
                </div>

                <div className="divider" />

                <h2 style={{ fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <FiCreditCard size={18} color="var(--primary)" /> Payment
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button
                    className="btn btn-primary btn-full btn-lg"
                    onClick={openDemoPayment}
                    disabled={loading}
                    style={{ position: 'relative' }}
                  >
                    {loading ? <Spinner size="sm" /> : <>Pay ₹{total.toLocaleString('en-IN')} online</>}
                  </button>
                  <button
                    className="btn btn-outline btn-full"
                    onClick={handleCOD}
                    disabled={loading}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order summary */}
          <div>
            <div className="card" style={{ padding: '1.25rem', position: 'sticky', top: '80px' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '1rem' }}>Order Summary ({cartItems.length} items)</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', maxHeight: '280px', overflowY: 'auto', marginBottom: '1rem' }}>
                {cartItems.map(item => (
                  <div key={item._id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <img src={item.images?.[0] || item.imageUrls || PLACEHOLDER} alt={item.name} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: 'var(--radius)', flexShrink: 0 }} onError={e => { e.target.src = PLACEHOLDER; }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--gray-800)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
                      {item.selectedSize && <p style={{ fontSize: '0.7rem', color: 'var(--gray-500)' }}>Size: {item.selectedSize}</p>}
                      <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>Qty: {item.qty}</p>
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <div className="divider" style={{ margin: '0.5rem 0' }} />
              {[['Subtotal', `₹${cartTotal.toLocaleString('en-IN')}`], ['Shipping', shipping === 0 ? 'FREE' : `₹${shipping}`]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--gray-500)' }}>{k}</span>
                  <span style={{ fontWeight: 500 }}>{v}</span>
                </div>
              ))}
              <div className="divider" style={{ margin: '0.5rem 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700 }}>Total</span>
                <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {demoPaymentOpen && (
        <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="demo-payment-title">
          <div className="modal" style={{ maxWidth: '440px' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>ShopNest Demo Gateway</p>
                <h2 id="demo-payment-title" style={{ fontSize: '1.15rem', marginTop: '0.25rem' }}>Complete your payment</h2>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setDemoPaymentOpen(false)} aria-label="Close payment dialog"><FiX size={19} /></button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', background: 'var(--primary-light)', color: 'var(--primary-dark)', padding: '0.75rem', borderRadius: 'var(--radius)', fontSize: '0.78rem', marginBottom: '1.25rem' }}>
                <FiShield size={16} /> This is a demo. No real money or payment gateway is used.
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <span style={{ color: 'var(--gray-500)' }}>Amount to pay</span>
                <strong style={{ fontSize: '1.1rem' }}>₹{total.toLocaleString('en-IN')}</strong>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <button className={`btn ${demoMethod === 'card' ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setDemoMethod('card'); setDemoPaymentError(''); }}><FiCreditCard size={16} /> Card</button>
                <button className={`btn ${demoMethod === 'upi' ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setDemoMethod('upi'); setDemoPaymentError(''); }}><FiSmartphone size={16} /> UPI</button>
              </div>
              {demoMethod === 'card' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <input className="form-input" inputMode="numeric" placeholder="Card number" value={demoDetails.cardNumber} onChange={e => setDemoDetails(d => ({ ...d, cardNumber: e.target.value }))} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <input className="form-input" placeholder="MM/YY" value={demoDetails.expiry} onChange={e => setDemoDetails(d => ({ ...d, expiry: e.target.value }))} />
                    <input className="form-input" inputMode="numeric" placeholder="CVV" value={demoDetails.cvv} onChange={e => setDemoDetails(d => ({ ...d, cvv: e.target.value }))} />
                  </div>
                </div>
              ) : (
                <input className="form-input" placeholder="yourname@upi" value={demoDetails.upiId} onChange={e => setDemoDetails(d => ({ ...d, upiId: e.target.value }))} />
              )}
              {demoPaymentError && <p className="form-error" style={{ marginTop: '0.75rem' }}>{demoPaymentError}</p>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginTop: '1.25rem' }}>
                <button className="btn btn-primary btn-full btn-lg" onClick={handleDemoPayment} disabled={loading}>{loading ? <Spinner size="sm" /> : `Pay ₹${total.toLocaleString('en-IN')}`}</button>
                <button className="btn btn-outline btn-full" onClick={simulateDemoFailure} disabled={loading}>Simulate failed payment</button>
              </div>
              <p style={{ textAlign: 'center', color: 'var(--gray-400)', fontSize: '0.72rem', marginTop: '1rem' }}>Test checkout only · No card details are stored</p>
            </div>
          </div>
        </div>
      )}
      <style>{`@media(min-width:900px){.checkout-grid{grid-template-columns:1fr 320px!important;}}`}</style>
    </div>
  );
}
