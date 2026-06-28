import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { PageSpinner } from '../components/RouteGuards';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data.product))
      .catch((err) => setError(err.response?.data?.message || 'Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageSpinner />;

  if (error || !product) {
    return (
      <div className="container center-page" style={{ flexDirection: 'column', gap: 12 }}>
        <p className="error-banner">{error || 'Product not found'}</p>
        <Link to="/" className="btn btn-secondary">
          Back to shop
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
      <button onClick={() => navigate(-1)} className="btn btn-ghost" style={{ marginBottom: 16, paddingLeft: 0 }}>
        ← Back
      </button>

      <div style={styles.layout}>
        <div style={styles.imageWrap}>
          <img src={product.imageUrl} alt={product.name} style={styles.image} />
        </div>

        <div style={styles.info}>
          <span style={styles.category}>{product.category}</span>
          <h1 style={styles.name}>{product.name}</h1>
          <p style={styles.price}>${product.price.toFixed(2)}</p>
          <p style={styles.description}>{product.description}</p>

          <p style={styles.stock}>
            {outOfStock ? (
              <span style={{ color: 'var(--color-danger)', fontWeight: 600 }}>Out of stock</span>
            ) : (
              <span>
                <strong>{product.stock}</strong> in stock
              </span>
            )}
          </p>

          {!outOfStock && (
            <div style={styles.qtyRow}>
              <label htmlFor="qty" style={{ fontWeight: 600, fontSize: 14 }}>
                Quantity
              </label>
              <div style={styles.qtyControl}>
                <button
                  className="btn btn-secondary"
                  style={styles.qtyBtn}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span style={styles.qtyValue}>{quantity}</span>
                <button
                  className="btn btn-secondary"
                  style={styles.qtyBtn}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ marginTop: 12, width: '100%', padding: '14px 20px' }}
            onClick={handleAdd}
            disabled={outOfStock}
          >
            {outOfStock ? 'Out of stock' : added ? 'Added ✓' : 'Add to cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 48,
  },
  imageWrap: {
    aspectRatio: '1 / 1',
    background: '#f1ede3',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    border: '1px solid var(--color-border)',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  info: {
    display: 'flex',
    flexDirection: 'column',
  },
  category: {
    fontSize: 12,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--color-accent)',
    marginBottom: 8,
  },
  name: {
    fontSize: 32,
    marginBottom: 12,
  },
  price: {
    fontFamily: 'var(--font-display)',
    fontSize: 26,
    fontWeight: 600,
    marginBottom: 16,
  },
  description: {
    color: 'var(--color-ink-soft)',
    lineHeight: 1.7,
    marginBottom: 16,
  },
  stock: {
    marginBottom: 16,
    fontSize: 14,
    color: 'var(--color-ink-soft)',
  },
  qtyRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    marginBottom: 8,
  },
  qtyControl: {
    display: 'flex',
    alignItems: 'center',
    gap: 0,
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
  },
  qtyBtn: {
    border: 'none',
    borderRadius: 0,
    padding: '8px 14px',
    fontSize: 16,
  },
  qtyValue: {
    minWidth: 36,
    textAlign: 'center',
    fontWeight: 600,
  },
};
