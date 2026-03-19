# EditPro Project Workflow System - Implementation Guide

## System Overview

A three-role project management workflow system has been implemented to streamline project execution through **Clients**, **Admins**, and **Taskers**.

---

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@demo.com | admin1234 |
| **Client** | client@demo.com | demo1234 |
| **Tasker** | tasker@demo.com | tasker1234 |

---

## Workflow Stages & Status

### 1. **Pending Admin Review** (`pending-admin-review`)
- **Trigger**: Client uploads a new project
- **Who sees it**: Admin only (in `/admin/projects` pending review)
- **Action**: Admin approves for tasker applications
- **Next Stage**: `tasker-applications`

### 2. **Tasker Applications** (`tasker-applications`)
- **Trigger**: Admin approves project for bidding
- **Who sees it**: All taskers (in `/tasker` browse projects)
- **Action**: Taskers submit bids with cover letter, experience, proposed price, timeline
- **Next Stage**: Admin reviews and selects a tasker

### 3. **Tasker Assigned** (`tasker-assigned`)
- **Trigger**: Admin approves a tasker's application
- **Who sees it**: 
  - Selected tasker (in `/tasker/my-projects`)
  - Admin and client
- **Action**: 
  - Tasker can download project files
  - Tasker marks project as in-progress when ready
- **Next Stage**: `in-progress`

### 4. **In Progress** (`in-progress`)
- **Trigger**: Tasker starts work on the project
- **Who sees it**: Tasker, Admin, Client
- **Action**: 
  - Tasker works offline or within the system
  - Chat with client remains available
- **Next Stage**: Tasker uploads completed work

### 5. **Completed** (`completed`)
- **Trigger**: Tasker uploads finished files
- **Who sees it**: Admin (for review), then optionally client
- **Action**:
  - Admin can review completed work
  - Admin can approve for client download
  - Client receives notification and can download deliverables
- **Final Stage**: Project archived

---

## API Endpoints

### Workflow Routes (`/api/workflow`)

#### Get Available Projects (Tasker)
```
GET /api/workflow/available
Authorization: Required (tasker role)
Returns: Array of projects in 'tasker-applications' stage
```

#### Get Pending Review Projects (Admin)
```
GET /api/workflow/pending-review
Authorization: Required (admin role)
Returns: Array of projects awaiting admin approval
```

#### Approve Project for Tasker Applications (Admin)
```
PUT /api/workflow/:id/approve-for-taskers
Authorization: Required (admin role)
Body: {} (empty)
Updates: Project status to 'tasker-applications'
```

#### Submit Tasker Application
```
POST /api/workflow/:projectId/apply
Authorization: Required (tasker role)
Body: {
  proposedBid: { amount: 500, currency: "USD" },
  coverLetter: "string",
  portfolio: ["url1", "url2"],
  estimatedDays: 5,
  experience: "string"
}
Returns: Created application
```

#### Get Applications for Project (Admin)
```
GET /api/workflow/:projectId/applications
Authorization: Required (admin role)
Returns: Array of all applications for project
```

#### Approve Tasker Application (Admin)
```
PUT /api/workflow/applications/:appId/approve
Authorization: Required (admin role)
Body: {} (empty)
Updates: Sets tasker as assigned, notifies tasker
```

#### Reject Tasker Application (Admin)
```
PUT /api/workflow/applications/:appId/reject
Authorization: Required (admin role)
Body: { rejectionReason: "string" }
Notifies: Tasker of rejection with reason
```

#### Start Work on Project (Tasker)
```
PUT /api/workflow/:projectId/start-work
Authorization: Required (tasker role)
Body: {} (empty)
Updates: Status to 'in-progress'
```

#### Get My Assigned Projects (Tasker)
```
GET /api/workflow/tasker/my-projects
Authorization: Required (tasker role)
Returns: Array of assigned projects
```

### Notifications Endpoints (`/api/notifications`)

#### Get Notifications
```
GET /api/notifications?unread=true&limit=20&page=1
Authorization: Required
Returns: Paginated notifications
```

#### Mark as Read
```
PUT /api/notifications/:id/read
Authorization: Required
```

#### Mark All as Read
```
PUT /api/notifications/mark/all-read
Authorization: Required
```

---

## Database Models

### Application Schema
```javascript
{
  project: ObjectId (ref: Project),
  tasker: ObjectId (ref: User),
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn',
  proposedBid: { amount, currency },
  coverLetter: String,
  portfolio: [String],
  estimatedDays: Number,
  experience: String,
  approvedAt: Date,
  rejectedAt: Date,
  rejectionReason: String,
  appliedAt: Date
}
```

### Notification Schema
```javascript
{
  recipient: ObjectId (ref: User),
  type: 'project-uploaded' | 'tasker-applied' | 'application-approved' | 
        'application-rejected' | 'work-completed' | 'work-reviewed' | 'project-assigned',
  project: ObjectId (ref: Project),
  application: ObjectId (ref: Application),
  relatedUser: ObjectId (ref: User),
  title: String,
  message: String,
  read: Boolean,
  readAt: Date,
  actionUrl: String
}
```

