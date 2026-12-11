
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { extractErrorMessage } from '../services/api';
import '../css/Register.css';

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        age: '',
        email: '',
        password: '',
        height: '',
        weight: '',
        role: 'user'
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError('');
    };

    const validateForm = () => {
        const name = formData.name.trim();
        const email = formData.email.trim();

        if (
            !name ||
            !formData.age ||
            !email ||
            !formData.password ||
            !formData.height ||
            !formData.weight ||
            !formData.role
        ) {
            return 'All fields are required.';
        }

        if (name.length < 3) {
            return 'Name must be at least 3 characters.';
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return 'Please enter a valid email address.';
        }

        if (formData.password.length < 8) {
            return 'Password must be at least 8 characters.';
        }

        if (Number(formData.age) < 16) {
            return 'Age must be at least 16.';
        }

        if (Number(formData.height) <= 0) {
            return 'Please enter a valid height.';
        }

        if (Number(formData.weight) <= 0) {
            return 'Please enter a valid weight.';
        }

        if (!['user', 'admin'].includes(formData.role)) {
            return 'Please select a valid role.';
        }

        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);

        try {
            const payload = {
                name: formData.name.trim(),
                age: Number(formData.age),
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
                height: Number(formData.height),
                weight: Number(formData.weight),
                role: formData.role
            };

            console.log("FRONTEND SELECTED ROLE:", payload.role);

            const response = await api.post(
                '/api/users/register',
                payload
            );

            console.log("REGISTER RESPONSE:", response.data);

            setSuccess(
                response.data.message ||
                'Registration successful!'
            );

            setTimeout(() => {
                navigate('/login', { replace: true });
            }, 1000);

        } catch (err) {
            console.error("REGISTER ERROR:", err);

            setError(
                extractErrorMessage(
                    err,
                    'Registration failed. Please try again.'
                )
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-viewport">
            <div className="register-card">

                <div className="register-left">
                    <div className="register-form-wrap">

                        <div className="register-logo-badge" aria-label="Nutrify">
                            <svg
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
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

                        <h1 className="register-title">
                            Create your account
                        </h1>

                        <p className="register-subtitle">
                            Start tracking your daily nutrition with Nutrify.
                        </p>

                        {error && (
                            <div className="register-alert register-alert-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="register-alert register-alert-success">
                                {success}
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="register-form"
                            noValidate
                        >

                            <input
                                type="text"
                                name="name"
                                placeholder="Full name (min 3 characters)"
                                value={formData.name}
                                onChange={handleChange}
                                className="register-input"
                                required
                            />

                            <input
                                type="email"
                                name="email"
                                placeholder="Email"
                                value={formData.email}
                                onChange={handleChange}
                                className="register-input"
                                required
                            />

                            <input
                                type="password"
                                name="password"
                                placeholder="Password (min 8 characters)"
                                value={formData.password}
                                onChange={handleChange}
                                className="register-input"
                                required
                            />

                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="register-input"
                                required
                            >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>

                            <div className="register-metrics-row">

                                <input
                                    type="number"
                                    name="age"
                                    placeholder="Age (16+)"
                                    min="16"
                                    value={formData.age}
                                    onChange={handleChange}
                                    className="register-input"
                                    required
                                />

                                <input
                                    type="number"
                                    name="height"
                                    placeholder="Height (cm)"
                                    min="1"
                                    value={formData.height}
                                    onChange={handleChange}
                                    className="register-input"
                                    required
                                />

                                <input
                                    type="number"
                                    name="weight"
                                    placeholder="Weight (kg)"
                                    min="1"
                                    value={formData.weight}
                                    onChange={handleChange}
                                    className="register-input"
                                    required
                                />

                            </div>

                            <button
                                type="submit"
                                className="register-submit-btn"
                                disabled={loading}
                            >
                                {loading ? 'Creating account...' : 'Create account'}
                            </button>

                        </form>

                        <p className="register-switch">
                            Already have an account?{' '}
                            <Link
                                to="/login"
                                className="register-switch-link"
                            >
                                Sign in
                            </Link>
                        </p>

                    </div>
                </div>

                <div className="register-right">
                    <div className="register-visual-panel">

                        <div className="reg-glow-top" aria-hidden="true" />
                        <div className="reg-glow-bottom" aria-hidden="true" />

                        <h2 className="reg-visual-heading">
                            Your daily nutrition, made simple
                        </h2>

                        <p className="reg-visual-subheading">
                            Track your meals, monitor calories and make healthier choices.
                        </p>

                        <div className="reg-visual-pill">
                            <span className="reg-visual-pill-dot" />
                            <span>
                                Personalized food log &amp; macro breakdown
                            </span>
                        </div>

                        <div className="reg-visual-connector" aria-hidden="true" />

                        <div className="reg-mini-bar" aria-hidden="true">
                            <div className="reg-mini-top">
                                <div className="reg-progress-track">
                                    <div className="reg-progress-fill" />
                                </div>
                                <span className="reg-mini-check">✓</span>
                            </div>

                            <div className="reg-mini-tabs">
                                <span className="reg-mini-tab active">Fruits</span>
                                <span className="reg-mini-tab">Grains</span>
                                <span className="reg-mini-tab">Protein</span>
                            </div>
                        </div>

                        <div className="reg-cards-stage" aria-hidden="true">
                            <div className="reg-ghost-card" />

                            <div className="reg-preview-card">
                                <div className="reg-preview-top">
                                    <div className="reg-dots">
                                        <span />
                                        <span />
                                        <span />
                                    </div>
                                    <span className="reg-tag">Daily Log</span>
                                </div>

                                <div className="reg-food-rows">
                                    <div className="reg-food-item">
                                        <span className="reg-food-badge">🥗</span>
                                        <div>
                                            <strong>Fresh Greens Bowl</strong>
                                            <small>Protein &amp; fiber rich</small>
                                        </div>
                                    </div>

                                    <div className="reg-food-item">
                                        <span className="reg-food-badge">🍎</span>
                                        <div>
                                            <strong>Whole Fruits &amp; Nuts</strong>
                                            <small>Natural micronutrients</small>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="reg-ghost-card" />
                        </div>

                        <div className="reg-shadow-1" aria-hidden="true" />
                        <div className="reg-shadow-2" aria-hidden="true" />

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Register;
