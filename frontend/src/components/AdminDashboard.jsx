import React, { useEffect, useState } from 'react';
import api, { extractErrorMessage, getCurrentUser } from '../services/api';
import '../css/AdminDashboard.css';

const CATEGORIES = [
  'Fruits',
  'Indian Dishes',
  'Grains',
  'Vegetables',
  'Protein',
  'Dairy',
  'Nuts'
];

const INITIAL_DISH = {
  name: '',
  category: 'Fruits',
  image: '',
  servingSize: '100',
  servingUnit: 'g',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  fiber: '',
  sugar: '',
  saturatedFat: '',
  cholesterol: '',
  sodium: '',
  potassium: '',
  vitaminC: '',
  calcium: '',
  iron: '',
  foodType: 'vegetarian'
};

function AdminDashboard() {
  const currentUser = getCurrentUser();
  const [activeTab, setActiveTab] = useState('users');

  const [users, setUsers] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [usersError, setUsersError] = useState('');
  const [foodsError, setFoodsError] = useState('');

  const [dishForm, setDishForm] = useState(INITIAL_DISH);
  const [submittingDish, setSubmittingDish] = useState(false);
  const [dishError, setDishError] = useState('');
  const [dishSuccess, setDishSuccess] = useState('');

  const fetchUsers = async () => {
    setLoadingUsers(true);
    setUsersError('');
    try {
      const res = await api.get('/api/users/users');
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setUsersError(extractErrorMessage(err, 'Failed to load registered users.'));
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchFoods = async () => {
    setLoadingFoods(true);
    setFoodsError('');
    try {
      const res = await api.get('/api/foods/foods');
      setFoods(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setFoodsError(extractErrorMessage(err, 'Failed to load foods list.'));
    } finally {
      setLoadingFoods(false);
    }
  };

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      fetchUsers();
      fetchFoods();
    }
  }, [currentUser?.role]);

  const handleDishChange = (e) => {
    const { name, value } = e.target;
    setDishForm((prev) => ({ ...prev, [name]: value }));
    if (dishError) setDishError('');
    if (dishSuccess) setDishSuccess('');
  };

  const handleAddDish = async (e) => {
    e.preventDefault();
    setDishError('');
    setDishSuccess('');

    const requiredFields = Object.keys(INITIAL_DISH);
    for (const field of requiredFields) {
      if (String(dishForm[field]).trim() === '') {
        setDishError(`Please fill in the "${field}" field.`);
        return;
      }
    }

    const numericFields = [
      'servingSize',
      'calories',
      'protein',
      'carbs',
      'fats',
      'fiber',
      'sugar',
      'saturatedFat',
      'cholesterol',
      'sodium',
      'potassium',
      'vitaminC',
      'calcium',
      'iron'
    ];

    const payload = {
      name: dishForm.name.trim(),
      category: dishForm.category,
      image: dishForm.image.trim(),
      servingUnit: dishForm.servingUnit.trim(),
      foodType: dishForm.foodType
    };

    for (const numField of numericFields) {
      const numVal = Number(dishForm[numField]);
      if (Number.isNaN(numVal) || numVal < 0) {
        setDishError(`"${numField}" must be a valid non-negative number.`);
        return;
      }
      payload[numField] = numVal;
    }

    setSubmittingDish(true);
    try {
      const res = await api.post('/api/foods/addDishes', payload);
      setDishSuccess(res.data?.message || 'Dish added successfully.');
      setDishForm(INITIAL_DISH);
      await fetchFoods();
    } catch (err) {
      setDishError(extractErrorMessage(err, 'Failed to add new dish.'));
    } finally {
      setSubmittingDish(false);
    }
  };

  if (currentUser?.role !== 'admin') {
    return (
      <div className="admin-page">
        <div className="admin-error-box">Access denied. Administrator privileges required.</div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header-card">
        <div>
          <span className="admin-badge">Admin Control Panel</span>
          <h1 className="admin-title">Nutrify Admin Dashboard</h1>
          <p className="admin-subtitle">
            Signed in as {currentUser.email}. Manage registered users and add food dishes.
          </p>
        </div>

        <div className="admin-stats">
          <div className="admin-stat-box">
            <span>Registered Users</span>
            <strong>{users.length}</strong>
          </div>
          <div className="admin-stat-box">
            <span>Food Dishes</span>
            <strong>{foods.length}</strong>
          </div>
        </div>
      </div>

      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          View Users ({users.length})
        </button>
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'add-dish' ? 'active' : ''}`}
          onClick={() => setActiveTab('add-dish')}
        >
          Add New Dish
        </button>
      </div>

      {activeTab === 'users' && (
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Registered Users</h2>
            <button type="button" onClick={fetchUsers} className="admin-refresh-btn">
              Refresh
            </button>
          </div>

          {usersError && <div className="admin-error-box">{usersError}</div>}

          {loadingUsers ? (
            <div className="admin-state-box">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="admin-state-box">No registered users found.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th>Height (cm)</th>
                    <th>Weight (kg)</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.age}</td>
                      <td>{u.height}</td>
                      <td>{u.weight}</td>
                      <td>
                        <span className={`role-pill role-${u.role}`}>{u.role}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === 'add-dish' && (
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Add New Food Dish</h2>
          </div>

          {dishError && <div className="admin-error-box">{dishError}</div>}
          {dishSuccess && <div className="admin-success-box">{dishSuccess}</div>}

          <form onSubmit={handleAddDish} className="admin-dish-form">
            <div className="dish-grid-3">
              <div className="dish-field">
                <label htmlFor="dishName">Food Name</label>
                <input
                  id="dishName"
                  type="text"
                  name="name"
                  value={dishForm.name}
                  onChange={handleDishChange}
                  placeholder="e.g. Grilled Paneer Bowl"
                  required
                />
              </div>

              <div className="dish-field">
                <label htmlFor="dishCategory">Category</label>
                <select
                  id="dishCategory"
                  name="category"
                  value={dishForm.category}
                  onChange={handleDishChange}
                  required
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="dish-field">
                <label htmlFor="dishFoodType">Food Type</label>
                <select
                  id="dishFoodType"
                  name="foodType"
                  value={dishForm.foodType}
                  onChange={handleDishChange}
                  required
                >
                  <option value="vegetarian">vegetarian</option>
                  <option value="non-vegetarian">non-vegetarian</option>
                </select>
              </div>
            </div>

            <div className="dish-grid-3">
              <div className="dish-field">
                <label htmlFor="dishImage">Image URL</label>
                <input
                  id="dishImage"
                  type="text"
                  name="image"
                  value={dishForm.image}
                  onChange={handleDishChange}
                  placeholder="https://example.com/food.jpg"
                  required
                />
              </div>

              <div className="dish-field">
                <label htmlFor="dishServingSize">Serving Size</label>
                <input
                  id="dishServingSize"
                  type="number"
                  step="any"
                  name="servingSize"
                  value={dishForm.servingSize}
                  onChange={handleDishChange}
                  required
                />
              </div>

              <div className="dish-field">
                <label htmlFor="dishServingUnit">Serving Unit</label>
                <input
                  id="dishServingUnit"
                  type="text"
                  name="servingUnit"
                  value={dishForm.servingUnit}
                  onChange={handleDishChange}
                  placeholder="g / ml / piece"
                  required
                />
              </div>
            </div>

            <div className="dish-grid-4">
              {[
                ['calories', 'Calories (kcal)'],
                ['protein', 'Protein (g)'],
                ['carbs', 'Carbs (g)'],
                ['fats', 'Fats (g)'],
                ['fiber', 'Fiber (g)'],
                ['sugar', 'Sugar (g)'],
                ['saturatedFat', 'Saturated Fat (g)'],
                ['cholesterol', 'Cholesterol (mg)'],
                ['sodium', 'Sodium (mg)'],
                ['potassium', 'Potassium (mg)'],
                ['vitaminC', 'Vitamin C (mg)'],
                ['calcium', 'Calcium (mg)'],
                ['iron', 'Iron (mg)']
              ].map(([fieldKey, label]) => (
                <div key={fieldKey} className="dish-field">
                  <label htmlFor={`dish-${fieldKey}`}>{label}</label>
                  <input
                    id={`dish-${fieldKey}`}
                    type="number"
                    step="any"
                    min="0"
                    name={fieldKey}
                    value={dishForm[fieldKey]}
                    onChange={handleDishChange}
                    placeholder="0"
                    required
                  />
                </div>
              ))}
            </div>

            <button type="submit" className="admin-submit-btn" disabled={submittingDish}>
              {submittingDish ? 'Adding Dish...' : 'Add Food Dish'}
            </button>
          </form>

          <div className="admin-food-refresh-section">
            <h3>Current Food Database ({foods.length})</h3>
            {foodsError && <div className="admin-error-box">{foodsError}</div>}
            {loadingFoods ? (
              <div className="admin-state-box">Refreshing food list...</div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Type</th>
                      <th>Serving</th>
                      <th>Calories</th>
                      <th>Protein</th>
                      <th>Carbs</th>
                      <th>Fats</th>
                    </tr>
                  </thead>
                  <tbody>
                    {foods.map((food) => (
                      <tr key={food._id}>
                        <td>{food.name}</td>
                        <td>{food.category}</td>
                        <td>{food.foodType}</td>
                        <td>
                          {food.servingSize} {food.servingUnit}
                        </td>
                        <td>{food.calories} kcal</td>
                        <td>{food.protein} g</td>
                        <td>{food.carbs} g</td>
                        <td>{food.fats} g</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default AdminDashboard;
