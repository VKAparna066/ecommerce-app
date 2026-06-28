import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { PageSpinner } from '../components/RouteGuards';
import StatusBadge from '../components/StatusBadge';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data.orders))
      .catch((err) => setError(err.response?.data?.message || 'Could not load orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
      <h1 style={{ fontSize: 28, marginBottom: 24 }}>My orders</h1>

      {error && <div className="error-banner">{error}</div>}

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <p style={{ color: 'var(--color-ink-soft)', marginBottom: 16 }}>You haven't placed any orders yet.</p>
          <Link to="/" className="btn btn-primary">
            Start shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {orders.map((order) => (
            <Link to={`/orders/${order._id}`} key={order._id} style={styles.row}>
              <div>
                <p style={styles.orderId}>Order #{order._id.slice(-8).toUpperCase()}</p>
                <p style={styles.orderMeta}>
                  {new Date(order.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}{' '}
                  · {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div style={styles.rowRight}>
                <p style={styles.orderTotal}>${order.totalAmount.toFixed(2)}</p>
                <StatusBadge status={order.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: '16px 20px',
  },
  orderId: {
    fontWeight: 700,
    fontSize: 14,
  },
  orderMeta: {
    fontSize: 13,
    color: 'var(--color-ink-soft)',
    marginTop: 2,
  },
  rowRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  orderTotal: {
    fontWeight: 700,
  },
};
