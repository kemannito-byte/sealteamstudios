# EditPro Payment & Transaction System

Complete payment processing system for EditPro's three-role platform (Client, Admin, Tasker) with escrow-style payment holding, multi-method payouts, and comprehensive dispute resolution.

## System Overview

The payment system enables secure financial transactions between clients and taskers with admin oversight:

- **Clients** pay securely knowing funds are held in escrow until work is verified
- **Admins** review completed work and control fund release to taskers
- **Taskers** earn money, withdraw to bank or mobile money accounts, and manage wallets
- **Disputes** provide resolution mechanism for any payment disagreements

## Database Models

### 1. Payment Model (`server/models/Payment.js`)

Central transaction record for all project payments.

**Status Flow:**
```
pending → paid → held-escrow → [in-review] → released → completed
                                    ↓
                                refunded (if dispute)
```

**Key Fields:**
- `project`: Reference to Project
- `client`: Reference to Client User
- `tasker`: Reference to Tasker User
- `amount`: Payment amount
- `currency`: Currency code (USD, KES, etc.)
- `status`: Payment state (enum: pending, paid, held-escrow, in-review, released, completed, failed, refunded)
- `paymentMethod`: enum [card, bank-transfer, mobile-money, wallet]
- `transactionReference`: Payment gateway reference for lookups
- `releaseApprovedBy`: Admin who approved release
- `releasedAt`: Timestamp of release
- `disputeId`: Link to dispute if raised
- `disputeActive`: Boolean flag for active dispute
- `metadata`: Stores projectTitle, clientName, taskerName for audit trail
- `timestamps`: createdAt, updatedAt

**Indexes:**
- project
- client + createdAt
- tasker + status
- status

### 2. Wallet Model (`server/models/Wallet.js`)

Tasker earnings storage with multi-method payout support.

**Key Fields:**
- `tasker`: Reference to Tasker User (unique)
- `balance`: Current available balance
- `totalEarned`: Cumulative earnings
- `totalWithdrawn`: Total withdrawn amount
- `transactions`: Array of WalletTransaction references
- `bankedAccounts`: Array with fields:
  - bankName, accountNumber, accountHolder, routingNumber, accountType
  - isDefault, verifiedAt
- `mobileMoneyAccounts`: Array with fields:
  - provider (mpesa, airtel, vodafone), phoneNumber, accountName, verifiedAt
- `kycVerified`: Boolean - required for withdrawals
- `kycDocuments`: Array with fields:
  - type (id, passport, driver-license), url, uploadedAt, verified

**Indexes:**
- tasker (unique)

### 3. WalletTransaction Model (`server/models/WalletTransaction.js`)

Immutable audit trail for all wallet movements.

**Key Fields:**
- `wallet`: Reference to Wallet
- `payment`: Reference to Payment
- `type`: enum [credit, debit]
- `amount`: Transaction amount
- `status`: enum [pending, completed, failed, reversed]
- `balanceBefore`: Balance snapshot before transaction
- `balanceAfter`: Balance snapshot after transaction
- `metadata`: projectId, projectTitle, reason
- `timestamps`: createdAt

### 4. Dispute Model (`server/models/Dispute.js`)

Complete dispute resolution workflow.

**Key Fields:**
- `payment`: Reference to Payment
- `project`: Reference to Project
- `raisedBy`: User who raised dispute
- `raisedByRole`: enum [client, tasker, admin]
- `reason`: enum [work-not-completed, poor-quality, payment-not-received, unauthorized-charge, billing-error, other]
- `description`: Dispute description
- `status`: enum [open, under-review, resolved, escalated]
- `resolution`: enum [refund, partial-refund, reversal, approved-release, denied]
- `refundAmount`: Amount to refund (if applicable)
- `evidence`: Array of file URLs
- `timeline`: Array with {event, actor, note, createdAt}
- `resolutionNotes`: Admin's resolution notes
- `resolvedBy`: Admin who resolved
- `resolvedAt`: Resolution timestamp
- `timestamps`: createdAt

## API Routes

### Payment Routes (`/api/payments`)

#### POST `/create-payment`
Create new payment for a project.

**Request:**
```json
{
  "projectId": "project_id",
  "amount": 500,
  "currency": "USD",
  "paymentMethod": "card",
  "isMilestoneBased": false,
  "milestones": []
}
```

**Response:**
```json
{
  "message": "Payment created successfully",
  "payment": {
    "_id": "payment_id",
    "status": "pending",
    "amount": 500,
    "transactionReference": "TXN-123456"
  }
}
```

**Auth:** Client only
**Process:** Creates payment with pending status, simulates 2-second processing, updates project

#### GET `/:paymentId`
Get payment details.

**Auth:** Client, Tasker, or Admin (participants only)
**Response:** Full payment object with populated references

#### GET `/client/history`
Get client's payment history.

**Query:** `limit=20, skip=0`
**Auth:** Client only
**Response:** Array of client's payments sorted by date

#### GET `/admin/all`
Get all system payments.

**Query:** `status=held-escrow, sortBy=createdAt`
**Auth:** Admin only
**Response:** Array of all payments with filters

