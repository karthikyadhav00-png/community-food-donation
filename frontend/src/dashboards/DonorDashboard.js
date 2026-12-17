import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { donationAPI } from '../utils/api';
import { toast } from 'react-toastify';

function DonorDashboard() {
  const [stats, setStats] = useState({
    totalDonations: 0,
    availableDonations: 0,
    pendingRequests: 0,
    completedDonations: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await donationAPI.getMyDonations();
      const donations = res.data.data || [];

      setStats({
        totalDonations: donations.length,
        availableDonations: donations.filter(d => d.status === 'Available').length,
        pendingRequests: donations.filter(d => d.status === 'Requested').length,
        completedDonations: donations.filter(d => d.status === 'Completed').length
      });
    } catch (error) {
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { title: 'Publish Donation', url: '/donor/donations/new', icon: '📦' },
    { title: 'View Requests', url: '/donor/requests', icon: '📬' },
    { title: 'Donation History', url: '/donor/history', icon: '📚' }
  ];

  return (
    <div className="dashboard">
      <h1>Donor Dashboard</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="stats-grid">
            <StatCard
              title="Total Donations"
              value={stats.totalDonations}
              icon="🍽️"
              color="green"
            />
            <StatCard
              title="Available Donations"
              value={stats.availableDonations}
              icon="✅"
              color="blue"
            />
            <StatCard
              title="Pending Requests"
              value={stats.pendingRequests}
              icon="⏳"
              color="yellow"
            />
            <StatCard
              title="Completed Donations"
              value={stats.completedDonations}
              icon="🏆"
              color="purple"
            />
          </div>

          {/* Quick Actions */}
          <section className="section">
            <h2>Quick Actions</h2>
            <div className="actions-grid">
              {quickActions.map((action) => (
                <Link key={action.title} to={action.url} className="action-card">
                  <span className="action-icon">{action.icon}</span>
                  <span className="action-title">{action.title}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Recent Activity */}
          <section className="section">
            <h2>Recent Activity</h2>
            <div className="card">
              <div className="card-body">
                <p>Your donations help reduce food waste in our community.</p>
                {stats.pendingRequests > 0 && (
                  <p className="alert alert-warning">
                    ⚠️ You have {stats.pendingRequests} pending request{stats.pendingRequests > 1 ? 's' : ''} to respond to.
                  </p>
                )}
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
        <p className="stat-value">{value}</p>
      </div>
    </div>
  );
}

export default DonorDashboard;