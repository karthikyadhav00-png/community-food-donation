import React, { useState, useEffect } from 'react';
import { adminAPI } from '../utils/api';
import { toast } from 'react-toastify';

function OrganizationVerification() {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingOrgId, setLoadingOrgId] = useState(null);

  useEffect(() => {
    loadOrganizations();
  }, []);

  const loadOrganizations = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAllOrganizations({ verified: 'false' });
      setOrganizations(res.data.data || []);
    } catch (error) {
      toast.error('Failed to load organizations');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (orgId) => {
    setLoadingOrgId(orgId);
    try {
      await adminAPI.verifyOrganization(orgId);
      toast.success('Organization verified successfully');
      loadOrganizations();
    } catch (error) {
      toast.error('Failed to verify organization');
    } finally {
      setLoadingOrgId(null);
    }
  };

  const handleReject = async (orgId) => {
    const reason = prompt('Enter reason for rejection:');
    if (reason) {
      setLoadingOrgId(orgId);
      try {
        await adminAPI.rejectOrganization(orgId, { reason });
        toast.success('Organization rejection sent');
        loadOrganizations();
      } catch (error) {
        toast.error('Failed to reject organization');
      } finally {
        setLoadingOrgId(null);
      }
    }
  };

  return (
    <div className="dashboard">
      <h1>Organization Verification</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="card">
          <div className="card-body">
            {organizations.length === 0 ? (
              <div className="text-center">
                <h3>No pending verifications</h3>
                <p>All organizations have been verified.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Organization</th>
                      <th>Phone</th>
                      <th>Address</th>
                      <th>Type</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {organizations.map(org => (
                      <tr key={org._id}>
                        <td>{org.organizationName}</td>
                        <td>{org.phone}</td>
                        <td>{org.address?.substring(0, 30)}...</td>
                        <td>{org.type}</td>
                        <td>{new Date(org.createdAt).toLocaleDateString()}</td>
                        <td>
                          <button
                            className="btn btn-small"
                            style={{ marginRight: '10px' }}
                            onClick={() => handleVerify(org._id)}
                            disabled={loadingOrgId === org._id}
                          >
                            {loadingOrgId === org._id ? 'Verifying...' : 'Verify'}
                          </button>
                          <button
                            className="btn btn-small"
                            style={{ marginRight: '10px' }}
                            onClick={() => handleReject(org._id)}
                            disabled={loadingOrgId === org._id}
                          >
                            {loadingOrgId === org._id ? 'Rejecting...' : 'Reject'}
                          </button>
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

export default OrganizationVerification;