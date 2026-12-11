import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, {
  calculateEntryNutrition,
  extractErrorMessage,
  getCurrentUser,
  getTodayISO
} from '../services/api';
import '../css/MyFoodTrack.css';

function MyFoodTrack() {
  const user = getCurrentUser();
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [entries, setEntries] = useState([]);
  const [failedImages, setFailedImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchTrack() {
      if (!user?.id || !selectedDate) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const res = await api.post(`/api/tracks/mytrack/${user.id}/${selectedDate}`);
        if (!active) return;
        setEntries(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Unable to load food tracking records.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchTrack();
    return () => {
      active = false;
    };
  }, [user?.id, selectedDate]);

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

  return (
    <div className="mytrack-page">
      <div className="mytrack-header">
        <div>
          <h1 className="mytrack-title">My Food Track</h1>
          <p className="mytrack-subtitle">
            View logged meals and calculated nutrition totals for any date.
          </p>
        </div>

        <div className="mytrack-date-wrap">
          <label htmlFor="trackDate" className="mytrack-date-label">
            Select Date:
          </label>
          <input
            id="trackDate"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="mytrack-date-input"
          />
          <Link to="/add-track" className="mytrack-add-btn">
            + Add Food
          </Link>
        </div>
      </div>

      {/* Totals Summary */}
      <div className="mytrack-totals-grid">
        <div className="total-card">
          <span>Total Calories</span>
          <strong>{totals.calories} kcal</strong>
        </div>
        <div className="total-card">
          <span>Total Protein</span>
          <strong>{totals.protein} g</strong>
        </div>
        <div className="total-card">
          <span>Total Carbs</span>
          <strong>{totals.carbs} g</strong>
        </div>
        <div className="total-card">
          <span>Total Fats</span>
          <strong>{totals.fats} g</strong>
        </div>
      </div>

      {error && <div className="mytrack-error">{error}</div>}

      {loading ? (
        <div className="mytrack-state">Loading food entries for {selectedDate}...</div>
      ) : entries.length === 0 ? (
        <div className="mytrack-state">
          <h3>No food entries found</h3>
          <p>You have not logged any meals for {selectedDate}.</p>
          <Link to="/add-track" className="mytrack-empty-btn">
            Log a Meal Now
          </Link>
        </div>
      ) : (
        <div className="mytrack-list">
          {entries.map((entry) => {
            const food = entry.foodId && typeof entry.foodId === 'object' ? entry.foodId : null;
            const n = calculateEntryNutrition(entry);

            return (
              <div key={entry._id} className="mytrack-entry-card">
                <div className="entry-left">
                  {food?.image && !failedImages[entry._id] ? (
                    <img
                      src={food.image}
                      alt={food.name}
                      className="entry-img"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [entry._id]: true }))
                      }
                    />
                  ) : (
                    <div className="entry-img-fallback">🥗</div>
                  )}
                  <div>
                    <h2 className="entry-food-name">
                      {food ? food.name : 'Food details unavailable'}
                    </h2>
                    <p className="entry-meta">
                      Quantity: <strong>{entry.quantity}</strong> {food?.servingUnit || 'g'} &bull;{' '}
                      Date: {entry.date}
                    </p>
                  </div>
                </div>

                <div className="entry-nutrition-grid">
                  <div>
                    <span>Calories</span>
                    <strong>{n.calories} kcal</strong>
                  </div>
                  <div>
                    <span>Protein</span>
                    <strong>{n.protein} g</strong>
                  </div>
                  <div>
                    <span>Carbs</span>
                    <strong>{n.carbs} g</strong>
                  </div>
                  <div>
                    <span>Fats</span>
                    <strong>{n.fats} g</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyFoodTrack;
