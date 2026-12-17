import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Sidebar() {
  const location = useLocation();
  const userRole = localStorage.getItem('userRole');

  const isActive = (path) => location.pathname === path;

  if (!localStorage.getItem('token')) {
    return null;
  }

  const sidebarLinks = [];

  if (userRole === 'donor') {
    sidebarLinks.push(
      { path: '/donor', label: 'Dashboard', icon: '🏠' },
      { path: '/donor/donations', label: 'My Donations', icon: '🍽️' },
      { path: '/donor/requests', label: 'Requests', icon: '📬' },
      { path: '/donor/history', label: 'History', icon: '📋' }
    );
  }

  if (userRole === 'recipient') {
    sidebarLinks.push(
      { path: '/recipient', label: 'Dashboard', icon: '🏠' },
      { path: '/recipient/available', label: 'Available Food', icon: '🍎' },
      { path: '/recipient/requests', label: 'My Requests', icon: '📋' },
      { path: '/recipient/collections', label: 'Collections', icon: '✅' }
    );
  }

  if (userRole === 'admin') {
    sidebarLinks.push(
      { path: '/admin', label: 'Dashboard', icon: '🏠' },
      { path: '/admin/users', label: 'User Management', icon: '👥' },
      { path: '/admin/organizations', label: 'Organization Verification', icon: '📋' },
      { path: '/admin/donations', label: 'Donation Management', icon: '🍽️' },
      { path: '/admin/reports', label: 'Reports', icon: '📊' }
    );
  }

  if (sidebarLinks.length === 0) {
    return null;
  }

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {sidebarLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`sidebar-link ${isActive(link.path) ? 'active' : ''}`}
          >
            <span className="sidebar-icon">{link.icon}</span>
            <span className="sidebar-label">{link.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;