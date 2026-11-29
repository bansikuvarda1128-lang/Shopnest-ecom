import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiUpload } from 'react-icons/fi';
import { getProducts, deleteProduct, createProduct, updateProduct, getProductById } from '../../services/productService';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { TableRowSkeleton } from '../../components/common/LoadingSkeleton';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports', 'Beauty', 'Toys', 'Automotive'];
const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const PLACEHOLDER = 'https://placehold.co/60x60?text=No+Image';

export function AdminProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    getProducts().then(({ data }) => setProducts(data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProduct(deleteId);
      toast.success('Product deleted');
      setDeleteId(null);
      load();
    } catch {
      toast.error('Failed to delete product');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Products</h1>
        <button className="btn btn-primary" onClick={() => navigate('/admin/products/new')}>
          <FiPlus size={16} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: '380px', marginBottom: '1.25rem' }}>
        <FiSearch size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
        <input
          type="text"
          className="form-input"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ paddingLeft: '2.25rem' }}
        />
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-400)' }}>No products found</td></tr>
            ) : filtered.map(p => (
              <tr key={p._id}>
                <td>
                  <img src={p.images?.[0] || p.imageUrls || PLACEHOLDER} alt={p.name} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: 'var(--radius)' }} onError={e => { e.target.src = PLACEHOLDER; }} />
                </td>
                <td style={{ fontWeight: 600, maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</td>
                <td><span className="badge badge-gray">{p.category}</span></td>
                <td style={{ fontWeight: 700 }}>₹{Number(p.price).toLocaleString('en-IN')}</td>
                <td>
                  <span className={`badge ${p.stock > 10 ? 'badge-success' : p.stock > 0 ? 'badge-warning' : 'badge-danger'}`}>
                    {p.stock}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.375rem' }}>
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={() => navigate(`/admin/products/${p._id}/edit`)} aria-label="Edit" style={{ color: 'var(--primary)' }}>
                      <FiEdit2 size={15} />
                    </button>
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setDeleteId(p._id)} aria-label="Delete" style={{ color: 'var(--danger)' }}>
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Delete Product"
        message="This will permanently delete the product. This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
      />
    </div>
  );
}

