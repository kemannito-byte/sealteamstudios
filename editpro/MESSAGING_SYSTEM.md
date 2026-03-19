# EditPro Communication System - Messaging Implementation Guide

## Overview

A comprehensive real-time and asynchronous messaging system has been integrated into EditPro, enabling seamless communication between:
- **Clients ↔ Admins** - Project discussions and clarifications
- **Admins ↔ Taskers** - Work instructions and feedback
- All conversations are **project-specific** and support text messages

---

## System Architecture

### Database Models

#### **Conversation Model**
Represents a communication thread for a project between specific users.

```javascript
{
  _id: ObjectId,
  project: ObjectId (ref: Project),
  participants: [ObjectId] (ref: User),
  type: 'client-admin' | 'admin-tasker' | 'group',
  title: String,
  description: String,
  createdBy: ObjectId (ref: User),
  lastMessage: ObjectId (ref: Message),
  lastMessageAt: Date,
  messageCount: Number,
  archived: Boolean,
  pinnedMessages: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

#### **Message Model**
Individual messages within a conversation.

```javascript
{
  _id: ObjectId,
  conversation: ObjectId (ref: Conversation),
  sender: ObjectId (ref: User),
  content: String (required),
  attachments: [
    {
      fileName: String,
      fileUrl: String,
      fileType: String,
      fileSize: Number
    }
  ],
  readBy: [
    {
      user: ObjectId (ref: User),
      readAt: Date
    }
  ],
  edited: Boolean,
  editedAt: Date,
  deletedAt: Date,  // Soft delete
  createdAt: Date,
  updatedAt: Date
}
```

---

## API Endpoints

### Base URL
```
/api/messages
```

### 1. Get All Conversations
**Endpoint:** `GET /api/messages`  
**Authentication:** Required (JWT)  
**Query Parameters:**
- `projectId` (optional) - Filter by specific project

**Response:**
```javascript
[
  {
    _id: "conv123",
    title: "Project: Wedding - Client & Admin Chat",
    type: "client-admin",
    participants: [{_id, name, email, avatar}],
    lastMessage: {content, createdAt},
    lastMessageAt: "2025-03-19T10:30:00Z",
    unreadCount: 2,
    createdAt: "2025-03-15T08:00:00Z"
  },
  ...
]
```

### 2. Get or Create Conversation
**Endpoint:** `POST /api/messages/get-or-create`  
**Authentication:** Required  
**Body:**
```javascript
{
  projectId: "proj123",    // Required
  type: "client-admin"     // 'client-admin' or 'admin-tasker', required
}
```

**Response:**
```javascript
{
  _id: "conv123",
  project: {_id, title, description},
  participants: [{_id, name, email, avatar}],
  type: "client-admin",
  title: "Project: Smith-Jones Wedding - Client & Admin Chat",
  createdBy: "user123",
  messageCount: 0,
  archived: false,
  createdAt: "2025-03-19T10:00:00Z"
}
```

### 3. Get Messages for Conversation
**Endpoint:** `GET /api/messages/:conversationId/messages`  
**Authentication:** Required  
**Query Parameters:**
- `limit` (default: 50) - Number of messages per page
- `page` (default: 1) - Page number

**Response:**
```javascript
{
  messages: [
    {
      _id: "msg123",
      sender: {_id, name, email, avatar},
      content: "This is my message",
      attachments: [],
      readBy: [{user: "user123", readAt: "2025-03-19T10:30:00Z"}],
      createdAt: "2025-03-19T10:25:00Z"
    },
    ...
  ],
  total: 45,
  page: 1,
  totalPages: 1
}
```

### 4. Send Message
**Endpoint:** `POST /api/messages/:conversationId/messages`  
**Authentication:** Required  
**Body:**
```javascript
{
  content: "Hello! How are the edits going?",
  attachments: []  // Optional file attachments
}
```

**Response:**
```javascript
{
  _id: "msg124",
  conversation: "conv123",
  sender: {_id, name, email, avatar},
  content: "Hello! How are the edits going?",
  attachments: [],
  readBy: [{user: "sender_id", readAt: "2025-03-19T10:35:00Z"}],
  createdAt: "2025-03-19T10:35:00Z"
}
```

**Note:** Sending a message automatically:
- Marks all previous messages as read for the sender
- Creates a notification for all other participants
- Updates the conversation's `lastMessage` and `lastMessageAt`

### 5. Mark Messages as Read
**Endpoint:** `PUT /api/messages/:conversationId/mark-read`  
**Authentication:** Required  
**Response:**
```javascript
{
  message: "Messages marked as read"
}
```

### 6. Delete Message (Soft Delete)
**Endpoint:** `DELETE /api/messages/:conversationId/messages/:messageId`  
**Authentication:** Required  
**Permissions:** Only sender can delete
**Response:**
```javascript
{
  message: "Message deleted"
}
```

### 7. Get Unread Message Count
**Endpoint:** `GET /api/messages/count/unread`  
**Authentication:** Required  
**Response:**
```javascript
{
  totalUnread: 5,
  byConversation: {
    "conv123": 3,
    "conv456": 2
  }
}
```

---

## Frontend Components

### ChatInterface
Main messaging interface for project-specific conversations.

**Props:**
```javascript
<ChatInterface
  projectId="proj123"                    // Project ID
  conversationType="client-admin"        // 'client-admin' or 'admin-tasker'
  currentUserId="user123"               // Current user ID
  currentUserRole="admin"               // User's role
