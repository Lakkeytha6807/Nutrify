import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { extractErrorMessage } from '../services/api';
import '../css/FoodSearch.css';

function FoodSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [failedImages, setFailedImages] = useState({});
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setError('');

    if (!trimmed) {
      setError('Please enter a food name to search.');
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const encodedName = encodeURIComponent(trimmed);
      const res = await api.get(`/api/foods/foods/${encodedName}`);
      const data = res.data;

      if (Array.isArray(data)) {
        setResults(data);
      } else if (data?.message) {
        setResults([]);
      } else {
        setResults([]);
      }
    } catch (err) {
      setResults([]);
      setError(extractErrorMessage(err, 'Unable to search foods right now.'));
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setSearched(false);
    setError('');
  };

  return (
    <div className="search-page">
      <div className="search-header-box">
        <h1 className="search-title">Search Foods</h1>
        <p className="search-subtitle">
          Look up nutrition facts by food name using the Nutrify database.
        </p>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by food name (e.g. Apple, Oats, Paneer)..."
            className="search-input"
          />
          <button type="submit" className="search-btn" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
          {(query || searched) && (
            <button type="button" onClick={handleClear} className="search-clear-btn">
              Clear
            </button>
          )}
        </form>
      </div>

      {error && <div className="search-error-box">{error}</div>}

      {loading && <div className="search-state-box">Searching for &ldquo;{query}&rdquo;...</div>}

      {!loading && !error && searched && results.length === 0 && (
        <div className="search-state-box">
          <h3>No matching foods found</h3>
          <p>
            No food items matched &ldquo;{query}&rdquo;. Try another keyword or browse the{' '}
            <Link to="/foods" className="search-inline-link">
              Food List
            </Link>
            .
          </p>
        </div>
      )}

      {!loading && !error && results.length > 0 && (
        <div className="search-results-grid">
          {results.map((food) => (
            <div key={food._id} className="search-result-card">
              <div className="result-top">
                <div className="result-title-area">
                  <span className="result-cat">{food.category}</span>
                  <h2>{food.name}</h2>
                  <p className="result-serving">
                    Per {food.servingSize} {food.servingUnit} &bull; {food.foodType}
                  </p>
                </div>
                {food.image && !failedImages[food._id] && (
                  <img
                    src={food.image}
                    alt={food.name}
                    className="result-thumb"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [food._id]: true }))
                    }
                  />
                )}
              </div>

              <div className="result-nutrients">
                <div>
                  <span>Calories</span>
                  <strong>{food.calories} kcal</strong>
                </div>
                <div>
                  <span>Protein</span>
                  <strong>{food.protein} g</strong>
                </div>
                <div>
                  <span>Carbs</span>
                  <strong>{food.carbs} g</strong>
                </div>
                <div>
                  <span>Fats</span>
                  <strong>{food.fats} g</strong>
                </div>
                <div>
                  <span>Fiber</span>
                  <strong>{food.fiber} g</strong>
                </div>
                <div>
                  <span>Sugar</span>
                  <strong>{food.sugar} g</strong>
                </div>
              </div>

              <Link to={`/add-track?foodId=${food._id}`} className="result-track-btn">
                + Add to Food Track
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FoodSearch;
