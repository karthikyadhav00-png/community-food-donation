import React, { useState, useEffect } from 'react';
import { donationAPI } from '../utils/api';
import { toast } from 'react-toastify';

function DonationHistory() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await donationAPI.getMyDonations();
      // Filter for completed and collected donations
      const history = (res.data.data || []).filter(d =>
        d.status === 'Completed' || d.status === 'Collected'
      );
      setDonations(history);
    } catch (error) {
      toast.error('Failed to load donation history');
    } finally {
      setLoading(false);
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

  return (
    <div className="dashboard">
      <h1>Donation History</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="donations-grid">
          {donations.length === 0 ? (
            <div className="card">
              <div className="card-body text-center">
                <h3>No completed donations yet</h3>
                <p>Your donation history will appear here after you complete donations.</p>
              </div>
            </div>
          ) : (
            donations.map(donation => (
              <div key={donation._id} className="card donation-card">
                <div className="card-header">
                  <div>
                    <h3 className="donation-title">{donation.foodName}</h3>
                    <span className={`status-badge ${donation.status === 'Completed' ? 'completed' : 'collected'}`}>
                      {donation.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="donation-details">
                    <div className="detail-item">
                      <div className="detail-label">Category</div>
                      <div className="detail-value">
                        <span className="category-icon">{getCategoryIcon(donation.category?.name)}</span>
                        {donation.category?.name}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Quantity Donated</div>
                      <div className="detail-value">
                        {donation.quantity} {donation.unit}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Donation Date</div>
                      <div className="detail-value">
                        {new Date(donation.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Meal Count</div>
                      <div className="detail-value">
                        {Math.round(donation.quantity)} meals helped
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default DonationHistory;