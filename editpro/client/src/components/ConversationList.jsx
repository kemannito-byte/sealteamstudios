import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, Archive, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import '../styles/ConversationList.css';

const ConversationList = ({ onSelectConversation }) => {
  const [conversations, setConversations] = useState([]);
  const [filteredConversations, setFilteredConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const navigate = useNavigate();

  // Fetch conversations
  useEffect(() => {
    fetchConversations();

    // Polling for new messages every 3 seconds
    const interval = setInterval(fetchConversations, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await axios.get('/api/messages', {
        params: { archived: showArchived },
      });
      setConversations(response.data);
      filterConversations(response.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter conversations by search term
  const filterConversations = (convs) => {
    const filtered = convs.filter((conv) => {
      const titleMatch = conv.title.toLowerCase().includes(searchTerm.toLowerCase());
      const participantMatch = conv.participants.some((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      const projectMatch = conv.project?.title
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

      return titleMatch || participantMatch || projectMatch;
    });

    setFilteredConversations(filtered);
  };

  // Handle search
  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    filterConversations(conversations);
  };

  if (loading) {
    return (
      <div className="conversations-container loading">
        <div className="spinner"></div>
        <p>Loading conversations...</p>
      </div>
    );
  }

  return (
    <div className="conversations-container">
      {/* Search Bar */}
      <div className="search-section">
        <div className="search-wrapper">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>
        <button
          className={`archive-toggle ${showArchived ? 'active' : ''}`}
          onClick={() => setShowArchived(!showArchived)}
          title={showArchived ? 'Show active' : 'Show archived'}
        >
          <Archive size={18} />
        </button>
      </div>

      {/* Conversations List */}
      <div className="conversations-list">
        {filteredConversations.length === 0 ? (
          <div className="no-conversations">
            <MessageSquare size={48} />
            <p>No conversations yet</p>
            <small>Start a new chat by visiting a project</small>
          </div>
        ) : (
          filteredConversations.map((conv) => (
            <div
              key={conv._id}
              className={`conversation-item ${conv.unreadCount > 0 ? 'unread' : ''}`}
              onClick={() => onSelectConversation(conv)}
            >
              <div className="conversation-content">
                <div className="conversation-header">
                  <h4 className="conversation-title">{conv.title}</h4>
                  {conv.unreadCount > 0 && (
                    <span className="unread-badge">{conv.unreadCount}</span>
                  )}
                </div>

                <p className="conversation-preview">
                  {conv.lastMessage?.content?.substring(0, 50) || 'No messages yet'}...
                </p>

                <div className="conversation-footer">
                  <span className="conversation-type">{conv.type.replace('-', ' & ')}</span>
                  <span className="conversation-time">
                    {formatTime(conv.lastMessageAt)}
                  </span>
                </div>

                <div className="conversation-participants">
                  {conv.participants.map((p) => (
                    <span key={p._id} className="participant-tag">
                      {p.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Helper function to format time
const formatTime = (timestamp) => {
  if (!timestamp) return '';

  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
};

export default ConversationList;
