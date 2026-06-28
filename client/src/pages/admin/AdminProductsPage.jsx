import { useEffect, useState, useCallback } from 'react';
import api from '../../api/client';
import { PageSpinner } from '../../components/RouteGuards';
import ProductFormModal from '../../components/ProductFormModal';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/products', { params: { limit: 100 } });
      setProducts(res.data.products);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSaved = () => {
    setModalOpen(false);
    fetchProducts();
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setDeletingId(product._id);
    try {
      await api.delete(`/products/${product._id}`);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete product');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <PageSpinner />;

  return (
    <div>
      <div style={styles.toolbar}>
        <p style={{ color: 'var(--color-ink-soft)', fontSize: 14 }}>{products.length} products</p>
        <button className="btn btn-primary" onClick={openCreate}>
          + Add product
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}></th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Price</th>
              <th style={styles.th}>Stock</th>
              <th style={styles.th}></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} style={styles.tr}>
                <td style={styles.td}>
                  <img src={p.imageUrl} alt={p.name} style={styles.thumb} />
                </td>
                <td style={{ ...styles.td, fontWeight: 600 }}>{p.name}</td>
                <td style={styles.td}>{p.category}</td>
                <td style={styles.td}>${p.price.toFixed(2)}</td>
                <td style={styles.td}>
                  <span style={p.stock === 0 ? { color: 'var(--color-danger)', fontWeight: 600 } : {}}>
                    {p.stock}
                  </span>
                </td>
                <td style={{ ...styles.td, textAlign: 'right' }}>
                  <button className="btn btn-ghost" onClick={() => openEdit(p)}>
                    Edit
                  </button>
                  <button
                    className="btn btn-ghost"
                    style={{ color: 'var(--color-danger)' }}
                    onClick={() => handleDelete(p)}
                    disabled={deletingId === p._id}
                  >
                    {deletingId === p._id ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

const styles = {
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tableWrap: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    fontSize: 12,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: 'var(--color-ink-soft)',
    padding: '12px 16px',
    borderBottom: '1px solid var(--color-border)',
  },
  tr: {
    borderBottom: '1px solid var(--color-border)',
  },
  td: {
    padding: '10px 16px',
    fontSize: 14,
  },
  thumb: {
    width: 40,
    height: 40,
    objectFit: 'cover',
    borderRadius: 6,
    background: '#f1ede3',
    display: 'block',
  },
};
