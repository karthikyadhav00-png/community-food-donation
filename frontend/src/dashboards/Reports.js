import React, { useState, useEffect } from 'react';
import { adminAPI } from '../utils/api';
import { toast } from 'react-toastify';

function Reports() {
  const [reportData, setReportData] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    loadReports();
    loadMonthlyStats();
  }, [year]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getReports();
      setReportData(res.data.data.donations || []);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const loadMonthlyStats = async () => {
    try {
      const res = await adminAPI.getMonthlyStats({ year });
      setMonthlyStats(res.data.data || []);
    } catch (error) {
      console.error('Failed to load monthly stats');
    }
  };

  const totalQuantity = reportData.reduce((sum, item) => sum + (item.quantityTransferred || 0), 0);
  const totalDonations = reportData.length;

  return (
    <div className="dashboard">
      <h1>Reports</h1>

      <div className="card">
        <div className="card-body">
          <h3>Year: {year}</h3>
          <input
            type="number"
            min="2020"
            max={new Date().getFullYear()}
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="form-input"
            style={{ width: '100px' }}
          />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="stats-grid">
        <StatCard title="Total Donations" value={totalDonations} icon="🍽️" />
        <StatCard title="Food Redistributed" value={totalQuantity} icon="❤️" />
        <StatCard title="Year Started" value="2024" icon="📅" />
      </div>

      {/* Monthly Stats */}
      <section className="section">
        <h2>Monthly Statistics ({year})</h2>
        {monthlyStats.length === 0 ? (
          <div className="card">
            <div className="card-body text-center">
              <p>No data available for {year}</p>
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="card-body">
              <table className="table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Donations</th>
                    <th>Quantity (kg/pieces)</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyStats.map(stat => (
                    <tr key={stat._id}>
                      <td>{stat._id}</td>
                      <td>{stat.donations}</td>
                      <td>{stat.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Download Button */}
      <section className="section">
        <button className="btn btn-primary">
          📥 Download Report (PDF)
        </button>
      </section>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="stat-card green">
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <h3 className="stat-title">{title}</h3>
        <p className="stat-value">{typeof value === 'number' ? value.toLocaleString() : value}</p>
      </div>
    </div>
  );
}

export default Reports;