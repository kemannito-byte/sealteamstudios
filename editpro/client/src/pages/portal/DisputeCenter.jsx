import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import '../../styles/PaymentDashboard.css';

const DisputeCenter = () => {
  const { user } = useAuth();
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('open');
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRaiseModal, setShowRaiseModal] = useState(false);
  const [raiseForm, setRaiseForm] = useState({
    paymentId: '',
    reason: '',
    description: '',
  });
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetchDisputes();
    if (user?.role === 'client') {
      fetchPayments();
    }
  }, [filter]);

  const fetchDisputes = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/disputes/user/my-disputes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      const filtered = filter === 'all' 
        ? response.data 
        : response.data.filter(d => d.status === filter);
      
      setDisputes(filtered);
    } catch (error) {
      console.error('Error fetching disputes:', error);
      alert('Failed to load disputes');
    } finally {
      setLoading(false);
    }
  };

  const fetchPayments = async () => {
    try {
      const response = await axios.get('/api/payments/client/history', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setPayments(response.data.filter(p => p.status === 'held-escrow' || p.status === 'paid'));
    } catch (error) {
      console.error('Error fetching payments:', error);
    }
  };

  const handleRaiseDispute = async (e) => {
    e.preventDefault();

    if (!raiseForm.paymentId || !raiseForm.reason || !raiseForm.description) {
      alert('Please fill in all fields');
      return;
    }

    try {
      await axios.post(
        '/api/disputes/raise',
        raiseForm,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );

      alert('Dispute raised successfully. Admin will review soon.');
      setShowRaiseModal(false);
      setRaiseForm({ paymentId: '', reason: '', description: '' });
      fetchDisputes();
    } catch (error) {
      console.error('Error raising dispute:', error);
      alert(error.response?.data?.message || 'Failed to raise dispute');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      open: '#FF9800',
      'under-review': '#2196F3',
      resolved: '#4CAF50',
      escalated: '#F44336',
    };
    return colors[status] || '#666';
  };

  const getResolutionColor = (resolution) => {
    const colors = {
      refund: '#4CAF50',
      'partial-refund': '#FF9800',
      reversal: '#2196F3',
      'approved-release': '#8BC34A',
      denied: '#F44336',
    };
    return colors[resolution] || '#666';
  };

  if (loading) {
    return <div className="payment-dashboard loading">Loading disputes...</div>;
  }

  return (
    <div className="dispute-center">
      <div className="payment-header">
        <h1>⚖️ Dispute Resolution Center</h1>
        <p>Manage your payment disputes and resolutions</p>
      </div>

      {/* Stats */}
      <div className="dispute-stats">
        <div className="stat-card">
          <h4>Open</h4>
          <p className="stat-number">
            {disputes.filter(d => d.status === 'open').length}
          </p>
        </div>
        <div className="stat-card">
          <h4>Under Review</h4>
          <p className="stat-number">
            {disputes.filter(d => d.status === 'under-review').length}
          </p>
        </div>
        <div className="stat-card">
          <h4>Resolved</h4>
          <p className="stat-number">
            {disputes.filter(d => d.status === 'resolved').length}
          </p>
        </div>
      </div>

      {/* Action Button */}
      {user?.role === 'client' && (
        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
          <button
            className="btn btn-primary"
            onClick={() => setShowRaiseModal(true)}
          >
            + Raise New Dispute
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="payment-filters">
        {['open', 'under-review', 'resolved', 'all'].map((status) => (
          <button
            key={status}
            className={`filter-btn ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status.replace('-', ' ').toUpperCase()}
          </button>
        ))}
      </div>

      {/* Disputes List */}
      <div className="disputes-list">
        {disputes.length === 0 ? (
          <div className="empty-state">
            <p>No disputes found</p>
          </div>
        ) : (
          disputes.map((dispute) => (
            <div key={dispute._id} className="dispute-card">
              <div className="dispute-header">
                <div className="dispute-info">
                  <h3>{dispute.reason.replace(/(-|_)/g, ' ').toUpperCase()}</h3>
                  <p className="dispute-project">
                    Project: {dispute.project?.title || 'Unknown'}
                  </p>
                  <p className="dispute-amount">
                    Amount: ${dispute.payment?.amount} {dispute.payment?.currency}
                  </p>
                </div>
                <div className="dispute-meta">
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(dispute.status) }}
                  >
                    {dispute.status.replace('-', ' ')}
                  </span>
                  <p className="dispute-date">
                    Raised: {new Date(dispute.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="dispute-content">
                <p className="dispute-description">{dispute.description}</p>
              </div>

              {/* Raised By Info */}
              <div className="raised-by-info">
                <strong>Raised by:</strong> {dispute.raisedBy?.name} ({dispute.raisedByRole})
              </div>

              {/* Timeline */}
              {dispute.timeline && dispute.timeline.length > 0 && (
                <div className="dispute-timeline">
                  <strong>History:</strong>
                  <ul>
                    {dispute.timeline.map((event, idx) => (
                      <li key={idx}>
                        <strong>{event.event}</strong>
                        <p>{event.note}</p>
                        <small>{new Date(event.createdAt).toLocaleString()}</small>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Resolution Info */}
              {dispute.status === 'resolved' && (
                <div className="resolution-info">
                  <h4>Resolution</h4>
                  <p>
                    <strong>Type:</strong>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getResolutionColor(dispute.resolution) }}
                    >
                      {dispute.resolution?.replace('-', ' ').toUpperCase()}
                    </span>
                  </p>
                  {dispute.refundAmount && (
                    <p>
                      <strong>Refund Amount:</strong> ${dispute.refundAmount}
                    </p>
                  )}
                  {dispute.resolutionNotes && (
                    <p>
                      <strong>Notes:</strong> {dispute.resolutionNotes}
                    </p>
                  )}
                  {dispute.resolvedAt && (
                    <p>
                      <strong>Resolved:</strong>{' '}
                      {new Date(dispute.resolvedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}

              {/* Action Button */}
              <div style={{ marginTop: '15px', textAlign: 'center' }}>
                <button
                  className="btn btn-secondary btn-small"
                  onClick={() => {
                    setSelectedDispute(dispute);
                    setShowDetailModal(true);
                  }}
                >
                  View Details
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedDispute && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Dispute Details</h2>
            <div className="modal-content">
              <div className="detail-section">
                <h4>Dispute Information</h4>
                <div className="detail-row">
                  <strong>ID:</strong>
                  <code>{selectedDispute._id}</code>
                </div>
                <div className="detail-row">
                  <strong>Reason:</strong>
                  <p>{selectedDispute.reason}</p>
                </div>
                <div className="detail-row">
                  <strong>Status:</strong>
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(selectedDispute.status) }}
                  >
                    {selectedDispute.status}
                  </span>
                </div>
                <div className="detail-row">
                  <strong>Description:</strong>
                  <p>{selectedDispute.description}</p>
                </div>
              </div>

              {selectedDispute.evidence && selectedDispute.evidence.length > 0 && (
                <div className="detail-section">
                  <h4>Evidence Files</h4>
                  <ul>
                    {selectedDispute.evidence.map((file, idx) => (
                      <li key={idx}>
                        <a href={file} target="_blank" rel="noreferrer">
                          Evidence File {idx + 1}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedDispute.timeline && selectedDispute.timeline.length > 0 && (
                <div className="detail-section">
                  <h4>Timeline</h4>
                  {selectedDispute.timeline.map((event, idx) => (
                    <div key={idx} className="timeline-entry">
                      <strong>{event.event}</strong>
                      <p>{event.note}</p>
                      <small>{new Date(event.createdAt).toLocaleString()}</small>
                    </div>
                  ))}
                </div>
              )}

              <div className="modal-actions">
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setShowDetailModal(false);
                    setSelectedDispute(null);
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Raise Dispute Modal */}
      {showRaiseModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Raise New Dispute</h2>
            <form onSubmit={handleRaiseDispute}>
              <div className="form-group">
                <label>Select Payment *</label>
                <select
                  value={raiseForm.paymentId}
                  onChange={(e) =>
                    setRaiseForm({ ...raiseForm, paymentId: e.target.value })
                  }
                  required
                >
                  <option value="">-- Select Payment --</option>
                  {payments.map((payment) => (
                    <option key={payment._id} value={payment._id}>
                      {payment.metadata?.projectTitle} - ${payment.amount} (
                      {payment.metadata?.taskerName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Reason *</label>
                <select
                  value={raiseForm.reason}
                  onChange={(e) =>
                    setRaiseForm({ ...raiseForm, reason: e.target.value })
                  }
                  required
                >
                  <option value="">-- Select Reason --</option>
                  <option value="work-not-completed">Work Not Completed</option>
                  <option value="poor-quality">Poor Quality</option>
                  <option value="payment-not-received">Payment Not Received</option>
                  <option value="unauthorized-charge">Unauthorized Charge</option>
                  <option value="billing-error">Billing Error</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  value={raiseForm.description}
                  onChange={(e) =>
                    setRaiseForm({ ...raiseForm, description: e.target.value })
                  }
                  placeholder="Describe the issue in detail..."
                  rows="5"
                  required
                />
              </div>

              <p className="help-text">
                ℹ️ You can attach evidence files after the dispute is created.
              </p>

              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  Raise Dispute
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowRaiseModal(false);
                    setRaiseForm({ paymentId: '', reason: '', description: '' });
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DisputeCenter;
