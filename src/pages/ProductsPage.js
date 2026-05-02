import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/api';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { toast } from 'react-toastify';

const CATEGORIES = ['Electronics','Clothing','Books','Home & Kitchen','Sports','Beauty','Toys','Automotive','Other'];
const SORT_OPTIONS = [
  { label: 'Newest First',    value: '-createdAt' },
  { label: 'Price: Low-High', value: 'price' },
  { label: 'Price: High-Low', value: '-price' },
  { label: 'Top Rated',       value: '-ratings.average' },
];

/**
 * ProductsPage — full product listing with search, filters, sort, pagination
 */
const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [total, setTotal]       = useState(0);
  const [pages, setPages]       = useState(1);
  const [loading, setLoading]   = useState(true);

  // Filter state (synced with URL params)
  const [keyword,  setKeyword]  = useState(searchParams.get('keyword')  || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort,     setSort]     = useState(searchParams.get('sort')     || '-createdAt');
  const [page,     setPage]     = useState(parseInt(searchParams.get('page') || '1'));

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort, page, limit: 12 };
      if (keyword)  params.keyword  = keyword;
      if (category) params.category = category;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;

      const { data } = await productService.getAll(params);
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [keyword, category, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    fetchProducts();
    // Sync to URL
    const params = { sort, page };
    if (keyword)  params.keyword  = keyword;
    if (category) params.category = category;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    setSearchParams(params);
  }, [fetchProducts]); // eslint-disable-line

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const handleReset = () => {
    setKeyword(''); setCategory(''); setMinPrice(''); setMaxPrice('');
    setSort('-createdAt'); setPage(1);
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success(`${product.name} added to cart!`, { autoClose: 1500 });
  };

  return (
    <div className="container py-4">
      <h1 className="fw-bold mb-4">
        <i className="bi bi-grid me-2 text-warning"></i>All Products
        {total > 0 && <small className="text-muted fs-6 ms-2">({total} items)</small>}
      </h1>

      <div className="row g-4">
        {/* ── Sidebar Filters ─────────────────── */}
        <div className="col-lg-3">
          <div className="card border-0 shadow-sm sticky-top" style={{ top: '80px' }}>
            <div className="card-header bg-dark text-white fw-semibold">
              <i className="bi bi-funnel me-2"></i>Filters
            </div>
            <div className="card-body">
              {/* Search */}
              <form onSubmit={handleSearch} className="mb-3">
                <label className="form-label small fw-semibold">Search</label>
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search products..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    id="filter-keyword"
                  />
                  <button type="submit" className="btn btn-warning">
                    <i className="bi bi-search"></i>
                  </button>
                </div>
              </form>

              {/* Category */}
              <div className="mb-3">
                <label className="form-label small fw-semibold">Category</label>
                <select
                  className="form-select form-select-sm"
                  value={category}
                  onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                  id="filter-category"
                >
                  <option value="">All Categories</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Price Range */}
              <div className="mb-3">
                <label className="form-label small fw-semibold">Price Range (₹)</label>
                <div className="row g-2">
                  <div className="col">
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      id="filter-min-price"
                    />
                  </div>
                  <div className="col">
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      id="filter-max-price"
                    />
                  </div>
                </div>
              </div>

              {/* Sort */}
              <div className="mb-3">
                <label className="form-label small fw-semibold">Sort By</label>
                <select
                  className="form-select form-select-sm"
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1); }}
                  id="filter-sort"
                >
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              <button className="btn btn-outline-secondary btn-sm w-100" onClick={handleReset}>
                <i className="bi bi-x-circle me-1"></i>Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* ── Product Grid ────────────────────── */}
        <div className="col-lg-9">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-search fs-1 d-block mb-3"></i>
              <h5>No products found</h5>
              <p>Try adjusting your filters or search term.</p>
              <button className="btn btn-warning" onClick={handleReset}>Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="row g-3">
                {products.map((product) => (
                  <div key={product._id} className="col-6 col-md-4">
                    <ProductCard product={product} onAddToCart={handleAddToCart} />
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <nav className="mt-4">
                  <ul className="pagination justify-content-center">
                    <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(page - 1)}>
                        <i className="bi bi-chevron-left"></i>
                      </button>
                    </li>
                    {[...Array(pages)].map((_, i) => (
                      <li key={i} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => setPage(i + 1)}
                          style={page === i + 1 ? { backgroundColor: '#f5a623', borderColor: '#f5a623' } : {}}
                        >
                          {i + 1}
                        </button>
                      </li>
                    ))}
                    <li className={`page-item ${page >= pages ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(page + 1)}>
                        <i className="bi bi-chevron-right"></i>
                      </button>
                    </li>
                  </ul>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
