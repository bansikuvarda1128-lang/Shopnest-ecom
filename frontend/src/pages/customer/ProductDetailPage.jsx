import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiHeart, FiArrowLeft, FiMinus, FiPlus, FiShare2, FiCheck } from 'react-icons/fi';
import { getProductById, getProducts } from '../../services/productService';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import StarRating from '../../components/common/StarRating';
import ProductCard from '../../components/common/ProductCard';
import { DetailSkeleton } from '../../components/common/LoadingSkeleton';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

const PLACEHOLDER = 'https://placehold.co/600x500?text=No+Image';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  useEffect(() => {
    setLoading(true);
    setQty(1);
    setAddedToCart(false);
    setSelectedSize('');
    setSelectedImage('');
    Promise.all([getProductById(id), getProducts()])
      .then(([{ data: prod }, { data: all }]) => {
        setProduct(prod);
        setSelectedImage(prod.images?.[0] || prod.imageUrls || '');
        setRelated(all.filter(p => p._id !== id && p.category === prod.category).slice(0, 4));
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!product || product.stock < 1) return;
    if (product.sizes?.length && !selectedSize) {
      toast.error('Please select a size');
      return;
    }
    addToCart(product, qty, selectedSize);
    setAddedToCart(true);
    toast.success(`${product.name} added to cart!`);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  const handleBuyNow = () => {
    if (!product || product.stock < 1) return;
    if (product.sizes?.length && !selectedSize) {
      toast.error('Please select a size');
      return;
    }
    addToCart(product, qty, selectedSize);
    navigate('/cart');
  };

  if (loading) return <div className="container"><DetailSkeleton /></div>;

  if (!product) {
    return (
      <div className="empty-state" style={{ minHeight: '60vh' }}>
        <span style={{ fontSize: '3rem' }}>😕</span>
        <h3>Product not found</h3>
        <Link to="/products" className="btn btn-primary">Back to Products</Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product._id);
  const inStock = product.stock > 0;
  const productImages = product.images?.length ? product.images : product.imageUrls ? [product.imageUrls] : [];
  const activeImage = productImages.includes(selectedImage) ? selectedImage : productImages[0];
  const availableSizes = Array.isArray(product.sizes) ? product.sizes : [];

  return (
    <div className="page-enter">
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        {/* Breadcrumb */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--gray-400)', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <Link to="/" style={{ color: 'var(--primary)' }}>Home</Link>
          <span>/</span>
          <Link to="/products" style={{ color: 'var(--primary)' }}>Products</Link>
          <span>/</span>
          <Link to={`/products?category=${encodeURIComponent(product.category)}`} style={{ color: 'var(--primary)' }}>{product.category}</Link>
          <span>/</span>
          <span style={{ color: 'var(--gray-600)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</span>
        </nav>

        {/* Main grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="product-detail-grid">
          {/* Product gallery */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="card" style={{ overflow: 'hidden', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '350px', background: 'white' }}>
              <img
                src={activeImage || PLACEHOLDER}
                alt={product.name}
                style={{ maxHeight: '420px', maxWidth: '100%', objectFit: 'contain', borderRadius: 'var(--radius)' }}
                onError={e => { e.target.src = PLACEHOLDER; }}
              />
            </div>
            {productImages.length > 1 && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {productImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`View product photo ${index + 1}`}
                    style={{ border: `2px solid ${activeImage === image ? 'var(--primary)' : 'var(--gray-200)'}`, borderRadius: 'var(--radius)', padding: '0.2rem', background: 'white', cursor: 'pointer' }}
                  >
                    <img src={image} alt="" style={{ width: '64px', height: '64px', objectFit: 'cover', display: 'block', borderRadius: 'var(--radius)' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <Link to={`/products?category=${encodeURIComponent(product.category)}`}
                className="badge badge-primary"
                style={{ marginBottom: '0.625rem', display: 'inline-flex', textDecoration: 'none' }}>
                {product.category}
              </Link>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--gray-900)', lineHeight: 1.3 }}>{product.name}</h1>
            </div>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <StarRating rating={product.ratings} size={16} />
              <span style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                {product.ratings > 0 ? `${product.ratings}/5` : 'No ratings yet'}
                {product.numOfReviews > 0 && ` (${product.numOfReviews} reviews)`}
              </span>
            </div>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>
                ₹{Number(product.price).toLocaleString('en-IN')}
              </span>
            </div>

            {/* Stock status */}
            <div>
              {inStock ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--success)', fontWeight: 600, fontSize: '0.875rem' }}>
                  <FiCheck size={15} /> In Stock
                  {product.stock <= 10 && <span style={{ color: 'var(--warning)', marginLeft: '0.5rem' }}>— Only {product.stock} left!</span>}
                </span>
              ) : (
                <span style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.875rem' }}>Out of Stock</span>
              )}
            </div>

            {availableSizes.length > 0 && (
              <div>
                <h3 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--gray-700)' }}>Select Size</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {availableSizes.map(size => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                      className="btn btn-sm"
                      style={{ minWidth: '48px', border: `1.5px solid ${selectedSize === size ? 'var(--primary)' : 'var(--gray-300)'}`, background: selectedSize === size ? 'var(--primary)' : 'white', color: selectedSize === size ? 'white' : 'var(--gray-700)' }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <h3 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--gray-700)' }}>Description</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--gray-500)', lineHeight: 1.7 }}>{product.description}</p>
            </div>

            <div className="divider" />

            {/* Qty + actions */}
            {inStock && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--gray-200)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    className="btn btn-ghost btn-icon"
                    style={{ borderRadius: 0, width: '36px', height: '36px' }}
                  >
                    <FiMinus size={14} />
                  </button>
                  <span style={{ width: '40px', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>{qty}</span>
                  <button
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    className="btn btn-ghost btn-icon"
                    style={{ borderRadius: 0, width: '36px', height: '36px' }}
                  >
                    <FiPlus size={14} />
                  </button>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                className={`btn ${addedToCart ? 'btn-success' : 'btn-primary'} btn-lg`}
                onClick={handleAddToCart}
                disabled={!inStock}
                style={{ flex: 1, minWidth: '160px', background: addedToCart ? 'var(--success)' : undefined }}
              >
                {addedToCart ? <><FiCheck size={18} /> Added!</> : <><FiShoppingCart size={18} /> Add to Cart</>}
              </button>
              <button
                className="btn btn-accent btn-lg"
                onClick={handleBuyNow}
                disabled={!inStock}
                style={{ flex: 1, minWidth: '140px' }}
              >
                Buy Now
              </button>
              <button
                className="btn btn-ghost btn-icon"
                style={{ border: '1.5px solid var(--gray-200)', color: wishlisted ? '#ef4444' : 'var(--gray-400)' }}
                onClick={() => { toggleWishlist(product); toast.success(wishlisted ? 'Removed from wishlist' : 'Added to wishlist'); }}
                aria-label="Add to wishlist"
              >
                <FiHeart size={20} fill={wishlisted ? '#ef4444' : 'none'} />
              </button>
            </div>

            {/* Product meta */}
            <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[['Category', product.category], ['SKU', product._id?.slice(-8).toUpperCase()], ['Stock', `${product.stock} units`]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--gray-400)', fontWeight: 500 }}>{k}</span>
                  <span style={{ color: 'var(--gray-700)', fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div style={{ marginTop: '3rem' }}>
            <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>Related Products</h2>
            <div className="products-grid">
              {related.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media(min-width:768px){
          .product-detail-grid{grid-template-columns:1fr 1fr!important;}
        }
      `}</style>
    </div>
  );
}
