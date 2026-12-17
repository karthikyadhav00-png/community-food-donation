import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'donor',
    name: '',
    phone: '',
    organization: '',
    organizationName: '',
    address: '',
    type: 'charity'
  });

  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userData = {
        email: formData.email,
        password: formData.password,
        role: formData.role,
        ...(formData.role === 'donor' && {
          name: formData.name,
          phone: formData.phone,
          organization: formData.organization
        }),
        ...(formData.role === 'recipient' && {
          organizationName: formData.organizationName,
          phone: formData.phone,
          address: formData.address,
          type: formData.type
        })
      };

      await register(userData);
      toast.success('Registration successful!');

      // Redirect to appropriate dashboard
      if (formData.role === 'donor') {
        navigate('/donor');
      } else if (formData.role === 'recipient') {
        navigate('/recipient');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Register - Community Food Donation Platform</h2>
        <p className="auth-subtitle">Join our community to reduce food waste</p>

        <div className="role-selector">
          <label>Register as:</label>
          <div className="role-options">
            <button
              type="button"
              className={`role-option ${formData.role === 'donor' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, role: 'donor' })}
            >
              <span className="role-icon">🏢</span>
              <span>Donor</span>
            </button>
            <button
              type="button"
              className={`role-option ${formData.role === 'recipient' ? 'active' : ''}`}
              onClick={() => setFormData({ ...formData, role: 'recipient' })}
            >
              <span className="role-icon">❤️</span>
              <span>Recipient</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="enter@email.com"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              required
              minLength={6}
              className="form-input"
            />
          </div>

          {formData.role === 'donor' && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 234 567 8900"
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="organization">Organization (optional)</label>
                <input
                  type="text"
                  id="organization"
                  name="organization"
                  value={formData.organization}
                  onChange={handleChange}
                  placeholder="Restaurant, Store, etc."
                  className="form-input"
                />
              </div>
            </>
          )}

          {formData.role === 'recipient' && (
            <>
              <div className="form-group">
                <label htmlFor="organizationName">Organization Name</label>
                <input
                  type="text"
                  id="organizationName"
                  name="organizationName"
                  value={formData.organizationName}
                  onChange={handleChange}
                  placeholder="Nonprofit name"
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 234 567 8900"
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Full address"
                  required
                  rows={3}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="type">Organization Type</label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="charity">Charity</option>
                  <option value="nonprofit">Nonprofit</option>
                  <option value="soup_kitchen">Soup Kitchen</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;