#### PUT `/:paymentId/release`
Admin releases payment to tasker.

**Request:**
```json
{
  "approvalNotes": "Work verified and approved"
}
```

**Process:**
- Updates payment status to 'released'
- Credits tasker wallet with amount
- Creates WalletTransaction with before/after balances
- Sends notifications to tasker and client

**Auth:** Admin only

#### PUT `/:paymentId/hold`
Place payment on review hold.

**Request:**
```json
{
  "reason": "Requires verification"
}
```

**Auth:** Admin only

#### PUT `/:paymentId/refund`
Process refund.

**Request:**
```json
{
  "amount": 500,
  "reason": "project-cancelled"
}
```

**Auth:** Admin only

### Wallet Routes (`/api/wallet`)

#### GET `/balance`
Get wallet balance summary.

**Response:**
```json
{
  "balance": 1500.00,
  "totalEarned": 5000.00,
  "totalWithdrawn": 3500.00,
  "currency": "USD",
  "kycVerified": true
}
```

**Auth:** Tasker only

#### GET `/`
Get full wallet details.

**Response:** Complete wallet object with all accounts and transactions

**Auth:** Tasker only

#### GET `/transactions`
Get transaction history.

**Query:** `limit=20, skip=0`
**Response:** Array of walletTransactions sorted by date

**Auth:** Tasker only

#### POST `/bank-accounts`
Add bank account.

**Request:**
```json
{
  "bankName": "Chase Bank",
  "accountNumber": "123456789",
  "accountHolder": "John Doe",
  "routingNumber": "021000021",
  "accountType": "checking"
}
```

**Note:** First account is set as default
**Auth:** Tasker only

#### POST `/mobile-money-accounts`
Add mobile money account.

**Request:**
```json
{
  "provider": "mpesa",
  "phoneNumber": "+254712345678",
  "accountName": "John Doe"
}
```

**Providers:** mpesa, airtel, vodafone
**Auth:** Tasker only

#### POST `/withdraw`
Request withdrawal.

**Request:**
```json
{
  "amount": 500,
  "accountType": "bank",
  "accountId": "account_id"
}
```

**Validations:**
- KYC verification required
- Sufficient balance
- Account exists and belongs to tasker

**Process:** Creates WalletTransaction with status 'pending'

**Auth:** Tasker only

### Dispute Routes (`/api/disputes`)

#### POST `/raise`
Raise new dispute.

**Request:**
```json
{
  "paymentId": "payment_id",
  "reason": "work-not-completed",
  "description": "Work was not completed as agreed"
}
```

**Authorization:** Client, Tasker, or Admin
**Process:** Creates dispute, prevents duplicate open disputes

#### GET `/:disputeId`
Get dispute details.

**Auth:** Participants (client, tasker) or Admin

#### GET `/admin/all`
Get all disputes (admin view).

**Query:** `status=open, sortBy=createdAt`
**Auth:** Admin only

#### GET `/user/my-disputes`
Get user's disputes.

**Auth:** Any authenticated user

#### POST `/:disputeId/update`
Add timeline update (admin).

**Request:**
```json
{
  "note": "Reviewing evidence"
}
```

**Auth:** Admin only

#### PUT `/:disputeId/resolve`
Resolve dispute (admin).

**Request:**
```json
{
  "resolution": "refund",
  "resolutionNotes": "Full refund approved",
  "refundAmount": 500
}
```

**Auth:** Admin only
**Process:** Updates payment status based on resolution

## Frontend Components

### ClientPaymentDashboard
Location: `client/src/pages/portal/ClientPaymentDashboard.jsx`

Features:
- Payment history with status tracking
- Summary cards (total paid, in escrow, released)
- Filter by status
- Expandable payment details
- Payment timeline visualization
- Dispute links

### AdminPaymentDashboard
Location: `client/src/pages/portal/AdminPaymentDashboard.jsx`

Features:
- Admin summary stats (escrow totals, under review count, released amount)
- All system payments in table format
- Status filters
- Release payment modal with approval notes
- Refund modal with reason selection
- Dispute indicator
- Payment management controls

### TaskerWalletDashboard
Location: `client/src/pages/portal/TaskerWalletDashboard.jsx`

Features:
- Balance display (available, total earned, total withdrawn)
- KYC verification status
- Bank account management (CRUD)
- Mobile money account management (CRUD)
- Transaction history
- Withdrawal request modal

### DisputeCenter
Location: `client/src/pages/portal/DisputeCenter.jsx`

Features:
- Dispute list with filtering (open, under-review, resolved)
- Statistics dashboard
- Raise new dispute (client)
- Dispute detail modal with timeline
- Resolution information display
- Evidence file viewing

## Styling

**CSS File:** `client/src/styles/PaymentDashboard.css`

Comprehensive styling for all payment and dispute components with:
- Responsive grid layouts
- Modal overlays
- Status badges with color coding
- Transaction tables
- Form components
- Timeline visualizations
- Mobile-first responsive design

## Integration Guide

### 1. Register Routes in Server

