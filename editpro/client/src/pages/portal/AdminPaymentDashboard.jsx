import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import '../../styles/PaymentDashboard.css';

const AdminPaymentDashboard = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('held-escrow');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [releaseModal, setReleaseModal] = useState(false);
  const [refundModal, setRefundModal] = useState(false);
  const [releaseNotes, setReleaseNotes] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');

  useEffect(() => {
    fetchPayments();
  }, [filter]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/payments/admin/all?status=${filter}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setPayments(response.data);
    } catch (error) {
      console.error('Error fetching payments:', error);
      alert('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  const handleReleasePayment = async () => {
    if (!selectedPayment || !releaseNotes.trim()) {
      alert('Please add approval notes');
      return;
    }

    try {
      const response = await axios.put(
        `/api/payments/${selectedPayment._id}/release`,
        { approvalNotes: releaseNotes },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      alert('Payment released successfully');
      setReleaseModal(false);
      setReleaseNotes('');
      setSelectedPayment(null);
      fetchPayments();
    } catch (error) {
      console.error('Error releasing payment:', error);
      alert('Failed to release payment');
    }
  };

  const handleRefundPayment = async () => {
    if (!selectedPayment || !refundReason.trim()) {
      alert('Please provide refund reason');
      return;
    }

    const amount = refundAmount || selectedPayment.amount;

    try {
      const response = await axios.put(
        `/api/payments/${selectedPayment._id}/refund`,
        { amount, reason: refundReason },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      alert('Refund processed successfully');
      setRefundModal(false);
      setRefundReason('');
      setRefundAmount('');
      setSelectedPayment(null);
      fetchPayments();
    } catch (error) {
      console.error('Error processing refund:', error);
      alert('Failed to process refund');
    }
  };

  const handleHoldPayment = async (paymentId, reason) => {
    try {
      await axios.put(
        `/api/payments/${paymentId}/hold`,
        { reason: reason || 'Admin review pending' },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      alert('Payment placed on hold');
      fetchPayments();
    } catch (error) {
      console.error('Error holding payment:', error);
      alert('Failed to hold payment');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#FFA500',
      paid: '#4CAF50',
      'held-escrow': '#FF9800',
      'in-review': '#2196F3',
      released: '#8BC34A',
      completed: '#009688',
      failed: '#F44336',
      refunded: '#9C27B0',
    };
    return colors[status] || '#666';
  };

  if (loading) {
    return <div className="payment-dashboard loading">Loading payments...</div>;
  }

  return (
    <div className="payment-dashboard admin-dashboard">
      <div className="payment-header">
        <h1>🏛️ Admin Payment Management</h1>
        <p>Review, release, and manage all project payments</p>
      </div>

      {/* Admin Summary Stats */}
      <div className="admin-summary">
        <div className="summary-card">
          <h3>Total In Escrow</h3>
          <p className="amount">
            $
            {payments.reduce((sum, p) => (p.status === 'held-escrow' ? sum + p.amount : sum), 0)}
          </p>
        </div>
        <div className="summary-card">
          <h3>Awaiting Review</h3>
          <p className="amount">{payments.filter((p) => p.status === 'held-escrow').length}</p>
        </div>
        <div className="summary-card">
          <h3>Released This Month</h3>
          <p className="amount">
            $
            {payments
              .filter(
                (p) =>
                  p.status === 'released' &&
                  new Date(p.releasedAt) > new Date(new Date().setDate(1))
              )
              .reduce((sum, p) => sum + p.amount, 0)}
          </p>
        </div>
        <div className="summary-card">
          <h3>Under Dispute</h3>
          <p className="amount">{payments.filter((p) => p.disputeActive).length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="payment-filters">
        {['held-escrow', 'paid', 'in-review', 'released', 'refunded'].map((status) => (
          <button
            key={status}
            className={`filter-btn ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status.replace('-', ' ').toUpperCase()}
          </button>
        ))}
      </div>

      {/* Payments Table */}
      <div className="admin-payments-table">
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Client</th>
              <th>Tasker</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>
                  No payments found
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment._id}>
                  <td>
                    <strong>{payment.metadata?.projectTitle || 'Project'}</strong>
                  </td>
                  <td>{payment.metadata?.clientName || 'Unknown'}</td>
                  <td>{payment.metadata?.taskerName || 'Unassigned'}</td>
                  <td className="amount-col">${payment.amount}</td>
                  <td>{payment.paymentMethod}</td>
                  <td>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(payment.status) }}
                    >
                      {payment.status.replace('-', ' ')}
                    </span>
                  </td>
                  <td className="date-col">{new Date(payment.createdAt).toLocaleDateString()}</td>
                  <td className="actions-col">
                    <button
                      className="btn-small"
                      onClick={() => {
                        setSelectedPayment(payment);
                        setReleaseModal(true);
                      }}
                      disabled={payment.status !== 'held-escrow' && payment.status !== 'paid'}
                    >
                      Release
                    </button>
                    <button
                      className="btn-small danger"
                      onClick={() => {
                        setSelectedPayment(payment);
                        setRefundModal(true);
                      }}
                      disabled={payment.status === 'refunded'}
                    >
                      Refund
                    </button>
                    {payment.disputeActive && (
                      <button className="btn-small warning">View Dispute</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Release Modal */}
      {releaseModal && selectedPayment && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Release Payment</h2>
            <div className="modal-content">
              <p>
                <strong>Project:</strong> {selectedPayment.metadata?.projectTitle}
              </p>
              <p>
                <strong>Amount:</strong> ${selectedPayment.amount}
              </p>
              <p>
                <strong>Tasker:</strong> {selectedPayment.metadata?.taskerName}
              </p>

              <label>Approval Notes:</label>
              <textarea
                value={releaseNotes}
                onChange={(e) => setReleaseNotes(e.target.value)}
                placeholder="Enter your approval notes..."
                rows="4"
              />

              <div className="modal-actions">
                <button className="btn-primary" onClick={handleReleasePayment}>
                  Release Payment
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setReleaseModal(false);
                    setReleaseNotes('');
                    setSelectedPayment(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {refundModal && selectedPayment && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Process Refund</h2>
            <div className="modal-content">
              <p>
                <strong>Project:</strong> {selectedPayment.metadata?.projectTitle}
              </p>
              <p>
                <strong>Original Amount:</strong> ${selectedPayment.amount}
              </p>

              <label>Refund Amount:</label>
              <input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder={selectedPayment.amount.toString()}
                max={selectedPayment.amount}
              />

              <label>Reason:</label>
              <select
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
              >
                <option value="">Select reason...</option>
                <option value="project-cancelled">Project Cancelled</option>
                <option value="dispute-resolution">Dispute Resolution</option>
                <option value="client-request">Client Request</option>
                <option value="payment-error">Payment Error</option>
                <option value="other">Other</option>
              </select>

              <div className="modal-actions">
                <button className="btn-danger" onClick={handleRefundPayment}>
                  Process Refund
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setRefundModal(false);
                    setRefundReason('');
                    setRefundAmount('');
                    setSelectedPayment(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPaymentDashboard;
