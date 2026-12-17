import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { donationAPI, requestAPI } from '../utils/api';
import { toast } from 'react-toastify';

function RecipientDashboard() {
  const [stats, setStats] = useState({
    availableFood: 0,
    myRequests: 0,
    approvedRequests: 0,
    upcomingPickups: 0,
    collectionHistory: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [donationsRes, requestsRes] = await Promise.all([
        donationAPI.getAll({ status: 'Available' }),
        requestAPI.getMyRequests()
      ]);

      const requests = requestsRes.data.data || [];
      const donations = donationsRes.data.data || [];

      setStats({
        availableFood: donations.length,
        myRequests: requests.length,
        approvedRequests: requests.filter(r => r.status === 'Approved').length,
        upcomingPickups: requests.filter(r => r.status === 'Pickup Scheduled').length,
        collectionHistory: requests.filter(r => r.status === 'Collected' || r.status === 'Completed').length
      });
    } catch (error) {
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { title: 'Browse Available Food', url: '/recipient/available', icon: '🔍' },
    { title: 'View My Requests', url: '/recipient/requests', icon: '📋' },
    { title: 'Collection History', url: '/recipient/collections', icon: '📚' }
  ];

  return (
    <div className="dashboard">
      <h1>Recipient Dashboard</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="stats-grid">
            <StatCard
              title="Available Food Nearby"
              value={stats.availableFood}
              icon="🍎"
              color="green"
            />
            <StatCard
              title="My Active Requests"
              value={stats.myRequests}
              icon="📬"
              color="blue"
            />
            <StatCard
              title="Approved Requests"
              value={stats.approvedRequests}
              icon="✅"
              color="yellow"
            />
            <StatCard
              title="Upcoming Pickups"
              value={stats.upcomingPickups}
              icon="📅"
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
            <h2>Help Your Community</h2>
            <div className="card">
              <div className="card-body">
                <p>By requesting food donations, you help reduce food waste and feed those in need.</p>
                {stats.upcomingPickups > 0 && (
                  <p className="alert alert-info">
                    📅 You have {stats.upcomingPickups} upcoming pickup{stats.upcomingPickups > 1 ? 's' : ''} scheduled.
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

export default RecipientDashboard;