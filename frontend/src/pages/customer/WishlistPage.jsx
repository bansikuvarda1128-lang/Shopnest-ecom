import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2, FiShoppingCart, FiHeart } from 'react-icons/fi';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const PLACEHOLDER = 'https://placehold.co/80x80?text=No+Image';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (product) => {
    if (product.stock < 1) { toast.error('Product is out of stock'); return; }
    if (product.sizes?.length) {
      navigate(`/products/${product._id}`);
      toast('Select a size to add this product to your cart');
      return;
    }
    addToCart(product, 1);
    removeFromWishlist(product._id);
    toast.success('Moved to cart!');
  };

  if (wishlist.length === 0) {
    return (
      <div className="empty-state page-enter" style={{ minHeight: '70vh' }}>
        <div style={{ fontSize: '4rem', opacity: 0.3 }}>💝</div>
        <h3>Your wishlist is empty</h3>
        <p>Save items you love and come back to them later.</p>
        <Link to="/products" className="btn btn-primary">Explore Products</Link>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <FiHeart size={22} color="var(--danger)" />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>My Wishlist</h1>
          <span style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>({wishlist.length} items)</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
          {wishlist.map(product => (
            <div key={product._id} className="card" style={{ padding: '1rem', display: 'flex', gap: '0.875rem', alignItems: 'center' }}>
              <Link to={`/products/${product._id}`} style={{ flexShrink: 0 }}>
                <img
                  src={product.images?.[0] || product.imageUrls || PLACEHOLDER}
                  alt={product.name}
                  style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: 'var(--radius)' }}
                  onError={e => { e.target.src = PLACEHOLDER; }}
                />
              </Link>
              <div style={{ flex: 1, minWidth: 0 }}>
                <Link to={`/products/${product._id}`} style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textDecoration: 'none' }}>
                  {product.name}
                </Link>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.125rem' }}>{product.category}</p>
                <p style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.25rem' }}>
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </p>
                {product.stock < 1 && <span className="badge badge-danger" style={{ marginTop: '0.25rem' }}>Out of Stock</span>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', flexShrink: 0 }}>
                <button
                  className="btn btn-primary btn-sm btn-icon"
                  onClick={() => handleMoveToCart(product)}
                  disabled={product.stock < 1}
                  aria-label={product.sizes?.length ? 'Select size' : 'Move to cart'}
                  data-tooltip={product.sizes?.length ? 'Select size' : 'Add to Cart'}
                >
                  {product.sizes?.length ? 'Size' : <FiShoppingCart size={15} />}
                </button>
                <button
                  className="btn btn-ghost btn-sm btn-icon"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => { removeFromWishlist(product._id); toast.success('Removed from wishlist'); }}
                  aria-label="Remove from wishlist"
                  data-tooltip="Remove"
                >
                  <FiTrash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
