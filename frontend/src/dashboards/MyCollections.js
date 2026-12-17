import React, { useState, useEffect } from 'react';
import { donationAPI } from '../utils/api';
import { toast } from 'react-toastify';

function MyCollections() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    try {
      const res = await donationAPI.getMyDonations();
      // Filter for collected donations
      const collected = (res.data.data || []).filter(d =>
        d.status === 'Collected' || d.status === 'Completed'
      );
      setCollections(collected);
    } catch (error) {
      toast.error('Failed to load collections');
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
      <h1>Collection History</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="donations-grid">
          {collections.length === 0 ? (
            <div className="card">
              <div className="card-body text-center">
                <h3>No completed collections</h3>
                <p>Your successfully collected donations will appear here.</p>
              </div>
            </div>
          ) : (
            collections.map(collection => (
              <div key={collection._id} className="card donation-card">
                <div className="card-header">
                  <div>
                    <h3 className="donation-title">{collection.foodName}</h3>
                    <span className="status-badge completed">{collection.status}</span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="donation-details">
                    <div className="detail-item">
                      <div className="detail-label">Category</div>
                      <div className="detail-value">
                        <span className="category-icon">{getCategoryIcon(collection.category?.name)}</span>
                        {collection.category?.name}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Quantity Collected</div>
                      <div className="detail-value">
                        {collection.quantity} {collection.unit}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Donation Date</div>
                      <div className="detail-value">
                        {new Date(collection.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Impact</div>
                      <div className="detail-value">
                        {Math.round(collection.quantity)} meals provided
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

export default MyCollections;