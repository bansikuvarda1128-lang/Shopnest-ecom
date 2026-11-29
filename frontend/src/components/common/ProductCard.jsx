import { Link, useNavigate } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiEye } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import StarRating from './StarRating';
import toast from 'react-hot-toast';

const PLACEHOLDER = 'https://placehold.co/400x300?text=No+Image';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const wishlisted = isWishlisted(product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (product.stock < 1) return;
    if (product.sizes?.length) {
      navigate(`/products/${product._id}`);
      return;
    }
    addToCart(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    toggleWishlist(product);
    toast.success(wishlisted ? 'Removed from wishlist' : 'Added to wishlist');
  };

  return (
    <Link to={`/products/${product._id}`} className="product-card-link" style={{ display: 'block' }}>
      <div className="card product-card" style={{ transition: 'transform .2s, box-shadow .2s', position: 'relative' }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}>

        {/* Out of stock badge */}
        {product.stock < 1 && (
          <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', zIndex: 2 }}>
            <span className="badge badge-danger">Out of Stock</span>
          </div>
        )}

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          className="btn-icon"
          style={{
            position: 'absolute', top: '0.75rem', right: '0.75rem', zIndex: 2,
            background: 'white', borderRadius: '50%', padding: '0.4rem',
            boxShadow: 'var(--shadow)', border: 'none',
            color: wishlisted ? '#ef4444' : 'var(--gray-400)',
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <FiHeart size={16} fill={wishlisted ? '#ef4444' : 'none'} />
        </button>

        {/* Image */}
        <div style={{ height: '200px', overflow: 'hidden', background: 'var(--gray-100)' }}>
          <img
            src={product.images?.[0] || product.imageUrls || PLACEHOLDER}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .3s' }}
            onError={e => { e.target.src = PLACEHOLDER; }}
            onMouseEnter={e => { e.target.style.transform = 'scale(1.05)'; }}
            onMouseLeave={e => { e.target.style.transform = 'scale(1)'; }}
          />
        </div>

        {/* Info */}
        <div style={{ padding: '0.875rem' }}>
          <p style={{ fontSize: '0.7rem', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '0.25rem' }}>
            {product.category}
          </p>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--gray-800)', marginBottom: '0.375rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {product.name}
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
            <StarRating rating={product.ratings} size={12} />
            {product.numOfReviews > 0 && (
              <span style={{ fontSize: '0.7rem', color: 'var(--gray-400)' }}>({product.numOfReviews})</span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }}>
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
            <button
              onClick={handleAddToCart}
              disabled={product.stock < 1}
              className="btn btn-primary btn-sm"
              style={{ gap: '0.25rem', padding: '0.35rem 0.7rem' }}
              aria-label="Add to cart"
            >
              <FiShoppingCart size={13} />
              {product.sizes?.length ? 'Select size' : 'Add'}
            </button>
          </div>

          {product.stock > 0 && product.stock <= 5 && (
            <p style={{ fontSize: '0.7rem', color: 'var(--warning)', marginTop: '0.375rem', fontWeight: 500 }}>
              Only {product.stock} left!
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
