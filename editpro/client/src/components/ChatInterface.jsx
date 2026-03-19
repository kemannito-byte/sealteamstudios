import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Paperclip, Trash2, Calendar, Clock } from 'lucide-react';
import '../styles/ChatInterface.css';

const ChatInterface = ({ projectId, conversationType = 'client-admin', currentUserId, currentUserRole }) => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  // Fetch or create conversation on mount
  useEffect(() => {
    const initializeChat = async () => {
      try {
        setLoading(true);
        const response = await axios.post('/api/messages/get-or-create', {
          projectId,
          type: conversationType,
        });
        setSelectedConversation(response.data);
        fetchMessages(response.data._id);
      } catch (error) {
        console.error('Error initializing chat:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeChat();
  }, [projectId, conversationType]);

  // Fetch messages for a conversation
  const fetchMessages = async (conversationId) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/messages/${conversationId}/messages`, {
        params: { limit: 50, page: 1 },
      });
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      setSending(true);
      const response = await axios.post(`/api/messages/${selectedConversation._id}/messages`, {
        content: newMessage,
        attachments: [],
      });
      setMessages([...messages, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  // Delete message
  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;

    try {
      await axios.delete(
        `/api/messages/${selectedConversation._id}/messages/${messageId}`
      );
      setMessages(messages.filter((msg) => msg._id !== messageId));
    } catch (error) {
      console.error('Error deleting message:', error);
      alert('Failed to delete message');
    }
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday ' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });
    }
  };

  if (loading && !selectedConversation) {
    return (
      <div className="chat-container loading">
        <div className="spinner"></div>
        <p>Loading conversation...</p>
      </div>
    );
  }

  return (
    <div className="chat-container">
      {/* Chat Header */}
      <div className="chat-header">
        <div className="chat-header-info">
          <h3>{selectedConversation?.title || 'Chat'}</h3>
          <p className="chat-participants">
            {selectedConversation?.participants?.map((p) => p.name).join(', ')}
          </p>
        </div>
      </div>

      {/* Messages List */}
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="no-messages">
            <Calendar size={48} />
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const isCurrentUser = message.sender._id === currentUserId;
            const showSenderInfo =
              index === 0 || messages[index - 1]?.sender._id !== message.sender._id;

            return (
              <div
                key={message._id}
                className={`message-group ${isCurrentUser ? 'own' : 'other'}`}
              >
                {showSenderInfo && (
                  <div className="message-sender-info">
                    <img
                      src={message.sender.avatar || 'https://via.placeholder.com/32'}
                      alt={message.sender.name}
                      className="avatar-small"
                    />
                    <span className="sender-name">{message.sender.name}</span>
                  </div>
                )}

                <div className={`message-bubble ${isCurrentUser ? 'own' : 'other'}`}>
                  <p className="message-content">{message.content}</p>

                  {/* Attachments */}
                  {message.attachments?.length > 0 && (
                    <div className="message-attachments">
                      {message.attachments.map((att, i) => (
                        <a
                          key={i}
                          href={att.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="attachment-link"
                        >
                          <Paperclip size={14} />
                          {att.fileName}
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="message-meta">
                    <span className="timestamp">
                      <Clock size={12} />
                      {formatTime(message.createdAt)}
                    </span>

                    {isCurrentUser && (
                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteMessage(message._id)}
                        title="Delete message"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}

                    {/* Read status */}
                    {isCurrentUser && message.readBy?.length > 1 && (
                      <span className="read-status">✓✓ Read</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form className="message-input-form" onSubmit={handleSendMessage}>
        <div className="input-wrapper">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message... (Shift+Enter for new line)"
            className="message-input"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
            disabled={sending}
          />
          <button
            type="button"
            className="attach-button"
            title="Attach file"
            onClick={() => alert('File attachment coming soon!')}
          >
            <Paperclip size={20} />
          </button>
        </div>
        <button
          type="submit"
          className="send-button"
          disabled={!newMessage.trim() || sending}
          title="Send message"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default ChatInterface;
