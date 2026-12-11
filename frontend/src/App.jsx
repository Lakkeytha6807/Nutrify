import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  NavLink,
  Route,
  Routes,
  useNavigate
} from 'react-router-dom';
import Register from './components/Register.jsx';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import FoodList from './components/FoodList';
import FoodSearch from './components/FoodSearch';
import AddFoodTrack from './components/AddFoodTrack';
import MyFoodTrack from './components/MyFoodTrack';
import AdminDashboard from './components/AdminDashboard';
import { getCurrentUser, removeToken } from './services/api';
import './App.css';

function Navbar({ user }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    removeToken();
    navigate('/login', { replace: true });
  };

  if (!user) return null;

  return (
    <header className="nutrify-navbar">
      <div className="navbar-inner">
        <NavLink
          to={user.role === 'admin' ? '/admin' : '/dashboard'}
          className="navbar-brand"
        >
          <span className="navbar-logo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
          </span>
          <span>Nutrify</span>
        </NavLink>

        <nav className="navbar-links" aria-label="Main navigation">
          {user.role === 'admin' ? (
            <>
              <NavLink to="/admin" className="nav-item">
                Admin Dashboard
              </NavLink>
              <NavLink to="/foods" className="nav-item">
                Food List
              </NavLink>
              <NavLink to="/food-search" className="nav-item">
                Food Search
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/dashboard" className="nav-item">
                Dashboard
              </NavLink>
              <NavLink to="/foods" className="nav-item">
                Food List
              </NavLink>
              <NavLink to="/food-search" className="nav-item">
                Food Search
              </NavLink>
              <NavLink to="/add-track" className="nav-item">
                Add Food Track
              </NavLink>
              <NavLink to="/my-track" className="nav-item">
                My Food Track
              </NavLink>
            </>
          )}
        </nav>

        <div className="navbar-right">
          <span className="navbar-user-email" title={user.email}>
            {user.email}
          </span>
          <button type="button" onClick={handleLogout} className="navbar-logout-btn">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AdminRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function PublicOnlyRoute({ user, children }) {
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }
  return children;
}

function App() {
  const [user, setUser] = useState(() => getCurrentUser());

  useEffect(() => {
    const syncAuth = () => {
      setUser(getCurrentUser());
    };
    window.addEventListener('nutrify-auth-change', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('nutrify-auth-change', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar user={user} />
        <main className="app-main">
          <Routes>
            <Route
              path="/"
              element={
                <Navigate
                  to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'}
                  replace
                />
              }
            />

            <Route
              path="/login"
              element={
                <PublicOnlyRoute user={user}>
                  <Login />
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/register"
              element={
                <PublicOnlyRoute user={user}>
                  <Register />
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute user={user}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/foods"
              element={
                <ProtectedRoute user={user}>
                  <FoodList />
                </ProtectedRoute>
              }
            />

            <Route
              path="/food-search"
              element={
                <ProtectedRoute user={user}>
                  <FoodSearch />
                </ProtectedRoute>
              }
            />

            <Route
              path="/add-track"
              element={
                <ProtectedRoute user={user}>
                  <AddFoodTrack />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-track"
              element={
                <ProtectedRoute user={user}>
                  <MyFoodTrack />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <AdminRoute user={user}>
                  <AdminDashboard />
                </AdminRoute>
              }
            />

            <Route
              path="*"
              element={
                <Navigate
                  to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'}
                  replace
                />
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
