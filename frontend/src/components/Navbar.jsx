/**
 * Navbar Component
 * Navigation bar with auth controls
 */

import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks';
import Button from './Button.jsx';
import './Navbar.css';

/**
 * Navbar component
 */
const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isRoleSelectionPage = location.pathname === '/role-selection';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="navbar-title">Xplore</span>
        </Link>

        <div className="navbar-menu">
          {isAuthenticated && (
            <>
              <span className="navbar-user">
                👤 {user?.name || 'User'}
                {user?.role && (
                  <span className="navbar-role">
                    ({user.role})
                  </span>
                )}
              </span>
              {!isRoleSelectionPage && (
                <Button variant="secondary" size="small" onClick={() => navigate('/role-selection')}>
                  Change Role
                </Button>
              )}
              <Button variant="ghost" size="small" onClick={handleLogout}>
                Logout
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

