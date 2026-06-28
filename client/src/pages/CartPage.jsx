import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const SHIPPING_FEE = 5;

export default function CartPage() {
  const { items, updateQuantity, removeItem, itemsTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="container center-page" style={{ flexDirection: 'column', gap: 16 }}>
        <h2>Your cart is empty</h2>
        <p style={{ color: 'var(--color-ink-soft)' }}>Find something you like and add it to your cart.</p>
        <Link to="/" className="btn btn-primary">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
      <h1 style={{ fontSize: 28, marginBottom: 24 }}>Your cart</h1>

      <div style={styles.layout}>
        <div style={styles.itemsCol}>
          {items.map((item) => (
            <div key={item.productId} style={styles.row}>
              <img src={item.imageUrl} alt={item.name} style={styles.thumb} />
              <div style={styles.rowInfo}>
                <Link to={`/products/${item.productId}`} style={styles.itemName}>
                  {item.name}
                </Link>
                <p style={styles.itemPrice}>${item.price.toFixed(2)}</p>
              </div>

              <div style={styles.qtyControl}>
                <button
                  className="btn btn-secondary"
                  style={styles.qtyBtn}
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                >
                  −
                </button>
                <span style={styles.qtyValue}>{item.quantity}</span>
                <button
                  className="btn btn-secondary"
                  style={styles.qtyBtn}
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  disabled={item.quantity >= item.stock}
                >
                  +
                </button>
              </div>

              <p style={styles.lineTotal}>${(item.price * item.quantity).toFixed(2)}</p>

              <button
                onClick={() => removeItem(item.productId)}
                className="btn btn-ghost"
                aria-label={`Remove ${item.name}`}
                style={styles.removeBtn}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div style={styles.summary}>
          <h3 style={{ marginBottom: 16 }}>Order summary</h3>
          <div style={styles.summaryRow}>
            <span>Subtotal</span>
            <span>${itemsTotal.toFixed(2)}</span>
          </div>
          <div style={styles.summaryRow}>
            <span>Shipping</span>
            <span>${SHIPPING_FEE.toFixed(2)}</span>
          </div>
          <div style={{ ...styles.summaryRow, ...styles.summaryTotalRow }}>
            <span>Total</span>
            <span>${(itemsTotal + SHIPPING_FEE).toFixed(2)}</span>
          </div>
          <button className="btn btn-primary btn-block" style={{ marginTop: 8 }} onClick={handleCheckout}>
            Proceed to checkout
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 320px',
    gap: 32,
    alignItems: 'start',
  },
  itemsCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: 14,
  },
  thumb: {
    width: 64,
    height: 64,
    objectFit: 'cover',
    borderRadius: 'var(--radius-sm)',
    background: '#f1ede3',
    flexShrink: 0,
  },
  rowInfo: {
    flex: 1,
    minWidth: 0,
  },
  itemName: {
    fontWeight: 600,
    fontSize: 15,
  },
  itemPrice: {
    color: 'var(--color-ink-soft)',
    fontSize: 13,
    marginTop: 2,
  },
  qtyControl: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    flexShrink: 0,
  },
  qtyBtn: {
    border: 'none',
    borderRadius: 0,
    padding: '6px 12px',
  },
  qtyValue: {
    minWidth: 28,
    textAlign: 'center',
    fontWeight: 600,
    fontSize: 14,
  },
  lineTotal: {
    fontWeight: 600,
    minWidth: 64,
    textAlign: 'right',
  },
  removeBtn: {
    fontSize: 14,
    color: 'var(--color-ink-soft)',
  },
  summary: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 24,
    position: 'sticky',
    top: 90,
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 14,
    color: 'var(--color-ink-soft)',
    padding: '8px 0',
  },
  summaryTotalRow: {
    borderTop: '1px solid var(--color-border)',
    marginTop: 8,
    paddingTop: 14,
    color: 'var(--color-ink)',
    fontWeight: 700,
    fontSize: 16,
  },
};
