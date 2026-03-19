import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import ConversationList from '../components/ConversationList';
import ChatInterface from '../components/ChatInterface';
import { useAuth } from '../context/AuthContext';
import '../styles/MessagesPage.css';

const MessagesPage = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState(null);

  return (
    <div className="messages-page">
      <div className="messages-container-main">
        {/* Conversations List */}
        <div className="conversations-panel">
          <div className="panel-header">
            <h2>Messages</h2>
            <p className="panel-subtitle">All conversations</p>
          </div>
          <ConversationList onSelectConversation={setSelectedConversation} />
        </div>

        {/* Chat Interface */}
        <div className="chat-panel">
          {selectedConversation ? (
            <ChatInterface
              projectId={selectedConversation.project._id}
              conversationType={selectedConversation.type}
              currentUserId={user?._id}
              currentUserRole={user?.role}
            />
          ) : (
            <div className="no-conversation-selected">
              <div className="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                <h3>Select a conversation</h3>
                <p>Choose from your conversations to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