export function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const fileRef = useRef();

  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', stock: '' });
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => () => {
    imagePreviews.forEach(src => {
      if (src.startsWith('blob:')) URL.revokeObjectURL(src);
    });
  }, [imagePreviews]);

  useEffect(() => {
    if (isEdit) {
      getProductById(id)
        .then(({ data }) => {
        setImageFiles([]);
        setForm({ name: data.name, description: data.description, price: data.price, category: data.category, stock: data.stock, sizes: data.sizes || [] });
        setImagePreviews(data.images?.length ? data.images : data.imageUrls ? [data.imageUrls] : []);
        })
        .catch(() => toast.error('Failed to load product'))
        .finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0) e.price = 'Valid price is required';
    if (!form.category) e.category = 'Category is required';
    if (form.stock === '' || isNaN(form.stock) || Number(form.stock) < 0) e.stock = 'Valid stock quantity is required';
    if (!isEdit && !imageFiles.length) e.images = 'At least one product photo is required';
    if (form.category === 'Clothing' && !form.sizes?.length) e.sizes = 'Select at least one available size';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (files.length > 8) { toast.error('You can upload up to 8 photos'); e.target.value = ''; return; }
    if (files.some(file => !file.type.startsWith('image/'))) { toast.error('Please select image files only'); e.target.value = ''; return; }
    if (files.some(file => file.size > 5 * 1024 * 1024)) { toast.error('Each image must be under 5MB'); e.target.value = ''; return; }
    setImageFiles(files);
    setImagePreviews(files.map(file => URL.createObjectURL(file)));
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('price', form.price);
      fd.append('category', form.category);
      fd.append('stock', form.stock);
      fd.append('sizes', JSON.stringify(form.category === 'Clothing' ? form.sizes || [] : []));
      imageFiles.forEach(file => fd.append('images', file));

      if (isEdit) {
        await updateProduct(id, fd);
        toast.success('Product updated successfully');
      } else {
        await createProduct(fd);
        toast.success('Product created successfully');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><Spinner size="lg" /></div>;

  return (
    <div className="page-enter" style={{ maxWidth: '720px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/products')}>← Back</button>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
      </div>

      <div className="card" style={{ padding: '1.75rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
          {/* Product photos */}
          <div className="form-group">
            <label className="form-label">Product Photos {!isEdit && <span style={{ color: 'var(--danger)' }}>*</span>}</label>
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                border: `2px dashed ${errors.images ? 'var(--danger)' : 'var(--gray-300)'}`,
                borderRadius: 'var(--radius-lg)', padding: '1.5rem', textAlign: 'center',
                cursor: 'pointer', background: 'var(--gray-50)', transition: 'border-color .2s',
                position: 'relative', minHeight: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '0.5rem',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = errors.images ? 'var(--danger)' : 'var(--gray-300)'}
            >
              {imagePreviews.length ? (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' }}>
                    {imagePreviews.map((src, index) => (
                      <img key={`${src}-${index}`} src={src} alt={`Product photo ${index + 1}`} style={{ width: '88px', height: '88px', objectFit: 'cover', borderRadius: 'var(--radius)' }} />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>Click to replace photos (up to 8)</p>
                </>
              ) : (
                <>
                  <FiUpload size={24} color="var(--gray-400)" />
                  <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Click to upload product photos</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>PNG, JPG, WEBP · up to 8 photos · 5MB each</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImageChange} style={{ display: 'none' }} />
            {errors.images && <span className="form-error">{errors.images}</span>}
          </div>

          {/* Name */}
          <div className="form-group">
            <label className="form-label">Product Name <span style={{ color: 'var(--danger)' }}>*</span></label>
            <input type="text" className={`form-input ${errors.name ? 'error' : ''}`} placeholder="e.g. Wireless Headphones" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description <span style={{ color: 'var(--danger)' }}>*</span></label>
            <textarea className={`form-textarea ${errors.description ? 'error' : ''}`} placeholder="Describe the product..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={4} />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          {/* Category + Price + Stock */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Category <span style={{ color: 'var(--danger)' }}>*</span></label>
              <select className={`form-select ${errors.category ? 'error' : ''}`} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value, sizes: e.target.value === 'Clothing' ? f.sizes || [] : [] }))}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <span className="form-error">{errors.category}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Price (₹) <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input type="number" min="0" step="0.01" className={`form-input ${errors.price ? 'error' : ''}`} placeholder="0.00" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
              {errors.price && <span className="form-error">{errors.price}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Stock <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input type="number" min="0" className={`form-input ${errors.stock ? 'error' : ''}`} placeholder="0" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} />
              {errors.stock && <span className="form-error">{errors.stock}</span>}
            </div>
          </div>

          {form.category === 'Clothing' && (
            <div className="form-group">
              <label className="form-label">Available Sizes <span style={{ color: 'var(--danger)' }}>*</span></label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {CLOTHING_SIZES.map(size => {
                  const selected = form.sizes?.includes(size);
                  return (
                    <label key={size} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', border: `1px solid ${selected ? 'var(--primary)' : 'var(--gray-300)'}`, borderRadius: 'var(--radius)', padding: '0.5rem 0.75rem', cursor: 'pointer', background: 'white' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(selected)}
                        onChange={() => setForm(f => ({ ...f, sizes: selected ? f.sizes.filter(value => value !== size) : [...(f.sizes || []), size] }))}
                      />
                      {size}
                    </label>
                  );
                })}
              </div>
              {errors.sizes && <span className="form-error">{errors.sizes}</span>}
              <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>The product stock quantity is shared across all selected sizes.</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/products')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth: '120px' }}>
              {loading ? <Spinner size="sm" /> : isEdit ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
