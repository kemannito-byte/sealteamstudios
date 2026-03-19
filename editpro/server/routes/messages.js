const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// Helper function to create notification
const createNotification = async (recipientId, type, title, message, data = {}) => {
  try {
    const notification = new Notification({
      recipient: recipientId,
      type: type || 'new-message',
      title,
      message,
      read: false,
      ...data,
    });
    await notification.save();
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

// Get conversations for current user
router.get('/', auth, async (req, res) => {
  try {
    const { projectId } = req.query;
    const userId = req.user.id;

    let query = { participants: userId };
    if (projectId) {
      query.project = projectId;
    }

    const conversations = await Conversation.find(query)
      .populate('participants', 'name email avatar')
      .populate('project', 'title description')
      .populate('lastMessage')
      .sort({ lastMessageAt: -1 })
      .lean();

    // Add unread count for each conversation
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          'readBy.user': { $ne: userId },
          deletedAt: null,
        });
        return { ...conv, unreadCount };
      })
    );

    res.json(conversationsWithUnread);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ message: 'Error fetching conversations', error: error.message });
  }
});

// Get or create conversation for project
router.post('/get-or-create', auth, async (req, res) => {
  try {
    const { projectId, type } = req.body; // type: 'client-admin' or 'admin-tasker'
    const userId = req.user.id;

    if (!projectId || !type) {
      return res.status(400).json({ message: 'projectId and type are required' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Determine participants based on type
    let participants = [];
    let title = '';

    if (type === 'client-admin') {
      // Client and Admin
      participants = [project.client, project.admin || userId].filter(Boolean);
      title = `Project: ${project.title} - Client & Admin Chat`;
    } else if (type === 'admin-tasker') {
      // Admin and Tasker (if assigned)
      if (!project.assignedTasker) {
        return res.status(400).json({ message: 'No tasker assigned to this project' });
      }
      participants = [project.admin || userId, project.assignedTasker].filter(Boolean);
      title = `Project: ${project.title} - Admin & Tasker Chat`;
    }

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      project: projectId,
      type,
      participants: { $all: participants },
    });

    // If doesn't exist, create it
    if (!conversation) {
      conversation = new Conversation({
        project: projectId,
        participants,
        type,
        title,
        createdBy: userId,
        description: `${type.replace('-', ' & ')} conversation for ${project.title}`,
      });
      await conversation.save();
    }

    await conversation.populate('participants', 'name email avatar');
    await conversation.populate('project', 'title description');

    res.json(conversation);
  } catch (error) {
    console.error('Error getting/creating conversation:', error);
    res.status(500).json({ message: 'Error managing conversation', error: error.message });
  }
});

// Get messages for a conversation
router.get('/:conversationId/messages', auth, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { limit = 50, page = 1 } = req.query;
    const userId = req.user.id;

    // Check if user is participant
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const isParticipant = conversation.participants.some((p) => p.toString() === userId);
    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized to view messages' });
    }

    const skip = (page - 1) * limit;

    const messages = await Message.find({
      conversation: conversationId,
      deletedAt: null,
    })
      .populate('sender', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Message.countDocuments({
      conversation: conversationId,
      deletedAt: null,
    });

    // Mark messages as read
    await Message.updateMany(
      { conversation: conversationId, deletedAt: null },
      { $addToSet: { readBy: { user: userId, readAt: new Date() } } },
      { multi: true }
    );

    res.json({
      messages: messages.reverse(),
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Error fetching messages', error: error.message });
  }
});

// Send a message
router.post('/:conversationId/messages', auth, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content, attachments = [] } = req.body;
    const userId = req.user.id;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    // Check if user is participant
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const isParticipant = conversation.participants.some((p) => p.toString() === userId);
    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized to send messages' });
    }

    // Create message
    const message = new Message({
      conversation: conversationId,
      sender: userId,
      content: content.trim(),
      attachments,
    });

    await message.save();
    await message.populate('sender', 'name email avatar');

    // Update conversation
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: message._id,
      lastMessageAt: new Date(),
      $inc: { messageCount: 1 },
    });

    // Create notifications for other participants
    const sender = await User.findById(userId);
    for (const participantId of conversation.participants) {
      if (participantId.toString() !== userId) {
        await createNotification(
          participantId,
          'new-message',
          `New message from ${sender.name}`,
          content.substring(0, 100),
          {
            project: conversation.project,
            conversation: conversationId,
            actionUrl: `/portal/projects/${conversation.project}/chat/${conversationId}`,
          }
        );
      }
    }

    res.status(201).json(message);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Error sending message', error: error.message });
  }
});

// Mark all messages in conversation as read
router.put('/:conversationId/mark-read', auth, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;

    // Check if user is participant
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const isParticipant = conversation.participants.some((p) => p.toString() === userId);
    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Message.updateMany(
      { conversation: conversationId, deletedAt: null },
      {
        $addToSet: { readBy: { user: userId, readAt: new Date() } },
      }
    );

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({ message: 'Error marking messages as read', error: error.message });
  }
});

// Delete a message (soft delete)
router.delete('/:conversationId/messages/:messageId', auth, async (req, res) => {
  try {
    const { conversationId, messageId } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Only sender can delete
    if (message.sender.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to delete this message' });
    }

    message.deletedAt = new Date();
    await message.save();

    res.json({ message: 'Message deleted' });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ message: 'Error deleting message', error: error.message });
  }
});

// Get unread message count
router.get('/count/unread', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.find({ participants: userId }).lean();

    let totalUnread = 0;
    const unreadByConversation = {};

    for (const conv of conversations) {
      const unreadCount = await Message.countDocuments({
        conversation: conv._id,
        'readBy.user': { $ne: userId },
        deletedAt: null,
      });
      if (unreadCount > 0) {
        unreadByConversation[conv._id] = unreadCount;
        totalUnread += unreadCount;
      }
    }

    res.json({ totalUnread, byConversation: unreadByConversation });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ message: 'Error getting unread count', error: error.message });
  }
});

module.exports = router;
