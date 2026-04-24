/**
 * LoginPage Component
 * User login and registration page
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, useNotification } from '../hooks';
import { Button, Input, Card } from '../components';
import { isValidEmail } from '../utils/validators.js';
import './AuthPages.css';

const LoginPage = ({ isRegister = false }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    age: '',
    bio: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { login } = useAuth();
  const { showError, showSuccess } = useNotification();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (isRegister && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (isRegister) {
      if (!formData.name || formData.name.trim().length < 2) {
        newErrors.name = 'Name must be at least 2 characters';
      }

      if (!formData.age || formData.age < 1 || formData.age > 120) {
        newErrors.age = 'Please enter a valid age';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      // TEMPORARY: Using fixed user ID for testing until backend auth is ready
      // TODO: Replace with real API call to /api/login or /api/register
      const mockUser = {
        id: 1, // Fixed ID instead of timestamp - matches backend database
        name: isRegister ? formData.name : formData.email.split('@')[0],
        email: formData.email,
        age: isRegister ? parseInt(formData.age) : null,
        bio: isRegister ? formData.bio : null,
        role: null
      };

      const mockToken = 'mock_jwt_token_for_testing';

      console.log('🔐 Mock login with user ID:', mockUser.id);
      login(mockUser, mockToken);
      showSuccess(isRegister ? 'Account created successfully!' : 'Login successful!');
      navigate('/');
    } catch (error) {
      showError(error.message || (isRegister ? 'Registration failed' : 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Card className="auth-card">
        <div className="auth-header">
          <h1>{isRegister ? 'Create Your Account' : 'Welcome Back'}</h1>
          <p>
            {isRegister 
              ? 'Join Xplore and start your educational adventure! Complete your profile to get started.' 
              : 'Login to continue your learning journey'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <>
              <Input
                label="Full Name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                error={errors.name}
                placeholder="Enter your full name"
                required
              />

              <Input
                label="Age"
                name="age"
                type="number"
                value={formData.age}
                onChange={handleInputChange}
                error={errors.age}
                placeholder="Enter your age"
                required
                min="1"
                max="120"
              />
            </>
          )}

          <Input
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            error={errors.email}
            placeholder="Enter your email"
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange}
            error={errors.password}
            placeholder={isRegister ? "Create a password (min 6 characters)" : "Enter your password"}
            required
          />

          {isRegister && (
            <div className="form-group">
              <label htmlFor="bio" className="form-label">
                About You (Optional)
              </label>
              <textarea
                id="bio"
                name="bio"
                className="form-textarea"
                placeholder="Tell us a little about yourself and your learning interests..."
                value={formData.bio}
                onChange={handleInputChange}
                rows="3"
              />
            </div>
          )}

          <Button type="submit" variant="primary" fullWidth loading={loading}>
            {isRegister ? 'Create Account' : 'Login'}
          </Button>
        </form>

        <div className="auth-footer">
          <p>
            {isRegister ? (
              <>Already have an account? <Link to="/login">Login</Link></>
            ) : (
              <>Don't have an account? <Link to="/register">Sign up</Link></>
            )}
          </p>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;

