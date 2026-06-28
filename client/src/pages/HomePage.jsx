import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import { PageSpinner } from '../components/RouteGuards';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async (searchTerm, categoryFilter) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (categoryFilter && categoryFilter !== 'all') params.category = categoryFilter;
      const res = await api.get('/products', { params });
      setProducts(res.data.products);
      setCategories(res.data.categories);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts('', 'all');
  }, [fetchProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts(search, category);
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    fetchProducts(search, cat);
  };

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Goods worth keeping.</h1>
        <p style={styles.heroSubtitle}>
          Electronics, home essentials, and gear — chosen for everyday use.
        </p>
      </div>

      <form onSubmit={handleSearchSubmit} style={styles.searchRow}>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      <div style={styles.filterRow}>
        <FilterChip label="All" active={category === 'all'} onClick={() => handleCategoryChange('all')} />
        {categories.map((cat) => (
          <FilterChip key={cat} label={cat} active={category === cat} onClick={() => handleCategoryChange(cat)} />
        ))}
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <PageSpinner />
      ) : products.length === 0 ? (
        <p style={{ color: 'var(--color-ink-soft)', marginTop: 40 }}>
          No products found. Try a different search or category.
        </p>
      ) : (
        <div style={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        ...styles.chip,
        ...(active ? styles.chipActive : {}),
      }}
    >
      {label}
    </button>
  );
}

const styles = {
  hero: {
    marginBottom: 32,
    maxWidth: 560,
  },
  heroTitle: {
    fontSize: 'clamp(32px, 5vw, 48px)',
    marginBottom: 12,
  },
  heroSubtitle: {
    color: 'var(--color-ink-soft)',
    fontSize: 16,
  },
  searchRow: {
    display: 'flex',
    gap: 10,
    marginBottom: 20,
    maxWidth: 480,
  },
  searchInput: {
    flex: 1,
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: '11px 14px',
    background: 'var(--color-surface)',
    fontSize: 14,
  },
  filterRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 32,
  },
  chip: {
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface)',
    borderRadius: 100,
    padding: '7px 16px',
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--color-ink-soft)',
  },
  chipActive: {
    background: 'var(--color-ink)',
    color: '#fff',
    borderColor: 'var(--color-ink)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
    gap: 20,
  },
};
