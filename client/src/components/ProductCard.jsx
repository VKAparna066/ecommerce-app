import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const outOfStock = product.stock <= 0;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!outOfStock) addItem(product, 1);
  };

  return (
    <Link to={`/products/${product._id}`} style={styles.card} className="product-card">
      <div style={styles.imageWrap}>
        <img src={product.imageUrl} alt={product.name} style={styles.image} loading="lazy" />
        <div style={styles.priceTag}>${product.price.toFixed(2)}</div>
        {outOfStock && <div style={styles.outOfStockOverlay}>Sold out</div>}
      </div>
      <div style={styles.body}>
        <span style={styles.category}>{product.category}</span>
        <h3 style={styles.name}>{product.name}</h3>
        <button
          className="btn btn-secondary"
          style={styles.addBtn}
          onClick={handleAdd}
          disabled={outOfStock}
        >
          {outOfStock ? 'Out of stock' : 'Add to cart'}
        </button>
      </div>
    </Link>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-card)',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
  },
  imageWrap: {
    position: 'relative',
    aspectRatio: '1 / 1',
    background: '#f1ede3',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  priceTag: {
    position: 'absolute',
    top: 12,
    right: 0,
    background: 'var(--color-ink)',
    color: '#fff',
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
    fontSize: 14,
    padding: '6px 12px 6px 14px',
    borderRadius: '100px 0 0 100px',
  },
  outOfStockOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(251, 249, 244, 0.78)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: 'var(--color-ink-soft)',
  },
  body: {
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    flex: 1,
  },
  category: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--color-accent)',
  },
  name: {
    fontSize: 17,
    lineHeight: 1.3,
    marginBottom: 8,
  },
  addBtn: {
    marginTop: 'auto',
    fontSize: 13,
    padding: '9px 14px',
  },
};
