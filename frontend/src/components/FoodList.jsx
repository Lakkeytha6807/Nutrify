import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { extractErrorMessage } from '../services/api';
import '../css/FoodList.css';

function FoodList() {
  const [foods, setFoods] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [failedImages, setFailedImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchFoods() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/api/foods/foods');
        if (!active) return;
        setFoods(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Failed to fetch foods from the server.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchFoods();
    return () => {
      active = false;
    };
  }, []);

  const categories = ['All', ...Array.from(new Set(foods.map((item) => item.category).filter(Boolean)))];
  const filteredFoods =
    selectedCategory === 'All'
      ? foods
      : foods.filter((item) => item.category === selectedCategory);

  return (
    <div className="foodlist-page">
      <div className="foodlist-header">
        <div>
          <h1 className="foodlist-title">Food Catalog</h1>
          <p className="foodlist-subtitle">
            Browse available foods and their nutrition values per serving.
          </p>
        </div>

        <div className="foodlist-controls">
          <label htmlFor="categoryFilter" className="filter-label">
            Category:
          </label>
          <select
            id="categoryFilter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="foodlist-select"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="foodlist-state">Loading food items...</div>}

      {!loading && error && <div className="foodlist-error">{error}</div>}

      {!loading && !error && filteredFoods.length === 0 && (
        <div className="foodlist-state">No food items available in the database.</div>
      )}

      {!loading && !error && filteredFoods.length > 0 && (
        <div className="foodlist-grid">
          {filteredFoods.map((food) => (
            <article key={food._id} className="food-card">
              <div className="food-card-image-wrap">
                {food.image && !failedImages[food._id] ? (
                  <img
                    src={food.image}
                    alt={food.name}
                    className="food-card-image"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [food._id]: true }))
                    }
                  />
                ) : (
                  <div className="food-card-fallback">🥗</div>
                )}
                <span className="food-category-badge">{food.category}</span>
              </div>

              <div className="food-card-body">
                <div className="food-card-title-row">
                  <h2 className="food-card-name">{food.name}</h2>
                  <span
                    className={`food-type-tag ${
                      food.foodType?.toLowerCase() === 'vegetarian' ? 'type-veg' : 'type-nonveg'
                    }`}
                  >
                    {food.foodType}
                  </span>
                </div>

                <p className="food-serving-text">
                  Serving size: {food.servingSize} {food.servingUnit}
                </p>

                <div className="food-macros-grid">
                  <div className="macro-pill">
                    <span>Calories</span>
                    <strong>{food.calories} kcal</strong>
                  </div>
                  <div className="macro-pill">
                    <span>Protein</span>
                    <strong>{food.protein} g</strong>
                  </div>
                  <div className="macro-pill">
                    <span>Carbs</span>
                    <strong>{food.carbs} g</strong>
                  </div>
                  <div className="macro-pill">
                    <span>Fats</span>
                    <strong>{food.fats} g</strong>
                  </div>
                </div>

                <Link to={`/add-track?foodId=${food._id}`} className="food-track-link">
                  + Track This Food
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default FoodList;
