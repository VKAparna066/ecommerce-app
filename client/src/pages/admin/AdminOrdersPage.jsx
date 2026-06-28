import { useEffect, useState, useCallback } from 'react';
import api from '../../api/client';
import { PageSpinner } from '../../components/RouteGuards';
import StatusBadge from '../../components/StatusBadge';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const fetchOrders = useCallback(async (status) => {
    setLoading(true);
    try {
      const params = status && status !== 'all' ? { status } : {};
      const res = await api.get('/orders', { params });
      setOrders(res.data.orders);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(statusFilter);
  }, [fetchOrders, statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.order : o)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <PageSpinner />;

  return (
    <div>
      <div style={styles.filterRow}>
        <FilterChip label="All" active={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
        {STATUSES.map((s) => (
          <FilterChip key={s} label={s} active={statusFilter === s} onClick={() => setStatusFilter(s)} />
        ))}
      </div>

      {error && <div className="error-banner">{error}</div>}

      {orders.length === 0 ? (
        <p style={{ color: 'var(--color-ink-soft)' }}>No orders found.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {orders.map((order) => (
            <div key={order._id} style={styles.card}>
              <div style={styles.cardHeader} onClick={() => setExpandedId(expandedId === order._id ? null : order._id)}>
                <div>
                  <p style={styles.orderId}>#{order._id.slice(-8).toUpperCase()}</p>
                  <p style={styles.meta}>
                    {order.user?.name} · {order.user?.email}
                  </p>
                </div>
                <div style={styles.headerRight}>
                  <p style={styles.total}>${order.totalAmount.toFixed(2)}</p>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    disabled={updatingId === order._id}
                    style={styles.select}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <StatusBadge status={order.status} />
                </div>
              </div>

              {expandedId === order._id && (
                <div style={styles.itemsDetail}>
                  {order.items.map((item) => (
                    <div key={item.product} style={styles.itemRow}>
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <p style={styles.addressLine}>
                    Ship to: {order.shippingAddress.fullName}, {order.shippingAddress.addressLine},{' '}
                    {order.shippingAddress.city} {order.shippingAddress.postalCode},{' '}
                    {order.shippingAddress.country}
                  </p>
                </div>
              )}
            </div>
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
  filterRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface)',
    borderRadius: 100,
    padding: '6px 14px',
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--color-ink-soft)',
    textTransform: 'capitalize',
  },
  chipActive: {
    background: 'var(--color-ink)',
    color: '#fff',
    borderColor: 'var(--color-ink)',
  },
  card: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 18px',
    cursor: 'pointer',
  },
  orderId: {
    fontWeight: 700,
    fontSize: 14,
  },
  meta: {
    fontSize: 13,
    color: 'var(--color-ink-soft)',
    marginTop: 2,
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  total: {
    fontWeight: 700,
  },
  select: {
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    padding: '6px 8px',
    fontSize: 13,
    textTransform: 'capitalize',
    background: 'var(--color-surface)',
  },
  itemsDetail: {
    borderTop: '1px solid var(--color-border)',
    padding: '14px 18px',
    background: 'var(--color-bg)',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 13.5,
    padding: '4px 0',
  },
  addressLine: {
    fontSize: 13,
    color: 'var(--color-ink-soft)',
    marginTop: 10,
    paddingTop: 10,
    borderTop: '1px solid var(--color-border)',
  },
};
