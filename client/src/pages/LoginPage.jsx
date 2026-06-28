import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@example.com');
      setPassword('admin123');
    } else {
      setEmail('user@example.com');
      setPassword('user123');
    }
  };

  return (
    <div className="center-page">
      <div style={styles.card}>
        <h1 style={styles.title}>Welcome back</h1>
        <p style={styles.subtitle}>Log in to continue shopping.</p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <div style={styles.demoBox}>
          <p style={styles.demoLabel}>Demo accounts</p>
          <div style={styles.demoButtons}>
            <button type="button" className="btn btn-secondary" onClick={() => fillDemo('user')}>
              Use shopper login
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => fillDemo('admin')}>
              Use admin login
            </button>
          </div>
        </div>

        <p style={styles.footerText}>
          Don't have an account? <Link to="/register" style={styles.link}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  card: {
    width: '100%',
    maxWidth: 400,
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 36,
  },
  title: {
    fontSize: 26,
    marginBottom: 6,
  },
  subtitle: {
    color: 'var(--color-ink-soft)',
    marginBottom: 24,
    fontSize: 14,
  },
  demoBox: {
    marginTop: 20,
    paddingTop: 20,
    borderTop: '1px solid var(--color-border)',
  },
  demoLabel: {
    fontSize: 12,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: 'var(--color-ink-soft)',
    marginBottom: 10,
  },
  demoButtons: {
    display: 'flex',
    gap: 8,
  },
  footerText: {
    marginTop: 20,
    fontSize: 14,
    color: 'var(--color-ink-soft)',
    textAlign: 'center',
  },
  link: {
    color: 'var(--color-accent)',
    fontWeight: 600,
  },
};
