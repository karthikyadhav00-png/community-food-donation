import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Header() {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('isVerified');
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="container">
        <Link to="/" className="logo">
          🍎 Community Food Donation
        </Link>

        {isAuthenticated && (
          <nav className="nav">
            <Link to="/" className="nav-link">Home</Link>
            {userRole === 'donor' && (
              <>
                <Link to="/donor" className="nav-link">Dashboard</Link>
                <Link to="/donor/donations" className="nav-link">My Donations</Link>
              </>
            )}
            {userRole === 'recipient' && (
              <>
                <Link to="/recipient" className="nav-link">Dashboard</Link>
                <Link to="/recipient/available" className="nav-link">Available Food</Link>
              </>
            )}
            {userRole === 'admin' && (
              <>
                <Link to="/admin" className="nav-link">Dashboard</Link>
                <Link to="/admin/reports" className="nav-link">Reports</Link>
              </>
            )}
            <button onClick={handleLogout} className="btn btn-outline btn-small">Logout</button>
          </nav>
        )}

        {!isAuthenticated && (
          <nav className="nav">
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="btn btn-primary btn-small">Sign Up</Link>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Header;