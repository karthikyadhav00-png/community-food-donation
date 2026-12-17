import React, { useState, useEffect } from 'react';
import { donationAPI, categoryAPI, requestAPI } from '../utils/api';
import { toast } from 'react-toastify';

function AvailableDonations() {
  const [donations, setDonations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [requestedQuantity, setRequestedQuantity] = useState(1);
  const [requestMessage, setRequestMessage] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [donationsRes, categoriesRes] = await Promise.all([
        donationAPI.getAll({ status: 'Available' }),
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

  const handleRequest = async () => {
    try {
      await requestAPI.createRequest({
        donation: selectedDonation._id,
        requestedQuantity,
        requesterMessage: requestMessage
      });
      toast.success('Request submitted successfully!');
      setRequestModalOpen(false);
      setRequestedQuantity(1);
      setRequestMessage('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    }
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

  const filteredDonations = selectedCategory
    ? donations.filter(d => d.category?._id === selectedCategory)
    : donations;

  return (
    <div className="dashboard">
      <h1>Available Food Donations</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {/* Category Filter */}
          <div className="card">
            <div className="card-body">
              <select
                className="form-input"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Donations Grid */}
          {filteredDonations.length === 0 ? (
            <div className="card">
              <div className="card-body text-center">
                <h3>No available donations</h3>
                <p>Check back later for new donations from our generous donors.</p>
              </div>
            </div>
          ) : (
            <div className="donations-grid">
              {filteredDonations.map(donation => (
                <div key={donation._id} className="card donation-card">
                  <div className="card-header">
                    <div>
                      <h3 className="donation-title">{donation.foodName}</h3>
                      <span className="status-badge available">{donation.status}</span>
                    </div>
                  </div>

                  <div className="card-body">
                    <div className="donation-category">
                      <span className="category-icon">{getCategoryIcon(donation.category?.name)}</span>
                      {donation.category?.name}
                    </div>

                    <div className="donation-details">
                      <div className="detail-item">
                        <div className="detail-label">Quantity</div>
                        <div className="detail-value">
                          {donation.quantity} {donation.unit}
                        </div>
                      </div>
                      <div className="detail-item">
                        <div className="detail-label">Donor</div>
                        <div className="detail-value">
                          {donation.donor?.name || 'Anonymous'}
                        </div>
                      </div>
                      <div className="detail-item">
                        <div className="detail-label">Available From</div>
                        <div className="detail-value">
                          {new Date(donation.availableFrom).toLocaleString()}
                        </div>
                      </div>
                      <div className="detail-item">
                        <div className="detail-label">Expires</div>
                        <div className="detail-value">
                          {new Date(donation.expiryDate).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {donation.description && (
                      <div className="detail-item">
                        <div className="detail-label">Description</div>
                        <div className="detail-value">{donation.description}</div>
                      </div>
                    )}
                  </div>

                  <div className="card-footer">
                    <button
                      className="btn btn-primary btn-small"
                      onClick={() => {
                        setSelectedDonation(donation);
                        setRequestModalOpen(true);
                      }}
                    >
                      Request This Donation
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Request Modal */}
      {requestModalOpen && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Request Donation</h2>
              <button className="modal-close" onClick={() => setRequestModalOpen(false)}>✕</button>
            </div>
            <div className="card-body">
              <p><strong>Food:</strong> {selectedDonation?.foodName}</p>
              <p><strong>Available: </strong>{selectedDonation?.quantity} {selectedDonation?.unit}</p>

              <div className="form-group">
                <label htmlFor="quantity">Requested Quantity</label>
                <input
                  type="number"
                  id="quantity"
                  min="1"
                  max={selectedDonation?.quantity || 999}
                  value={requestedQuantity}
                  onChange={(e) => setRequestedQuantity(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Message to Donor (optional)</label>
                <textarea
                  id="message"
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                  className="form-textarea"
                  placeholder="Add any special notes..."
                />
              </div>

              <div className="donation-actions">
                <button
                  className="btn btn-secondary btn-small"
                  onClick={() => setRequestModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary btn-small"
                  onClick={handleRequest}
                >
                  Submit Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AvailableDonations;