import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../utils/api';
import { toast } from 'react-toastify';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalDonors: 0,
    totalRecipients: 0,
    totalAdmins: 0,
    totalUsers: 0,
    verifiedOrganizations: 0,
    pendingVerifications: 0,
    totalDonations: 0,
    completedDonations: 0,
    totalRedistributed: 0,
    pendingComplaints: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await adminAPI.getStats();
      setStats(res.data.data || stats);
    } catch (error) {
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Users', value: stats.totalUsers, icon: '👥', color: 'blue' },
    { title: 'Total Donors', value: stats.totalDonors, icon: '🏢', color: 'green' },
    { title: 'Verified Orgs', value: stats.verifiedOrganizations, icon: '✅', color: 'green' },
    { title: 'Pending Verifications', value: stats.pendingVerifications, icon: '⏳', color: 'yellow' },
    { title: 'Total Donations', value: stats.totalDonations, icon: '🍽️', color: 'purple' },
    { title: 'Food Redistributed', value: stats.totalRedistributed, icon: '❤️', color: 'green' },
    { title: 'Completed Donations', value: stats.completedDonations, icon: '🏆', color: 'blue' },
    { title: 'Pending Complaints', value: stats.pendingComplaints, icon: '⚠️', color: 'yellow' }
  ];

  return (
    <div className="dashboard">
      <h1>Admin Dashboard</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="stats-grid">
            {statCards.map((stat) => (
              <StatCard key={stat.title} {...stat} />
            ))}
          </div>

          {/* Quick Actions */}
          <section className="section">
            <h2>Quick Actions</h2>
            <div className="actions-grid">
              <LinkCard
                to="/admin/users"
                title="User Management"
                icon="👥"
                description="View and manage all users"
              />
              <LinkCard
                to="/admin/organizations"
                title="Organization Verification"
                icon="📋"
                description="Verify recipient organizations"
              />
              <LinkCard
                to="/admin/donations"
                title="Donation Management"
                icon="🍽️"
                description="Review all donations"
              />
              <LinkCard
                to="/admin/reports"
                title="Reports"
                icon="📊"
                description="View donation reports"
              />
            </div>
          </section>

          {/* Recent Activity */}
          <section className="section">
            <h2>Platform Overview</h2>
            <div className="card">
              <div className="card-body">
                <p>Food donations help feed communities and reduce food waste.</p>
                <p><strong>Today's Stats:</strong> {stats.totalDonations} total donations, {stats.completedDonations} completed redistributions.</p>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <h3 className="stat-title">{title}</h3>
        <p className="stat-value">{value.toLocaleString()}</p>
      </div>
    </div>
  );
}

function LinkCard({ to, title, icon, description }) {
  return (
    <Link to={to} className="action-card">
      <span className="action-icon">{icon}</span>
      <div>
        <div className="action-title">{title}</div>
        <small className="action-desc">{description}</small>
      </div>
    </Link>
  );
}

export default AdminDashboard;