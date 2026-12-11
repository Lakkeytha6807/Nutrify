import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, {
  calculateEntryNutrition,
  extractErrorMessage,
  formatDateForBackend,
  getCurrentUser,
  getTodayISO
} from '../services/api';
import '../css/AddFoodTrack.css';

function AddFoodTrack() {
  const user = getCurrentUser();
  const [searchParams] = useSearchParams();
  const preselectedFoodId = searchParams.get('foodId') || '';

  const [foods, setFoods] = useState([]);
  const [foodId, setFoodId] = useState(preselectedFoodId);
  const [quantity, setQuantity] = useState('100');
  const [date, setDate] = useState(getTodayISO());

  const [loadingFoods, setLoadingFoods] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    async function loadFoods() {
      setLoadingFoods(true);
      try {
        const res = await api.get('/api/foods/foods');
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setFoods(list);

        if (preselectedFoodId) {
          const match = list.find((item) => item._id === preselectedFoodId);
          if (match) {
            setFoodId(match._id);
            setQuantity(String(match.servingSize || 100));
          }
        } else if (list.length > 0) {
          setFoodId((prev) => {
            if (prev) return prev;
            setQuantity(String(list[0].servingSize || 100));
            return list[0]._id;
          });
        }
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Unable to load food options.'));
      } finally {
        if (active) setLoadingFoods(false);
      }
    }

    loadFoods();
    return () => {
      active = false;
    };
  }, [preselectedFoodId]);

  const selectedFood = foods.find((f) => f._id === foodId) || null;

  const handleFoodChange = (e) => {
    const newId = e.target.value;
    setFoodId(newId);
    const matched = foods.find((f) => f._id === newId);
    if (matched) {
      setQuantity(String(matched.servingSize || 100));
    }
    if (error) setError('');
    if (success) setSuccess('');
  };

  const previewNutrition = selectedFood
    ? calculateEntryNutrition({ foodId: selectedFood, quantity: Number(quantity) || 0 })
    : { calories: 0, protein: 0, carbs: 0, fats: 0 };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!user?.id) {
      setError('User session not found. Please log in again.');
      return;
    }
    if (!foodId) {
      setError('Please select a food item.');
      return;
    }
    const numericQty = Number(quantity);
    if (Number.isNaN(numericQty) || numericQty <= 0) {
      setError('Please enter a valid quantity greater than 0.');
      return;
    }
    if (!date) {
      setError('Please select a date.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        userId: user.id,
        foodId,
        date: formatDateForBackend(date),
        quantity: numericQty
      };

      const res = await api.post('/api/tracks/addFoodTrack', payload);
      setSuccess(res.data?.message || 'Food item added successfully to track.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to add food item to track.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="addtrack-page">
      <div className="addtrack-card">
        <div className="addtrack-header">
          <h1 className="addtrack-title">Add Food Track</h1>
          <p className="addtrack-subtitle">
            Log consumed food items to track your daily calories and macronutrients.
          </p>
        </div>

        {error && <div className="addtrack-alert addtrack-error">{error}</div>}
        {success && (
          <div className="addtrack-alert addtrack-success">
            <span>{success}</span>
            <Link to="/my-track" className="addtrack-view-link">
              View My Food Track &rarr;
            </Link>
          </div>
        )}

        {loadingFoods ? (
          <div className="addtrack-loading">Loading available foods...</div>
        ) : foods.length === 0 ? (
          <div className="addtrack-loading">
            No food items found in the database. Ask an admin to add dishes first.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="addtrack-form">
            <div className="addtrack-field">
              <label htmlFor="foodSelect">Select Food</label>
              <select
                id="foodSelect"
                value={foodId}
                onChange={handleFoodChange}
                className="addtrack-input"
                required
              >
                <option value="">-- Choose a food item --</option>
                {foods.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name} ({item.calories} kcal / {item.servingSize} {item.servingUnit})
                  </option>
                ))}
              </select>
            </div>

            <div className="addtrack-row">
              <div className="addtrack-field">
                <label htmlFor="quantityInput">
                  Quantity ({selectedFood?.servingUnit || 'g'})
                </label>
                <input
                  id="quantityInput"
                  type="number"
                  min="1"
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="addtrack-input"
                  placeholder="Enter quantity"
                  required
                />
              </div>

              <div className="addtrack-field">
                <label htmlFor="dateInput">Date</label>
                <input
                  id="dateInput"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="addtrack-input"
                  required
                />
              </div>
            </div>

            {selectedFood && (
              <div className="addtrack-preview-box">
                <div className="preview-box-top">
                  <strong>Nutrition Estimate for {quantity || 0} {selectedFood.servingUnit}</strong>
                  <span>
                    Base: {selectedFood.servingSize} {selectedFood.servingUnit}
                  </span>
                </div>
                <div className="preview-box-grid">
                  <div>
                    <span>Calories</span>
                    <strong>{previewNutrition.calories} kcal</strong>
                  </div>
                  <div>
                    <span>Protein</span>
                    <strong>{previewNutrition.protein} g</strong>
                  </div>
                  <div>
                    <span>Carbs</span>
                    <strong>{previewNutrition.carbs} g</strong>
                  </div>
                  <div>
                    <span>Fats</span>
                    <strong>{previewNutrition.fats} g</strong>
                  </div>
                </div>
              </div>
            )}

            <button type="submit" className="addtrack-submit-btn" disabled={submitting}>
              {submitting ? 'Saving entry...' : 'Add to Food Track'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default AddFoodTrack;