Add to `server/index.js`:
```javascript
app.use('/api/payments', require('./routes/payments'));
app.use('/api/wallet', require('./routes/wallet'));
app.use('/api/disputes', require('./routes/disputes'));
```

### 2. Add Seed Data

Update `server/seed.js` to include test payments:
```javascript
// Create test payment
const payment = new Payment({
  project: projectId,
  client: clientUserId,
  tasker: taskerUserId,
  amount: 500,
  currency: 'USD',
  status: 'held-escrow',
  paymentMethod: 'card',
  metadata: { projectTitle, clientName, taskerName }
});
```

### 3. Integrate Payment Gateway

Replace 2-second simulation in `routes/payments.js` with real gateway:

```javascript
// Current (demo):
setTimeout(() => {
  payment.status = 'paid';
  payment.paidAt = new Date();
  // ...
}, 2000);

// Production example (Stripe):
const charge = await stripe.charges.create({
  amount: Math.round(amount * 100),
  currency: 'usd',
  source: paymentMethod,
  description: `Payment for project: ${project.title}`
});
```

### 4. Add Payment Routes to Frontend Routing

Update App.jsx or routing configuration:
```javascript
// Client routes
'/portal/payments' → <ClientPaymentDashboard />

// Admin routes
'/admin/payments' → <AdminPaymentDashboard />

// Tasker routes
'/tasker/wallet' → <TaskerWalletDashboard />
'/disputes' → <DisputeCenter />
```

### 5. Webhook Handling (Optional)

For real payment gateways, handle webhooks:
```javascript
app.post('/webhooks/payment', async (req, res) => {
  const { event, data } = req.body;
  
  if (event === 'charge.succeeded') {
    const payment = await Payment.findByIdAndUpdate(
      data.paymentId,
      { status: 'paid', paidAt: new Date() }
    );
  }
});
```

## Security Considerations

1. **Authentication:** All routes require JWT token
2. **Authorization:** Verify user role and ownership before operations
3. **Balance Integrity:** Always validate balance before debit operations
4. **KYC Verification:** Required for withdrawals
5. **Audit Trail:** All transactions immutably logged
6. **Dispute Evidence:** Store files securely with access controls
7. **PCI Compliance:** Use payment gateway for card handling

## Payment Status Workflow

```
CLIENT FLOW:
1. Create Payment (pending → paid instantly in demo)
2. Payment held in escrow (held-escrow status)
3. Admin reviews work
4. Admin releases payment (released status)
5. Funds credited to tasker wallet
6. Tasker can withdraw to bank/mobile money

DISPUTE FLOW:
1. Any party raises dispute (status: open)
2. Mark in timeline (status: under-review)
3. Admin reviews evidence and timeline
4. Admin resolves (refund/partial-refund/approved/denied)
5. System performs action (refund if applicable)
6. Dispute marked resolved (status: resolved)
```

## Next Steps

1. **Payment Gateway Integration:** Replace demo with Stripe/PayPal
2. **Webhook Handlers:** Handle payment confirmation callbacks
3. **Email Receipts:** Send transaction confirmations
4. **Analytics Dashboard:** Payment trends and reports
5. **Dispute Analytics:** Reason tracking and resolution patterns
6. **Automated Payouts:** Schedule withdrawal processing
7. **Tax Reporting:** Generate 1099/KYC documents for taskers
8. **Payment Plans:** Support recurring/subscription payments

## Testing

### Create Test Payment
```bash
curl -X POST http://localhost:4000/api/payments/create-payment \
  -H "Authorization: Bearer token" \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "project_id",
    "amount": 500,
    "currency": "USD",
    "paymentMethod": "card"
  }'
```

### Release Payment (Admin)
```bash
curl -X PUT http://localhost:4000/api/payments/payment_id/release \
  -H "Authorization: Bearer admin_token" \
  -H "Content-Type: application/json" \
  -d '{
    "approvalNotes": "Work verified"
  }'
```

### Raise Dispute
```bash
curl -X POST http://localhost:4000/api/disputes/raise \
  -H "Authorization: Bearer token" \
  -H "Content-Type: application/json" \
  -d '{
    "paymentId": "payment_id",
    "reason": "work-not-completed",
    "description": "Work incomplete"
  }'
```

## Files Created

### Backend Models
- `server/models/Payment.js`
- `server/models/Wallet.js`
- `server/models/WalletTransaction.js`
- `server/models/Dispute.js`

### Backend Routes
- `server/routes/payments.js`
- `server/routes/wallet.js`
- `server/routes/disputes.js`

### Frontend Components
- `client/src/pages/portal/ClientPaymentDashboard.jsx`
- `client/src/pages/portal/AdminPaymentDashboard.jsx`
- `client/src/pages/portal/TaskerWalletDashboard.jsx`
- `client/src/pages/portal/DisputeCenter.jsx`

### Styling
- `client/src/styles/PaymentDashboard.css`

## Support

For issues or questions:
1. Check notification logs for payment events
2. Review dispute timeline for resolution history
3. Verify wallet balance snapshots for reconciliation
4. Check transaction audit trail for traceability
