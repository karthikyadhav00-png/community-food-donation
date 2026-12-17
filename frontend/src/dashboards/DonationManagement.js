import React, { useState, useEffect } from 'react';
import { adminAPI } from '../utils/api';
import { toast } from 'react-toastify';

function DonationManagement() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    loadDonations();
  }, [filterStatus]);

  const loadDonations = async () => {
    setLoading(true);
    try {
      let res;
      if (filterStatus === 'all') {
        res = await adminAPI.getAllDonations();
      } else {
        res = await adminAPI.getAllDonations({ status: filterStatus });
      }
      setDonations(res.data.data || []);
    } catch (error) {
      toast.error('Failed to load donations');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (donationId) => {
    if (window.confirm('Are you sure you want to remove this donation?')) {
      setActionLoading(prev => ({ ...prev, [donationId]: true }));
      try {
        await adminAPI.removeDonation(donationId);
        toast.success('Donation removed successfully');
        loadDonations();
      } catch (error) {
        toast.error('Failed to remove donation');
      } finally {
        setActionLoading(prev => ({ ...prev, [donationId]: false }));
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      Available: 'available',
      Requested: 'requested',
      Approved: 'approved',
      'Pickup Scheduled': 'pickup-scheduled',
      Collected: 'collected',
      Completed: 'completed',
      Rejected: 'rejected',
      Expired: 'expired',
      Cancelled: 'cancelled'
    };
    return statusMap[status] || 'available';
  };

  return (
    <div className="dashboard">
      <h1>Donation Management</h1>

      <div className="card">
        <div className="card-body">
          <div className="status-filters">
            <button
              className={`status-filter ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              All ({donations.length})
            </button>
            <button
              className={`status-filter ${filterStatus === 'Available' ? 'active' : ''}`}
              onClick={() => setFilterStatus('Available')}
            >
              Available
            </button>
            <button
              className={`status-filter ${filterStatus === 'Requested' ? 'active' : ''}`}
              onClick={() => setFilterStatus('Requested')}
            >
              Requested
            </button>
            <button
              className={`status-filter ${filterStatus === 'Completed' ? 'active' : ''}`}
              onClick={() => setFilterStatus('Completed')}
            >
              Completed
            </button>
            <button
              className={`status-filter ${filterStatus === 'Expired' ? 'active' : ''}`}
              onClick={() => setFilterStatus('Expired')}
            >
              Expired
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="card">
          <div className="card-body">
            {donations.length === 0 ? (
              <p>No donations found</p>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Food</th>
                      <th>Donor</th>
                      <th>Quantity</th>
                      <th>Status</th>
                      <th>Category</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donations.map(donation => (
                      <tr key={donation._id}>
                        <td>{donation.foodName}</td>
                        <td>{donation.donor?.name || 'Unknown'}</td>
                        <td>{donation.quantity} {donation.unit}</td>
                        <td>
                          <span className={`status-badge ${getStatusBadge(donation.status)}`}>
                            {donation.status}
                          </span>
                        </td>
                        <td>{donation.category?.name}</td>
                        <td>
                          {donation.status !== 'Completed' && donation.status !== 'Cancelled' && (
                            <button
                              className="btn btn-outline btn-small"
                              onClick={() => handleRemove(donation._id)}
                              disabled={actionLoading[donation._id]}
                            >
                              {actionLoading[donation._id] ? 'Removing...' : 'Remove'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DonationManagement;