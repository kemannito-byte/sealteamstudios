import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import '../../styles/PaymentDashboard.css';

const ClientPaymentDashboard = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [expandedPaymentId, setExpandedPaymentId] = useState(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/payments/client/history', {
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

  const filteredPayments = payments.filter((p) => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  if (loading) {
    return <div className="payment-dashboard loading">Loading payment history...</div>;
  }

  return (
    <div className="payment-dashboard">
      <div className="payment-header">
        <h1>💰 Payment Dashboard</h1>
        <p>Track all your project payments and fund releases</p>
      </div>

      {/* Summary Cards */}
      <div className="payment-summary">
        <div className="summary-card">
          <h3>Total Paid</h3>
          <p className="amount">
            ${payments.reduce((sum, p) => (p.status !== 'failed' ? sum + p.amount : sum), 0)}
          </p>
        </div>
        <div className="summary-card">
          <h3>In Escrow</h3>
          <p className="amount">
            $
            {payments.reduce((sum, p) => (p.status === 'held-escrow' ? sum + p.amount : sum), 0)}
          </p>
        </div>
        <div className="summary-card">
          <h3>Released</h3>
          <p className="amount">
            ${payments.reduce((sum, p) => (p.status === 'released' ? sum + p.amount : sum), 0)}
          </p>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="payment-filters">
        {['all', 'pending', 'paid', 'held-escrow', 'released', 'refunded'].map((status) => (
          <button
            key={status}
            className={`filter-btn ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status.replace('-', ' ').toUpperCase()}
          </button>
        ))}
      </div>

      {/* Payments List */}
      <div className="payments-list">
        {filteredPayments.length === 0 ? (
          <div className="empty-state">
            <p>No payments found</p>
          </div>
        ) : (
          filteredPayments.map((payment) => (
            <div
              key={payment._id}
              className="payment-item"
              onClick={() =>
                setExpandedPaymentId(expandedPaymentId === payment._id ? null : payment._id)
              }
            >
              <div className="payment-item-header">
                <div className="payment-basic">
                  <h4>{payment.metadata?.projectTitle || 'Project'}</h4>
                  <p className="tasker-name">Tasker: {payment.metadata?.taskerName}</p>
                </div>
                <div className="payment-amount">
                  <p className="amount">${payment.amount}</p>
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(payment.status) }}
                  >
                    {payment.status.replace('-', ' ')}
                  </span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedPaymentId === payment._id && (
                <div className="payment-details">
                  <div className="detail-row">
                    <strong>Payment ID:</strong>
                    <code>{payment._id}</code>
                  </div>
                  <div className="detail-row">
                    <strong>Amount:</strong>
                    <p>{payment.currency} {payment.amount}</p>
                  </div>
                  <div className="detail-row">
                    <strong>Payment Method:</strong>
                    <p>{payment.paymentMethod}</p>
                  </div>
                  <div className="detail-row">
                    <strong>Transaction Reference:</strong>
                    <code>{payment.transactionReference || 'N/A'}</code>
                  </div>
                  <div className="detail-row">
                    <strong>Created:</strong>
                    <p>{new Date(payment.createdAt).toLocaleString()}</p>
                  </div>
                  {payment.paidAt && (
                    <div className="detail-row">
                      <strong>Paid:</strong>
                      <p>{new Date(payment.paidAt).toLocaleString()}</p>
                    </div>
                  )}
                  {payment.releasedAt && (
                    <div className="detail-row">
                      <strong>Released to Tasker:</strong>
                      <p>{new Date(payment.releasedAt).toLocaleString()}</p>
                    </div>
                  )}

                  {/* Status Timeline */}
                  <div className="status-timeline">
                    <h5>Payment Journey</h5>
                    <ul>
                      <li className={payment.status === 'pending' ? 'current' : 'completed'}>
                        Pending Payment
                      </li>
                      <li className={['paid', 'held-escrow', 'released'].includes(payment.status) ? 'current' : ''}>
                        Payment Received
                      </li>
                      <li className={['held-escrow', 'in-review', 'released'].includes(payment.status) ? 'current' : ''}>
                        Under Review
                      </li>
                      <li className={payment.status === 'released' ? 'completed' : ''}>
                        Released to Tasker
                      </li>
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="payment-actions">
                    {payment.disputeId && (
                      <button className="btn btn-dispute">View Dispute</button>
                    )}
                    {payment.status === 'held-escrow' && (
                      <p className="info-text">
                        ℹ️ Your payment is securely held. Admin will review and release once the
                        work is verified.
                      </p>
                    )}
                    {payment.status === 'released' && (
                      <p className="success-text">✓ Payment released to tasker</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ClientPaymentDashboard;
