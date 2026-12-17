import React, { useState, useEffect } from 'react';
import { requestAPI } from '../utils/api';
import { toast } from 'react-toastify';

function DonationRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const res = await requestAPI.getReceivedRequests();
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

  const handleApprove = async (requestId) => {
    setActionLoading(prev => ({ ...prev, [requestId]: true }));
    try {
      await requestAPI.approve(requestId);
      toast.success('Request approved!');
      loadRequests();
    } catch (error) {
      toast.error('Failed to approve request');
    } finally {
      setActionLoading(prev => ({ ...prev, [requestId]: false }));
    }
  };

  const handleReject = async (requestId) => {
    setActionLoading(prev => ({ ...prev, [requestId]: true }));
    try {
      await requestAPI.reject(requestId, { message: 'Not able to accept this request' });
      toast.success('Request rejected!');
      loadRequests();
    } catch (error) {
      toast.error('Failed to reject request');
    } finally {
      setActionLoading(prev => ({ ...prev, [requestId]: false }));
    }
  };

  return (
    <div className="dashboard">
      <h1>Donation Requests</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="donations-grid">
          {requests.length === 0 ? (
            <div className="card">
              <div className="card-body text-center">
                <h3>No requests received</h3>
                <p>Organizations will contact you when they request your donations.</p>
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
                      <div className="detail-label">Requested By</div>
                      <div className="detail-value">
                        {request.requester?.organizationName || 'Recipient Organization'}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Requested Quantity</div>
                      <div className="detail-value">
                        {request.requestedQuantity} {request.request?.unit}
                      </div>
                    </div>
                    <div className="detail-item">
                      <div className="detail-label">Category</div>
                      <div className="detail-value">
                        {request.request?.category?.name}
                      </div>
                    </div>
                    {request.requesterMessage && (
                      <div className="detail-item">
                        <div className="detail-label">Requester Message</div>
                        <div className="detail-value">{request.requesterMessage}</div>
                      </div>
                    )}
                  </div>
                </div>

                {request.status === 'Pending' && (
                  <div className="card-footer">
                    <div className="donation-actions">
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={() => handleReject(request._id)}
                        disabled={actionLoading[request._id]}
                      >
                        {actionLoading[request._id] ? 'Rejecting...' : 'Reject'}
                      </button>
                      <button
                        className="btn btn-primary btn-small"
                        onClick={() => handleApprove(request._id)}
                        disabled={actionLoading[request._id]}
                      >
                        {actionLoading[request._id] ? 'Approving...' : 'Approve'}
                      </button>
                    </div>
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

export default DonationRequests;