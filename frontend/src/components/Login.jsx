import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { decodeToken, extractErrorMessage, setToken } from '../services/api';
import '../css/Login.css';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/api/users/login', { email, password });
      const data = response.data;

      if (!data?.token) {
        setError(data?.message || 'Invalid email or password.');
        setLoading(false);
        return;
      }

      const decoded = decodeToken(data.token);
      if (!decoded || !decoded.id) {
        setError('Received an invalid authentication token from server.');
        setLoading(false);
        return;
      }

      setToken(data.token);
      setSuccess(data.message || 'Login successful! Redirecting...');

      setTimeout(() => {
        if (decoded.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }, 450);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to sign in. Please check your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-viewport">
      <div className="auth-card">
        {/* Left Side - Login Form */}
        <div className="auth-left">
          <div className="auth-form-wrap">
            <div className="nutrify-logo-badge" aria-label="Nutrify">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M19.5 4.5C13.5 4.5 8.5 7.5 6.5 13.5C5.8 15.6 5.9 17.8 6.5 19.5C8.2 20.1 10.4 20.2 12.5 19.5C18.5 17.5 21.5 12.5 21.5 6.5C21.5 5.4 20.6 4.5 19.5 4.5Z"
                  fill="#c7ee3f"
                />
                <path
                  d="M7 19C9.5 15.5 13 12 17.5 9"
                  stroke="#143321"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <h1 className="auth-title">Welcome back</h1>
            <p className="auth-subtitle">Track your nutrition and build healthier habits.</p>

            {error && <div className="auth-alert auth-alert-error">{error}</div>}
            {success && <div className="auth-alert auth-alert-success">{success}</div>}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <div className="auth-field">
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  className="auth-input"
                  required
                />
              </div>

              <div className="auth-field">
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  className="auth-input"
                  required
                />
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="auth-switch">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="auth-switch-link">
                Sign up
              </Link>
            </p>
          </div>
        </div>

        {/* Right Side - Nutrition Illustration Panel */}
        <div className="auth-right">
          <div className="auth-visual-panel">
            <div className="visual-glow-top" aria-hidden="true" />
            <div className="visual-glow-bottom" aria-hidden="true" />

            <h2 className="visual-heading">Your daily nutrition, made simple</h2>
            <p className="visual-subheading">
              Track your meals, monitor calories and make healthier choices.
            </p>

            <div className="visual-pill">
              <span className="visual-pill-dot" />
              <span>Balanced meals, fruits &amp; daily macros</span>
            </div>

            <div className="visual-connector" aria-hidden="true" />

            {/* Floating mini category selector card */}
            <div className="visual-mini-bar" aria-hidden="true">
              <div className="mini-bar-top">
                <div className="mini-progress-track">
                  <div className="mini-progress-fill" />
                </div>
                <span className="mini-badge-icon">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="9" stroke="#2d6a4f" strokeWidth="2.5" />
                    <path d="M9 12.5L11 14.5L15.5 9.5" stroke="#2d6a4f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
              <div className="mini-tabs">
                <span className="mini-tab active">Calories</span>
                <span className="mini-tab">Protein</span>
                <span className="mini-tab">Carbs</span>
              </div>
            </div>

            {/* Layered Nutrition Dashboard Illustration */}
            <div className="visual-cards-stage" aria-hidden="true">
              <div className="side-ghost-card side-left" />

              <div className="main-preview-card">
                <div className="preview-header">
                  <div className="preview-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="preview-food-icons">
                    {/* Apple icon */}
                    <span className="food-chip chip-apple" title="Fruits">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <path d="M12 6C9.5 4.5 6 6 6 10.5C6 15 9 19.5 12 19.5C15 19.5 18 15 18 10.5C18 6 14.5 4.5 12 6Z" fill="#ef4444" />
                        <path d="M12 6C12 4 13.5 2.5 15.5 2.5" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </span>
                    {/* Broccoli / Greens icon */}
                    <span className="food-chip chip-veg" title="Vegetables">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <circle cx="9.5" cy="9.5" r="4" fill="#22c55e" />
                        <circle cx="14.5" cy="9.5" r="4" fill="#16a34a" />
                        <circle cx="12" cy="7" r="4" fill="#4ade80" />
                        <path d="M12 12V20" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    </span>
                    {/* Carrot / Grain icon */}
                    <span className="food-chip chip-carrot" title="Healthy Foods">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <path d="M16 8L7 19L5 17L14 6C15 5 17 7 16 8Z" fill="#f97316" />
                        <path d="M16 6L19 3M16 7L20 6" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </span>
                  </div>
                </div>

                <div className="preview-metrics">
                  <div className="preview-metric">
                    <span className="metric-dot dot-green" />
                    <span className="metric-label">Calories</span>
                    <span className="metric-val">1,840</span>
                  </div>
                  <div className="preview-metric">
                    <span className="metric-dot dot-lime" />
                    <span className="metric-label">Protein</span>
                    <span className="metric-val">92g</span>
                  </div>
                </div>

                <svg className="preview-chart" viewBox="0 0 220 72" fill="none">
                  <defs>
                    <linearGradient id="nutrifyChartFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#84cc16" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#84cc16" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M8 52 C42 46, 68 28, 108 32 C145 36, 174 16, 212 14 L212 64 L8 64 Z"
                    fill="url(#nutrifyChartFill)"
                  />
                  <path
                    d="M8 52 C42 46, 68 28, 108 32 C145 36, 174 16, 212 14"
                    stroke="#1b5e20"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8 58 C50 55, 86 44, 128 46 C168 48, 188 38, 212 34"
                    stroke="#84cc16"
                    strokeWidth="1.6"
                    strokeDasharray="3 3"
                    strokeLinecap="round"
                  />
                  <circle cx="108" cy="32" r="3.5" fill="#c7ee3f" stroke="#1b5e20" strokeWidth="1.5" />
                  <circle cx="212" cy="14" r="3.5" fill="#1b5e20" />
                </svg>

                <div className="preview-axis">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                </div>
              </div>

              <div className="side-ghost-card side-right" />
            </div>

            <div className="preview-stack-shadow-1" aria-hidden="true" />
            <div className="preview-stack-shadow-2" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
