import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiX, FiSearch, FiSliders } from 'react-icons/fi';
import { getProducts } from '../../services/productService';
import ProductCard from '../../components/common/ProductCard';
import { ProductsGridSkeleton } from '../../components/common/LoadingSkeleton';
import Pagination from '../../components/common/Pagination';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports', 'Beauty', 'Toys', 'Automotive'];
const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest First' },
];
const PER_PAGE = 12;

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  const searchQ = searchParams.get('search') || '';
  const categoryQ = searchParams.get('category') || 'All';
  const sortQ = searchParams.get('sort') || 'default';
  const pageQ = parseInt(searchParams.get('page') || '1', 10);

  useEffect(() => {
    setLoading(true);
    getProducts()
      .then(({ data }) => setProducts(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value === '' || value === 'All' || value === 'default') {
      p.delete(key);
    } else {
      p.set(key, value);
    }
    p.delete('page');
    setSearchParams(p);
  };

  const filtered = useMemo(() => {
    let list = [...products];
    if (searchQ) list = list.filter(p => p.name.toLowerCase().includes(searchQ.toLowerCase()) || p.description?.toLowerCase().includes(searchQ.toLowerCase()) || p.category?.toLowerCase().includes(searchQ.toLowerCase()));
    if (categoryQ && categoryQ !== 'All') list = list.filter(p => p.category === categoryQ);
    switch (sortQ) {
      case 'price_asc': list.sort((a, b) => a.price - b.price); break;
      case 'price_desc': list.sort((a, b) => b.price - a.price); break;
      case 'rating': list.sort((a, b) => b.ratings - a.ratings); break;
      case 'newest': list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
    }
    return list;
  }, [products, searchQ, categoryQ, sortQ]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((pageQ - 1) * PER_PAGE, pageQ * PER_PAGE);

  const clearFilters = () => setSearchParams({});

  return (
    <div className="page-enter" style={{ minHeight: '80vh' }}>
      {/* Page header */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--gray-200)', padding: '1.25rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--gray-900)' }}>
                {categoryQ && categoryQ !== 'All' ? categoryQ : searchQ ? `Results for "${searchQ}"` : 'All Products'}
              </h1>
              <p style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: '0.125rem' }}>
                {loading ? '...' : `${filtered.length} products found`}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                value={sortQ || 'default'}
                onChange={e => updateParam('sort', e.target.value)}
                className="form-select"
                style={{ height: '38px', fontSize: '0.8rem' }}
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <button className="btn btn-outline btn-sm" onClick={() => setFilterOpen(v => !v)}>
                <FiSliders size={14} /> Filters
              </button>
              {(searchQ || (categoryQ && categoryQ !== 'All') || (sortQ && sortQ !== 'default')) && (
                <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ color: 'var(--danger)' }}>
                  <FiX size={14} /> Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: filterOpen ? '220px 1fr' : '1fr', gap: '1.5rem', transition: 'all .3s' }}>

          {/* Sidebar filters */}
          {filterOpen && (
            <aside>
              <div className="card" style={{ padding: '1.25rem', position: 'sticky', top: '80px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontWeight: 700, fontSize: '0.9rem' }}>Filters</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => setFilterOpen(false)}><FiX size={15} /></button>
                </div>

                <div className="form-group">
                  <label className="form-label">Search</label>
                  <div style={{ position: 'relative' }}>
                    <FiSearch size={14} style={{ position: 'absolute', left: '0.625rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Search..."
                      defaultValue={searchQ}
                      style={{ paddingLeft: '2rem' }}
                      onKeyDown={e => { if (e.key === 'Enter') updateParam('search', e.target.value); }}
                    />
                  </div>
                </div>

                <div className="divider" />

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    {CATEGORIES.map(cat => (
                      <label key={cat} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.25rem 0', fontSize: '0.875rem' }}>
                        <input
                          type="radio"
                          name="category"
                          checked={(categoryQ || 'All') === cat}
                          onChange={() => updateParam('category', cat)}
                          style={{ accentColor: 'var(--primary)' }}
                        />
                        {cat}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* Products */}
          <div>
            {/* Active filters chips */}
            {(searchQ || (categoryQ && categoryQ !== 'All')) && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {searchQ && (
                  <span className="badge badge-primary" style={{ gap: '0.25rem', padding: '0.25rem 0.625rem', cursor: 'pointer' }} onClick={() => updateParam('search', '')}>
                    Search: {searchQ} <FiX size={11} />
                  </span>
                )}
                {categoryQ && categoryQ !== 'All' && (
                  <span className="badge badge-primary" style={{ gap: '0.25rem', padding: '0.25rem 0.625rem', cursor: 'pointer' }} onClick={() => updateParam('category', 'All')}>
                    {categoryQ} <FiX size={11} />
                  </span>
                )}
              </div>
            )}

            {loading ? (
              <ProductsGridSkeleton count={12} />
            ) : paginated.length === 0 ? (
              <div className="empty-state">
                <span style={{ fontSize: '3.5rem' }}>🔍</span>
                <h3>No products found</h3>
                <p>Try adjusting your filters or search terms</p>
                <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
              </div>
            ) : (
              <>
                <div className="products-grid">
                  {paginated.map(p => <ProductCard key={p._id} product={p} />)}
                </div>
                <Pagination currentPage={pageQ} totalPages={totalPages} onPageChange={p => { const params = new URLSearchParams(searchParams); params.set('page', p); setSearchParams(params); }} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
