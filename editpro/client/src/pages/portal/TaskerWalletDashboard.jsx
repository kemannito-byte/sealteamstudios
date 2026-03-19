import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import '../../styles/PaymentDashboard.css';

const TaskerWalletDashboard = () => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [showAddBankModal, setShowAddBankModal] = useState(false);
  const [showAddMobileMoneyModal, setShowAddMobileMoneyModal] = useState(false);
  const [withdrawData, setWithdrawData] = useState({
    amount: '',
    accountType: 'bank',
    accountId: '',
  });
  const [bankData, setBankData] = useState({
    bankName: '',
    accountNumber: '',
    accountHolder: '',
    routingNumber: '',
    accountType: 'checking',
  });
  const [mobileMoneyData, setMobileMoneyData] = useState({
    provider: 'mpesa',
    phoneNumber: '',
    accountName: '',
  });

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      const [walletRes, transRes] = await Promise.all([
        axios.get('/api/wallet', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }),
        axios.get('/api/wallet/transactions', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }),
      ]);

      setWallet(walletRes.data);
      setTransactions(transRes.data);

      // Auto-select first account if available
      if (walletRes.data.bankedAccounts?.length > 0 && !withdrawData.accountId) {
        setWithdrawData((prev) => ({
          ...prev,
          accountId: walletRes.data.bankedAccounts[0]._id,
        }));
      }
    } catch (error) {
      console.error('Error fetching wallet:', error);
      alert('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBankAccount = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        '/api/wallet/bank-accounts',
        bankData,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );

      alert('Bank account added successfully');
      setShowAddBankModal(false);
      setBankData({
        bankName: '',
        accountNumber: '',
        accountHolder: '',
        routingNumber: '',
        accountType: 'checking',
      });
      fetchWalletData();
    } catch (error) {
      console.error('Error adding bank account:', error);
      alert(error.response?.data?.message || 'Failed to add bank account');
    }
  };

  const handleAddMobileMoneyAccount = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        '/api/wallet/mobile-money-accounts',
        mobileMoneyData,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );

      alert('Mobile money account added successfully');
      setShowAddMobileMoneyModal(false);
      setMobileMoneyData({
        provider: 'mpesa',
        phoneNumber: '',
        accountName: '',
      });
      fetchWalletData();
    } catch (error) {
      console.error('Error adding mobile money account:', error);
      alert(error.response?.data?.message || 'Failed to add mobile money account');
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();

    if (!wallet?.kycVerified) {
      alert('KYC verification required before withdrawal. Please upload your documents.');
      return;
    }

    if (!withdrawData.amount || !withdrawData.accountId) {
      alert('Please fill in all required fields');
      return;
    }

    if (parseFloat(withdrawData.amount) > wallet.balance) {
      alert('Insufficient balance');
      return;
    }

    try {
      const response = await axios.post(
        '/api/wallet/withdraw',
        withdrawData,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );

      alert('Withdrawal request submitted successfully');
      setShowWithdrawalModal(false);
      setWithdrawData({ amount: '', accountType: 'bank', accountId: '' });
      fetchWalletData();
    } catch (error) {
      console.error('Error processing withdrawal:', error);
      alert(error.response?.data?.message || 'Failed to process withdrawal');
    }
  };

  if (loading) {
    return <div className="wallet-dashboard loading">Loading wallet...</div>;
  }

  return (
    <div className="wallet-dashboard">
      <div className="payment-header">
        <h1>💳 Wallet & Earnings Dashboard</h1>
        <p>Manage your earnings and withdraw funds</p>
      </div>

      {/* Wallet Balance Section */}
      <div className="wallet-balance-section">
        <div className="balance-card primary">
          <h3>Available Balance</h3>
          <p className="big-amount">${wallet?.balance?.toFixed(2) || '0.00'}</p>
          <button className="btn-primary" onClick={() => setShowWithdrawalModal(true)}>
            Withdraw Funds
          </button>
        </div>

        <div className="balance-card">
          <h3>Total Earned</h3>
          <p className="big-amount">${wallet?.totalEarned?.toFixed(2) || '0.00'}</p>
        </div>

        <div className="balance-card">
          <h3>Total Withdrawn</h3>
          <p className="big-amount">${wallet?.totalWithdrawn?.toFixed(2) || '0.00'}</p>
        </div>

        <div className="balance-card">
          <h3>KYC Status</h3>
          <p className={wallet?.kycVerified ? 'verified' : 'unverified'}>
            {wallet?.kycVerified ? '✓ Verified' : '✗ Not Verified'}
          </p>
          {!wallet?.kycVerified && (
            <button className="btn-secondary btn-small">Complete KYC</button>
          )}
        </div>
      </div>

      {/* Bank & Mobile Money Accounts */}
      <div className="accounts-section">
        <div className="accounts-container">
          <div className="account-group">
            <h3>💳 Bank Accounts</h3>
            {wallet?.bankedAccounts?.length > 0 ? (
              <div className="account-list">
                {wallet.bankedAccounts.map((account) => (
                  <div key={account._id} className="account-card">
                    <div className="account-info">
                      <p className="account-name">{account.bankName}</p>
                      <p className="account-number">****{account.accountNumber.slice(-4)}</p>
                      <p className="account-holder">{account.accountHolder}</p>
                      {account.isDefault && (
                        <span className="badge-default">Default Account</span>
                      )}
                      {account.verifiedAt && (
                        <span className="badge-verified">✓ Verified</span>
                      )}
                    </div>
                    <div className="account-type">{account.accountType}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-text">No bank accounts added</p>
            )}
            <button
              className="btn-secondary btn-full"
              onClick={() => setShowAddBankModal(true)}
            >
              + Add Bank Account
            </button>
          </div>

          <div className="account-group">
            <h3>📱 Mobile Money Accounts</h3>
            {wallet?.mobileMoneyAccounts?.length > 0 ? (
              <div className="account-list">
                {wallet.mobileMoneyAccounts.map((account) => (
                  <div key={account._id} className="account-card">
                    <div className="account-info">
                      <p className="account-name">{account.provider.toUpperCase()}</p>
                      <p className="account-number">{account.phoneNumber}</p>
                      <p className="account-holder">{account.accountName}</p>
                      {account.verifiedAt && (
                        <span className="badge-verified">✓ Verified</span>
                      )}
                    </div>
                    <div className="account-type">{account.provider}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-text">No mobile money accounts added</p>
            )}
            <button
              className="btn-secondary btn-full"
              onClick={() => setShowAddMobileMoneyModal(true)}
            >
              + Add Mobile Money Account
            </button>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="transactions-section">
        <h3>Transaction History</h3>
        {transactions.length === 0 ? (
          <p className="empty-text">No transactions yet</p>
        ) : (
          <div className="transactions-list">
            {transactions.map((txn) => (
              <div key={txn._id} className="transaction-item">
                <div className="txn-icon">
                  {txn.type === 'credit' ? '📥' : '📤'}
                </div>
                <div className="txn-details">
                  <p className="txn-title">
                    {txn.type === 'credit' ? 'Payment Received' : 'Withdrawal'}
                  </p>
                  <p className="txn-note">{txn.metadata?.projectTitle}</p>
                  <p className="txn-date">
                    {new Date(txn.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="txn-amount">
                  <p className={`amount ${txn.type === 'credit' ? 'credit' : 'debit'}`}>
                    {txn.type === 'credit' ? '+' : '-'}${txn.amount}
                  </p>
                  <span className="txn-status">{txn.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Bank Account Modal */}
      {showAddBankModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Add Bank Account</h2>
            <form onSubmit={handleAddBankAccount}>
              <div className="form-group">
                <label>Bank Name *</label>
                <input
                  type="text"
                  value={bankData.bankName}
                  onChange={(e) =>
                    setBankData({ ...bankData, bankName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Account Number *</label>
                <input
                  type="text"
                  value={bankData.accountNumber}
                  onChange={(e) =>
                    setBankData({ ...bankData, accountNumber: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Account Holder Name *</label>
                <input
                  type="text"
                  value={bankData.accountHolder}
                  onChange={(e) =>
                    setBankData({ ...bankData, accountHolder: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Routing Number *</label>
                <input
                  type="text"
                  value={bankData.routingNumber}
                  onChange={(e) =>
                    setBankData({ ...bankData, routingNumber: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Account Type</label>
                <select
                  value={bankData.accountType}
                  onChange={(e) =>
                    setBankData({ ...bankData, accountType: e.target.value })
                  }
                >
                  <option value="checking">Checking</option>
                  <option value="savings">Savings</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  Add Account
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowAddBankModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Mobile Money Modal */}
      {showAddMobileMoneyModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Add Mobile Money Account</h2>
            <form onSubmit={handleAddMobileMoneyAccount}>
              <div className="form-group">
                <label>Provider *</label>
                <select
                  value={mobileMoneyData.provider}
                  onChange={(e) =>
                    setMobileMoneyData({ ...mobileMoneyData, provider: e.target.value })
                  }
                >
                  <option value="mpesa">M-Pesa</option>
                  <option value="airtel">Airtel Money</option>
                  <option value="vodafone">Vodafone Cash</option>
                </select>
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  value={mobileMoneyData.phoneNumber}
                  onChange={(e) =>
                    setMobileMoneyData({ ...mobileMoneyData, phoneNumber: e.target.value })
                  }
                  placeholder="+254..."
                  required
                />
              </div>

              <div className="form-group">
                <label>Account Name *</label>
                <input
                  type="text"
                  value={mobileMoneyData.accountName}
                  onChange={(e) =>
                    setMobileMoneyData({ ...mobileMoneyData, accountName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  Add Account
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowAddMobileMoneyModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdrawal Modal */}
      {showWithdrawalModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Withdraw Funds</h2>
            <form onSubmit={handleWithdraw}>
              {!wallet?.kycVerified && (
                <div className="alert alert-warning">
                  ⚠️ You must complete KYC verification before withdrawing funds
                </div>
              )}

              <div className="form-group">
                <label>Amount *</label>
                <div className="amount-input">
                  <span>$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={withdrawData.amount}
                    onChange={(e) =>
                      setWithdrawData({ ...withdrawData, amount: e.target.value })
                    }
                    max={wallet?.balance}
                    required
                  />
                </div>
                <p className="help-text">Max: ${wallet?.balance?.toFixed(2)}</p>
              </div>

              <div className="form-group">
                <label>Withdrawal Method *</label>
                <select
                  value={withdrawData.accountType}
                  onChange={(e) =>
                    setWithdrawData({ ...withdrawData, accountType: e.target.value })
                  }
                >
                  <option value="bank">Bank Account</option>
                  <option value="mobile-money">Mobile Money</option>
                </select>
              </div>

              <div className="form-group">
                <label>Select Account *</label>
                <select
                  value={withdrawData.accountId}
                  onChange={(e) =>
                    setWithdrawData({ ...withdrawData, accountId: e.target.value })
                  }
                  required
                >
                  <option value="">-- Select Account --</option>
                  {withdrawData.accountType === 'bank' &&
                    wallet?.bankedAccounts?.map((account) => (
                      <option key={account._id} value={account._id}>
                        {account.bankName} - ****{account.accountNumber.slice(-4)}
                      </option>
                    ))}
                  {withdrawData.accountType === 'mobile-money' &&
                    wallet?.mobileMoneyAccounts?.map((account) => (
                      <option key={account._id} value={account._id}>
                        {account.provider.toUpperCase()} - {account.phoneNumber}
                      </option>
                    ))}
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={!wallet?.kycVerified}
                >
                  Withdraw
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowWithdrawalModal(false)}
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

export default TaskerWalletDashboard;
