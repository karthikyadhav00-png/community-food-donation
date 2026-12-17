import React, { useState, useEffect } from 'react';
import { requestAPI } from '../utils/api';
import { toast } from 'react-toastify';

function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const res = await requestAPI.getMyRequests();
      setRequests(res.data.data || []);
    } catch (error) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      Pending: 'requested',
      Approved: 'approved',
      Rejected: 'rejected',
      'Pickup Scheduled': 'pickup-scheduled',
      Collected: 'collected',
      Completed: 'completed',
      Cancelled: 'cancelled'
    };
    return statusMap[status] || 'requested';
  };

  const handleSchedulePickup = () => {
    toast.info('Pickup scheduling feature coming soon!');
  };

  return (
    <div className="dashboard">
      <h1>My Requests</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="donations-grid">
          {requests.length === 0 ? (
            <div className="card">
              <div className="card-body text-center">
                <h3>No requests submitted yet</h3>
                <p>Search available donations and request food for your organization.</p>
              </div>
            </div>
          ) : (
            requests.map(request => (
              <div key={request._id} className="card donation-card">
                <div className="card-header">
                  <div>
                    <h3 className="donation-title">{request.request?.foodName}</h3>
                    <span className={`status-badge ${getStatusBadge(request.status)}`}>
                      {request.status}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="donation-details">
                    <div className="detail-item">
                      <div className="detail-label">Category</div>
                      <div className="detail-value">
                        {request.request?.category?.name}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Requested Quantity</div>
                      <div className="detail-value">
                        {request.requestedQuantity} {request.request?.unit}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Donor</div>
                      <div className="detail-value">
                        {request.request?.donor?.name || 'Donor'}
                      </div>
                    </div>
                    {request.pickupScheduledAt && (
                      <div className="detail-item">
                        <div className="detail-label">Scheduled Pickup</div>
                        <div className="detail-value">
                          {new Date(request.pickupScheduledAt).toLocaleString()}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {'pickupScheduledAt' in request && request.status === 'Pickup Scheduled' && (
                  <div className="card-footer">
                    <button
                      className="btn btn-primary btn-small"
                      onClick={handleSchedulePickup}
                    >
                      Confirm Pickup
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default MyRequests;