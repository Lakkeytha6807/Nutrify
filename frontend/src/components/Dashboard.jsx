import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, {
  calculateEntryNutrition,
  extractErrorMessage,
  getCurrentUser,
  getTodayISO
} from '../services/api';
import '../css/Dashboard.css';

function Dashboard() {
  const user = getCurrentUser();
  const todayISO = getTodayISO();

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchTodayTrack() {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const res = await api.post(`/api/tracks/mytrack/${user.id}/${todayISO}`);
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setEntries(list);
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Failed to load today’s nutrition tracking data.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchTodayTrack();
    return () => {
      active = false;
    };
  }, [user?.id, todayISO]);

  const totals = entries.reduce(
    (acc, entry) => {
      const n = calculateEntryNutrition(entry);
      return {
        calories: Math.round((acc.calories + n.calories) * 10) / 10,
        protein: Math.round((acc.protein + n.protein) * 10) / 10,
        carbs: Math.round((acc.carbs + n.carbs) * 10) / 10,
        fats: Math.round((acc.fats + n.fats) * 10) / 10
      };
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  const totalMacroGrams = totals.protein + totals.carbs + totals.fats;
  const getMacroShare = (grams) => {
    if (totalMacroGrams <= 0) return 0;
    return Math.round((grams / totalMacroGrams) * 100);
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header-card">
        <div>
          <span className="dashboard-date-pill">Today &bull; {todayISO}</span>
          <h1 className="dashboard-title">Welcome back, {user?.email || 'Nutrify User'}</h1>
          <p className="dashboard-subtitle">
            Summary calculated from your logged food entries for today.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <Link to="/add-track" className="dash-primary-btn">
            + Log Food Entry
          </Link>
        </div>
      </div>

      {error && <div className="dash-error-banner">{error}</div>}

      {/* Consumed Nutrition Totals */}
      <section className="dash-summary-grid" aria-label="Today consumed nutrition totals">
        <div className="dash-stat-card">
          <div className="stat-top">
            <span className="stat-icon icon-cal" aria-hidden="true">🔥</span>
            <span className="stat-badge">Consumed Today</span>
          </div>
          <h2 className="stat-value">{totals.calories} kcal</h2>
          <p className="stat-label">Daily Calorie Intake</p>
          <progress
            className="stat-progress progress-cal"
            max="100"
            value={totals.calories > 0 ? 100 : 0}
          />
          <span className="stat-meta">{entries.length} food item(s) logged</span>
        </div>

        <div className="dash-stat-card">
          <div className="stat-top">
            <span className="stat-icon icon-pro" aria-hidden="true">💪</span>
            <span className="stat-badge">{getMacroShare(totals.protein)}% of macros</span>
          </div>
          <h2 className="stat-value">{totals.protein} g</h2>
          <p className="stat-label">Protein Intake</p>
          <progress
            className="stat-progress progress-pro"
            max="100"
            value={getMacroShare(totals.protein)}
          />
          <span className="stat-meta">Share of logged macro grams</span>
        </div>

        <div className="dash-stat-card">
          <div className="stat-top">
            <span className="stat-icon icon-carb" aria-hidden="true">🌾</span>
            <span className="stat-badge">{getMacroShare(totals.carbs)}% of macros</span>
          </div>
          <h2 className="stat-value">{totals.carbs} g</h2>
          <p className="stat-label">Carbohydrates Intake</p>
          <progress
            className="stat-progress progress-carb"
            max="100"
            value={getMacroShare(totals.carbs)}
          />
          <span className="stat-meta">Share of logged macro grams</span>
        </div>

        <div className="dash-stat-card">
          <div className="stat-top">
            <span className="stat-icon icon-fat" aria-hidden="true">🥑</span>
            <span className="stat-badge">{getMacroShare(totals.fats)}% of macros</span>
          </div>
          <h2 className="stat-value">{totals.fats} g</h2>
          <p className="stat-label">Fat Intake</p>
          <progress
            className="stat-progress progress-fat"
            max="100"
            value={getMacroShare(totals.fats)}
          />
          <span className="stat-meta">Share of logged macro grams</span>
        </div>
      </section>

      {/* Quick Navigation Cards */}
      <section className="dash-section">
        <h3 className="dash-section-title">Quick Navigation</h3>
        <div className="dash-nav-grid">
          <Link to="/foods" className="dash-nav-card">
            <span className="nav-card-icon">🥗</span>
            <div>
              <h4>Food List</h4>
              <p>Browse all available foods and nutrition facts.</p>
            </div>
          </Link>

          <Link to="/food-search" className="dash-nav-card">
            <span className="nav-card-icon">🔍</span>
            <div>
              <h4>Food Search</h4>
              <p>Find specific dishes or ingredients by name.</p>
            </div>
          </Link>

          <Link to="/add-track" className="dash-nav-card">
            <span className="nav-card-icon">➕</span>
            <div>
              <h4>Add Food Track</h4>
              <p>Record your consumed food and portion size.</p>
            </div>
          </Link>

          <Link to="/my-track" className="dash-nav-card">
            <span className="nav-card-icon">📅</span>
            <div>
              <h4>My Food Track</h4>
              <p>Review meals and totals for any date.</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Today's Food Entries */}
      <section className="dash-section">
        <div className="dash-entries-header">
          <h3 className="dash-section-title">Today&apos;s Food Entries</h3>
          <Link to="/my-track" className="dash-view-all">
            View Full History &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="dash-state-box">Loading today&apos;s food entries...</div>
        ) : entries.length === 0 ? (
          <div className="dash-state-box">
            <p>No food entries logged yet for today.</p>
            <Link to="/add-track" className="dash-secondary-btn">
              Add your first meal
            </Link>
          </div>
        ) : (
          <div className="dash-entries-list">
            {entries.map((entry) => {
              const food = entry.foodId && typeof entry.foodId === 'object' ? entry.foodId : null;
              const nutrition = calculateEntryNutrition(entry);
              return (
                <div key={entry._id} className="dash-entry-row">
                  <div className="entry-main">
                    <h4>{food ? food.name : 'Food item unavailable'}</h4>
                    <span>
                      Quantity: {entry.quantity} {food?.servingUnit || 'g'} &bull;{' '}
                      {food?.category || 'Uncategorized'}
                    </span>
                  </div>
                  <div className="entry-macros">
                    <span>
                      <strong>{nutrition.calories}</strong> kcal
                    </span>
                    <span>P: {nutrition.protein}g</span>
                    <span>C: {nutrition.carbs}g</span>
                    <span>F: {nutrition.fats}g</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
