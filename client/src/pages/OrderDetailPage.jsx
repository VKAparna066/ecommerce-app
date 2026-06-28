import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import api from '../api/client';
import { PageSpinner } from '../components/RouteGuards';
import StatusBadge from '../components/StatusBadge';

export default function OrderDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch((err) => setError(err.response?.data?.message || 'Could not load order'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageSpinner />;

  if (error || !order) {
    return (
      <div className="container center-page" style={{ flexDirection: 'column', gap: 12 }}>
        <p className="error-banner">{error || 'Order not found'}</p>
        <Link to="/orders" className="btn btn-secondary">
          Back to orders
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 60, maxWidth: 760 }}>
      {location.state?.justPlaced && (
        <div className="success-banner">Your order was placed successfully!</div>
      )}

      <div style={styles.header}>
        <div>
          <h1 style={{ fontSize: 24 }}>Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p style={styles.date}>
            Placed{' '}
            {new Date(order.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Items</h3>
        {order.items.map((item) => (
          <div key={item.product} style={styles.itemRow}>
            <img src={item.imageUrl} alt={item.name} style={styles.thumb} />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600 }}>{item.name}</p>
              <p style={styles.itemMeta}>
                Qty {item.quantity} × ${item.price.toFixed(2)}
              </p>
            </div>
            <p style={{ fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</p>
          </div>
        ))}

        <div style={styles.totalsBlock}>
          <div style={styles.totalsRow}>
            <span>Subtotal</span>
            <span>${order.itemsTotal.toFixed(2)}</span>
          </div>
          <div style={styles.totalsRow}>
            <span>Shipping</span>
            <span>${order.shippingFee.toFixed(2)}</span>
          </div>
          <div style={{ ...styles.totalsRow, ...styles.grandTotal }}>
            <span>Total</span>
            <span>${order.totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Shipping address</h3>
        <p style={styles.address}>
          {order.shippingAddress.fullName}
          <br />
          {order.shippingAddress.addressLine}
          <br />
          {order.shippingAddress.city}, {order.shippingAddress.postalCode}
          <br />
          {order.shippingAddress.country}
        </p>
        <p style={styles.itemMeta}>
          Payment method: {order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Card'}
        </p>
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  date: {
    color: 'var(--color-ink-soft)',
    fontSize: 14,
    marginTop: 4,
  },
  card: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 24,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 15,
    marginBottom: 16,
  },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '10px 0',
    borderBottom: '1px solid var(--color-border)',
  },
  thumb: {
    width: 52,
    height: 52,
    objectFit: 'cover',
    borderRadius: 'var(--radius-sm)',
    background: '#f1ede3',
  },
  itemMeta: {
    fontSize: 13,
    color: 'var(--color-ink-soft)',
    marginTop: 2,
  },
  totalsBlock: {
    marginTop: 16,
  },
  totalsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 14,
    color: 'var(--color-ink-soft)',
    padding: '6px 0',
  },
  grandTotal: {
    borderTop: '1px solid var(--color-border)',
    marginTop: 6,
    paddingTop: 12,
    fontWeight: 700,
    fontSize: 16,
    color: 'var(--color-ink)',
  },
  address: {
    lineHeight: 1.6,
    fontSize: 14,
    marginBottom: 12,
  },
};
