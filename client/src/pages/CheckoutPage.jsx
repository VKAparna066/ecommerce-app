import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const SHIPPING_FEE = 5;

export default function CheckoutPage() {
  const { items, itemsTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    addressLine: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: form,
        paymentMethod,
      };
      const res = await api.post('/orders', payload);
      clearCart();
      navigate(`/orders/${res.data.order._id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container center-page" style={{ flexDirection: 'column', gap: 12 }}>
        <h2>Nothing to check out</h2>
        <p style={{ color: 'var(--color-ink-soft)' }}>Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
      <h1 style={{ fontSize: 28, marginBottom: 24 }}>Checkout</h1>

      <div style={styles.layout}>
        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div className="error-banner">{error}</div>}

          <h3 style={styles.sectionTitle}>Shipping address</h3>
          <div className="input-group">
            <label htmlFor="fullName">Full name</label>
            <input id="fullName" value={form.fullName} onChange={handleChange('fullName')} required />
          </div>
          <div className="input-group">
            <label htmlFor="addressLine">Address</label>
            <input id="addressLine" value={form.addressLine} onChange={handleChange('addressLine')} required />
          </div>
          <div style={styles.twoCol}>
            <div className="input-group">
              <label htmlFor="city">City</label>
              <input id="city" value={form.city} onChange={handleChange('city')} required />
            </div>
            <div className="input-group">
              <label htmlFor="postalCode">Postal code</label>
              <input id="postalCode" value={form.postalCode} onChange={handleChange('postalCode')} required />
            </div>
          </div>
          <div className="input-group">
            <label htmlFor="country">Country</label>
            <input id="country" value={form.country} onChange={handleChange('country')} required />
          </div>

          <h3 style={styles.sectionTitle}>Payment method</h3>
          <div style={styles.paymentOptions}>
            <PaymentOption
              label="Cash on delivery"
              value="cod"
              selected={paymentMethod === 'cod'}
              onSelect={setPaymentMethod}
            />
            <PaymentOption
              label="Card (demo only)"
              value="card"
              selected={paymentMethod === 'card'}
              onSelect={setPaymentMethod}
            />
          </div>
          {paymentMethod === 'card' && (
            <p style={styles.demoNote}>
              This is a demo store — no real payment is processed regardless of method chosen.
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 8 }} disabled={submitting}>
            {submitting ? 'Placing order...' : `Place order — $${(itemsTotal + SHIPPING_FEE).toFixed(2)}`}
          </button>
        </form>

        <div style={styles.summary}>
          <h3 style={{ marginBottom: 16 }}>Order summary</h3>
          {items.map((item) => (
            <div key={item.productId} style={styles.summaryItem}>
              <span style={styles.summaryItemName}>
                {item.name} <span style={{ color: 'var(--color-ink-soft)' }}>× {item.quantity}</span>
              </span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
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
        </div>
      </div>
    </div>
  );
}

function PaymentOption({ label, value, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      style={{
        ...styles.paymentOption,
        ...(selected ? styles.paymentOptionSelected : {}),
      }}
    >
      <span style={styles.radioDot(selected)} />
      {label}
    </button>
  );
}

const styles = {
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 320px',
    gap: 32,
    alignItems: 'start',
  },
  form: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 28,
  },
  sectionTitle: {
    fontSize: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 16,
  },
  paymentOptions: {
    display: 'flex',
    gap: 12,
    marginBottom: 8,
  },
  paymentOption: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: '12px 16px',
    background: 'var(--color-surface)',
    fontSize: 14,
    fontWeight: 600,
  },
  paymentOptionSelected: {
    borderColor: 'var(--color-accent)',
    background: '#fdf1ec',
  },
  radioDot: (selected) => ({
    width: 14,
    height: 14,
    borderRadius: '50%',
    border: `2px solid ${selected ? 'var(--color-accent)' : 'var(--color-border)'}`,
    background: selected ? 'var(--color-accent)' : 'transparent',
    boxShadow: selected ? 'inset 0 0 0 2.5px white' : 'none',
    flexShrink: 0,
    display: 'inline-block',
  }),
  demoNote: {
    fontSize: 13,
    color: 'var(--color-ink-soft)',
    marginBottom: 8,
  },
  summary: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 24,
    position: 'sticky',
    top: 90,
  },
  summaryItem: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 12,
    fontSize: 13.5,
    padding: '6px 0',
  },
  summaryItemName: {
    flex: 1,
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