/>
```

**Features:**
- Automatic conversation creation/retrieval
- Real-time message display
- Message sender information and timestamps
- Read status indicators
- Delete message functionality
- Typing indicator (placeholder for enhancement)
- File attachment display
- Auto-scroll to latest message

**Styling:**
- `styles/ChatInterface.css` - Complete chat styling with responsive design
- Gradient header with participant list
- Bubble-style messages (different styles for sender vs recipient)
- Clean input interface with send button
- Read status indicators

### ConversationList
Sidebar component showing all user conversations.

**Props:**
```javascript
<ConversationList
  onSelectConversation={(conv) => handleSelect(conv)}
/>
```

**Features:**
- Search conversations by title, participant, or project
- Filter by archived status
- Unread message badge
- Last message preview
- Conversation type indicator
- Participant tags
- Auto-refresh every 3 seconds

**Styling:**
- `styles/ConversationList.css` - Responsive list with search bar
- Unread conversation highlighting
- Message preview with ellipsis
- Timestamp formatting (Today, Yesterday, or date)

### MessagesPage
Full-screen messaging interface combining conversation list and chat.

**Route:** `/portal/messages` (Client), `/admin/messages` (Admin), `/tasker/messages` (Tasker)

**Components Used:**
- ConversationList (left panel)
- ChatInterface (right panel)
- Empty state when no conversation selected

---

## Navigation Integration

Messages are now accessible via the main portal navigation:

**Client Portal:**
- Menu item: "Messages" (with MessageCircle icon)
- Route: `/portal/messages`

**Admin Portal:**
- Menu item: "Messages" (with MessageCircle icon)
- Route: `/admin/messages`

**Tasker Portal:**
- Menu item: "Messages" (with MessageCircle icon)
- Route: `/tasker/messages`

---

## In-Project Chat

Every project detail page now includes a **Messages tab** with embedded ChatInterface:

1. **Client View:**
   - Opens `client-admin` conversation type
   - Can communicate directly with admin
   - Route: `/portal/projects/:id` (Messages tab)

2. **Admin View (viewing client project):**
   - Opens `client-admin` conversation type
   - Route: `/admin/projects/:id` (Messages tab)

3. **Admin View (viewing tasker project):**
   - Opens `admin-tasker` conversation type
   - Route: `/admin/projects/:id` (Messages tab)

---

## Notification Integration

**Notification Events:**
- Message sent to other participants
- Notification type: `'message'`
- Includes message preview (first 100 characters)
- Action URL links to specific conversation in Messages page
- Recipients: All conversation participants except sender

**Notification Data:**
```javascript
{
  recipient: ObjectId,
  type: 'message',
  title: "New message from Sarah Mitchell",
  message: "Hi! I have 487 wedding photos from the Smith-Jones wedding...",
  read: false,
  project: ObjectId,
  conversation: ObjectId,
  actionUrl: "/portal/messages"
}
```

---

## Workflow: Project Lifecycle Communication

### 1. **Project Upload → Admin Review** (Client-Admin Chat)
```
Client: "Hi! I have 487 wedding photos ready for editing."
Admin: "Great! Send them over and I'll get started."
[Conversation appears in both clients' message list]
```

### 2. **Tasker Assignment** (Admin-Tasker Chat)
```
Admin: "Hey Alex! You're assigned to the Smith-Jones wedding project."
Tasker: "Got it! I'll start on the edits right away."
[New conversation created automatically when tasker is assigned]
```

### 3. **Ongoing Work Communication**
```
Tasker: "Question about the skin tone edits - client prefers warmer tones?"
Admin: "Yes, warmer tones would be better. Keep references to Jose Villa."
[Continuous real-time feedback during project execution]
```

### 4. **Work Delivery** (Admin-Tasker)
```
Tasker: "I've uploaded the completed files for review."
Admin: "Thanks! I'll review and get back to you within 24 hours."
```

---

## Testing the System

### Test Credentials
```
Admin:  admin@demo.com / admin1234
Client: client@demo.com / demo1234
Tasker: tasker@demo.com / tasker1234
```

### Test Workflow

**Step 1: Login as Client**
1. Go to `http://localhost:5173`
2. Login with `client@demo.com / demo1234`
3. Navigate to **Portal → Messages** or **Projects → [Project Name] → Messages Tab**

**Step 2: View Existing Conversations**
- You should see 3 conversations (pre-seeded with sample messages)
- Click a conversation to view message history
- Messages include admin responses

**Step 3: Send New Message**
1. In ChatInterface, type in message input
2. Click Send or press Enter
3. Message appears in view with your avatar
4. Timestamp shows (Today HH:MM)

**Step 4: Login as Admin (Other Browser/Tab)**
1. Open incognito window or different browser
2. Login with `admin@demo.com / admin1234`
3. Navigate to `/admin/messages`
4. Refresh - you should see the new message from client
5. Status shows as "Read" (✓✓) for both participants

**Step 5: Admin-Tasker Chat**
1. Stay logged in as Admin
2. Go to **Admin → Projects → [Project 2] → Messages Tab**
3. Chat appears as `admin-tasker` type
4. View conversation between admin and assigned tasker (from seed)
5. Send a message - it will auto-sync for tasker's view

**Step 6: Verify Notifications**
1. After sending message as Admin to Tasker
2. Check Admin → Notifications
3. Should see notification for each recipient participant

---

## Key Features

✅ **Project-Specific Conversations** - Each conversation is tied to a project  
✅ **Role-Based Access** - Client-Admin and Admin-Tasker separate chat threads  
✅ **Real-Time Display** - Messages appear instantly (polling every ~3 seconds)  
✅ **Read Status** - Track which participants have read messages  
✅ **Message History** - All messages persist with full history  
✅ **Soft Deletes** - Deleted messages remain in DB but marked as deleted  
✅ **Notifications** - Each message sends notification to other participants  
✅ **Multi-Device Sync** - Changes sync when switching browsers/devices (via polling)  
✅ **Responsive Design** - Works on desktop, tablet, and mobile  
✅ **Message Search** - Find conversations by title, participant, or project  

---

## Future Enhancements

- [ ] **WebSocket Support** - Real-time messaging without polling
- [ ] **Typing Indicators** - Show when someone is typing
- [ ] **Message Reactions** - Emoji reactions to messages
- [ ] **File Attachments** - Upload files with messages
- [ ] **Message Editing** - Edit sent messages
- [ ] **Pinned Messages** - Pin important messages
- [ ] **Message Threads** - Reply to specific messages
- [ ] **Group Chats** - Three-way conversations
- [ ] **Voice/Video** - Audio and video call integration
- [ ] **Message Encryption** - End-to-end encryption
- [ ] **Read Receipts** - Timestamps for when messages were read
- [ ] **Message Forwarding** - Forward messages to other conversations

---

## Database Indexes

For optimal performance with large message volumes, the following indexes are already created:

**Message Indexes:**
```javascript
{ conversation: 1, createdAt: -1 }  // Query messages by conversation
{ sender: 1 }                        // Query messages by sender
```

**Conversation Indexes:**
```javascript
{ project: 1 }                       // Query conversations by project
{ participants: 1 }                  // Query conversations by participant
{ lastMessageAt: -1 }               // Sort conversations by activity
{ project: 1, type: 1 }             // Compound index for filtering
```

---

## Error Handling

The system handles common errors gracefully:

- **401 Unauthorized** - User not authenticated
- **403 Forbidden** - User not participant in conversation
- **404 Not Found** - Conversation or message doesn't exist
- **400 Bad Request** - Missing required fields
- **500 Server Error** - Database or server issues

All error responses follow consistent format:
```javascript
{
  message: "Error description",
  error: "Details if available"
}
```

---

## Security Considerations

✅ **Authentication Required** - All endpoints require valid JWT token  
✅ **Authorization Checks** - Users can only access conversations they're in  
✅ **Soft Deletes** - Messages can't be permanently destroyed (audit trail)  
✅ **Input Validation** - All inputs sanitized and validated  
✅ **Rate Limiting** - Ready for implementation on production  
✅ **XSS Protection** - Message content rendered safely in React  

---

## Performance Notes

- **Message Pagination** - Loads 50 messages per page (configurable)
- **Conversation Polling** - Refreshes every 3 seconds (configurable)
- **Lazy Loading** - Messages only load when opened
- **Database Queries** - Optimized with indexes and lean queries
- **Frontend Caching** - Conversation list cached in component state

For production deployment, consider:
- Implementing Redis caching for frequently accessed conversations
- Adding Elasticsearch for full-text message search
- Setting up CDN for any file attachments
- Implementing message archival for old conversations
