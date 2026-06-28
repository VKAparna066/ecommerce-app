import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header style={styles.header}>
      <div className="container" style={styles.inner}>
        <Link to="/" style={styles.brand}>
          <span style={styles.brandMark}>＋</span> Fieldstone
        </Link>

        <nav style={styles.nav}>
          <Link to="/" style={styles.navLink}>
            Shop
          </Link>
          {user && (
            <Link to="/orders" style={styles.navLink}>
              My Orders
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" style={styles.navLink}>
              Admin
            </Link>
          )}
        </nav>

        <div style={styles.actions}>
          <Link to="/cart" style={styles.cartLink} aria-label="View cart">
            <CartIcon />
            {itemCount > 0 && <span style={styles.cartBadge}>{itemCount}</span>}
          </Link>

          {user ? (
            <div style={styles.userMenu}>
              <span style={styles.userName}>{user.name.split(' ')[0]}</span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Log out
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-secondary">
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="21" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="18" cy="21" r="1.4" fill="currentColor" stroke="none" />
      <path d="M3 4h2l2.2 11.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6" />
    </svg>
  );
}

const styles = {
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 40,
    background: 'rgba(251, 249, 244, 0.92)',
    backdropFilter: 'blur(8px)',
    borderBottom: '1px solid var(--color-border)',
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 68,
    gap: 24,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontFamily: 'var(--font-display)',
    fontSize: 21,
    fontWeight: 700,
    color: 'var(--color-ink)',
    flexShrink: 0,
  },
  brandMark: {
    color: 'var(--color-accent)',
  },
  nav: {
    display: 'flex',
    gap: 28,
    flex: 1,
  },
  navLink: {
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--color-ink-soft)',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  cartLink: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    color: 'var(--color-ink)',
    padding: 6,
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -6,
    background: 'var(--color-accent)',
    color: '#fff',
    fontSize: 10,
    fontWeight: 700,
    borderRadius: 100,
    minWidth: 16,
    height: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 4px',
  },
  userMenu: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  userName: {
    fontSize: 14,
    fontWeight: 600,
  },
};
