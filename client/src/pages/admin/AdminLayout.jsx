import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>Admin dashboard</h1>
      <p style={{ color: 'var(--color-ink-soft)', marginBottom: 24 }}>
        Manage your product catalog and track customer orders.
      </p>

      <div style={styles.tabs}>
        <NavLink to="/admin/products" style={tabStyle} end>
          Products
        </NavLink>
        <NavLink to="/admin/orders" style={tabStyle}>
          Orders
        </NavLink>
      </div>

      <Outlet />
    </div>
  );
}

const tabStyle = ({ isActive }) => ({
  padding: '10px 18px',
  fontSize: 14,
  fontWeight: 600,
  color: isActive ? 'var(--color-ink)' : 'var(--color-ink-soft)',
  borderBottom: isActive ? '2px solid var(--color-accent)' : '2px solid transparent',
});

const styles = {
  tabs: {
    display: 'flex',
    gap: 8,
    borderBottom: '1px solid var(--color-border)',
    marginBottom: 24,
  },
};
