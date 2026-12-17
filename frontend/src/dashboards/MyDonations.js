import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { donationAPI, categoryAPI } from '../utils/api';
import { toast } from 'react-toastify';

function MyDonations() {
  const [donations, setDonations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [donationsRes, categoriesRes] = await Promise.all([
        donationAPI.getMyDonations(),
        categoryAPI.getAll()
      ]);

      setDonations(donationsRes.data.data || []);
      setCategories(categoriesRes.data.data || []);
    } catch (error) {
      toast.error('Failed to load donations');
    } finally {
      setLoading(false);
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

  const getCategoryIcon = (categoryName) => {
    const icons = {
      'Cooked Food': '🍲',
      'Fruits': '🍎',
      'Vegetables': '🥬',
      'Packaged Food': '🥫',
      'Bakery Items': '🍞',
      'Dairy Products': '🧀',
      'Groceries': '🛒',
      'Other Edible Food': '🍽️'
    };
    return icons[categoryName] || '🍽️';
  };

  const filteredDonations = filterStatus === 'all'
    ? donations
    : donations.filter(d => d.status === filterStatus);

  return (
    <div className="dashboard">
      <h1>My Donations</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {/* Status Filter */}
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
              className={`status-filter ${filterStatus === 'Approved' ? 'active' : ''}`}
              onClick={() => setFilterStatus('Approved')}
            >
              Approved
            </button>
            <button
              className={`status-filter ${filterStatus === 'Completed' ? 'active' : ''}`}
              onClick={() => setFilterStatus('Completed')}
            >
              Completed
            </button>
          </div>

          {/* Donations List */}
          {filteredDonations.length === 0 ? (
            <div className="card">
              <div className="card-body text-center">
                <h3>No donations found</h3>
                <p>Start donating food to help your community!</p>
                <Link to="/donor/donations/new" className="btn btn-primary">
                  Publish New Donation
                </Link>
              </div>
            </div>
          ) : (
            <div className="donations-grid">
              {filteredDonations.map(donation => (
                <div key={donation._id} className="card donation-card">
                  <div className="card-header">
                    <div>
                      <h3 className="donation-title">{donation.foodName}</h3>
                      <span className={`status-badge ${getStatusBadge(donation.status)}`}>
                        {donation.status}
                      </span>
                    </div>
                    <Link to={`/donor/donations/${donation._id}`} className="btn btn-outline btn-small">
                      View
                    </Link>
                  </div>

                  <div className="card-body">
                    <div className="donation-category">
                      <span className="category-icon">{getCategoryIcon(donation.category?.name)}</span>
                      {donation.category?.name || 'Food'}
                    </div>

                    <div className="donation-details">
                      <div className="detail-item">
                        <div className="detail-label">Quantity</div>
                        <div className="detail-value">
                          {donation.quantity} {donation.unit}
                        </div>
                      </div>
                      <div className="detail-item">
                        <div className="detail-label">Pickup Location</div>
                        <div className="detail-value">{donation.pickupLocation?.address || 'Location'}
                        </div>
                      </div>
                      <div className="detail-item">
                        <div className="detail-label">Available</div>
                        <div className="detail-value">
                          {new Date(donation.availableFrom).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="detail-item">
                        <div className="detail-label">Expires</div>
                        <div className="detail-value">
                          {new Date(donation.expiryDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {donation.totalRequests > 0 && (
                    <div className="card-footer">
                      <span>{donation.totalRequests} request{donation.totalRequests > 1 ? 's' : ''} received</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MyDonations;