### Project Update
- Added: `workflowStatus` field tracking pipeline stage
- Added: `assignedTasker` field (ref: User)
- Added: `applicationIds` array (ref: Application)
- Added: `completedFiles` array for tasker uploads
- Added: `workflowHistory` array tracking status changes

### User Update
- Added: 'tasker' to role enum

---

## User Experience Flows

### CLIENT FLOW
1. **Login** → `/portal`
2. **Create Project** → Upload files → Submit to admin
3. **Wait for Admin approval** → Receive notification
4. **See project open for bids** → Receive notification
5. **View applications** in project details → Admin reviews
6. **See tasker assigned** → Receive notification
7. **Track progress** → See tasker's work in chat/updates
8. **Receive finished work** → Download deliverables
9. **Leave review** (optional)

### ADMIN FLOW
1. **Login** → `/admin`
2. **View Dashboard** with stats
3. **Go to Pending Review** → See client projects awaiting approval
4. **Approve Projects** → Opens for tasker bidding
5. **View Applications** → `/admin/projects/:projectId/applications`
6. **Review Tasker Bids** → Compare costs, timelines, experience
7. **Approve/Reject** → Notifies taskers
8. **Monitor Projects** → `/admin/tasks` Tasker Dashboard
9. **Review Completed Work** → Approve for client download
10. **Track Payments** → Invoices Dashboard

### TASKER FLOW
1. **Login** → `/tasker`
2. **Browse Available Projects** → Filtered by service type
3. **Apply for Projects** → Submit bid, cover letter, timeline
4. **Wait for Review** → Receive notification when approved/rejected
5. **Download Files** → Once approved
6. **Start Work** → Mark project as in-progress
7. **Communicate** → Use chat with client/admin
8. **Upload Work** → Submit completed deliverables
9. **View My Projects** → See all assigned and completed work
10. **Earn Income** → Track payments/invoices

---

## Frontend Pages

### Admin Pages
- `/admin` - Dashboard with tasker statistics
- `/admin/projects` - All projects list
- `/admin/projects/:projectId/applications` - Review tasker applications
- `/admin/tasks` - Tasker Dashboard (manage ongoing work)
- `/admin/invoices` - Payment management

### Tasker Pages
- `/tasker` - Browse available projects (home page)
- `/tasker/projects` - Same as browse (alternate route)
- `/tasker/my-projects` - My assigned and completed projects
- `/tasker/settings` - Profile editing

### Shared Pages
- `/portal` - Client dashboard
- `/portal/projects` - My projects (client)
- `/portal/projects/new` - Create new project
- `/portal/invoices` - Manage invoices

---

## Feature Checklist

### ✅ Implemented
- [x] Three-role workflow system (Client, Admin, Tasker)
- [x] Project status tracking with workflow stages
- [x] Admin approval process
- [x] Tasker application/bidding system
- [x] Application approval/rejection
- [x] Assigned tasker project access
- [x] Notification system for all stages
- [x] Database models and schema
- [x] API routes and endpoints
- [x] Frontend pages and components
- [x] User authentication with role-based access
- [x] Chat/messaging between users
- [x] File upload/download capability (existing)
- [x] Pagination and filtering

### 🚀 Future Enhancements
- [ ] Real-time notifications with WebSocket
- [ ] Email notifications
- [ ] Advanced payment processing
- [ ] Dispute resolution system
- [ ] Skill verification and badges
- [ ] Client/tasker reviews and ratings
- [ ] Project templates
- [ ] Team management for admins
- [ ] Analytics and reporting
- [ ] Mobile app
- [ ] Integration with payment gateways
- [ ] Automated workflow triggers
- [ ] Bulk operations

---

## Testing Checklist

### Admin Testing
- [ ] Login as admin@demo.com
- [ ] View pending projects
- [ ] Approve project for tasker bidding
- [ ] View admin dashboard with stats
- [ ] Navigate to applications page

### Tasker Testing
- [ ] Login as tasker@demo.com (need to register first)
- [ ] Browse available projects
- [ ] Apply for a project with bid
- [ ] Receive approval notification
- [ ] View assigned projects
- [ ] Download project files

### Client Testing
- [ ] Login as client@demo.com
- [ ] See project in admin pipeline
- [ ] View tasker applications
- [ ] See project assigned to tasker
- [ ] Communicate with tasker

---

## Notes

1. **File Uploads**: Integrated with existing `/api/upload` endpoint for raw, preview, and completed files
2. **Notifications**: Created notification system that sends on every workflow transition
3. **Role-Based Access**: Routes use authentication middleware to ensure proper access control
4. **Scalability**: Database indexes should be added for frequently queried fields (workflowStatus, assignedTasker)
5. **Error Handling**: All routes include try-catch blocks with proper error responses
6. **Validation**: Input validation should be added using express-validator in production

---

## Quick Start

1. **Seed Database**:
   ```bash
   cd server && node seed.js
   ```

2. **Start Dev Server**:
   ```bash
   npm run dev
   ```

3. **Test Workflow**:
   - Login as admin: `admin@demo.com / admin1234`
   - View pending projects at `/admin/projects`
   - Approve project for taskers
   - Switch to tasker account (register one or login as `tasker@demo.com / tasker1234`)
   - Browse projects at `/tasker`
   - Apply for a project
   - Switch back to admin to review applications
