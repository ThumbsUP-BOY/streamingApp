import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginForm from './components/Auth/LoginForm';
import ChannelList from './components/Chat/ChannelList';
import ChatRoom from './components/Chat/ChatRoom';
import type { Channel } from './types';
import './App.css';

function ChatApp() {
  const { user, loading, signOut } = useAuth();
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <div className="chat-layout">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>실시간 채팅</h2>
          <div className="user-info">
            <span className="user-email">{user.email}</span>
            <button className="sign-out-btn" onClick={signOut}>
              로그아웃
            </button>
          </div>
        </div>
        <ChannelList
          selectedChannel={selectedChannel}
          onSelectChannel={setSelectedChannel}
        />
      </div>
      <div className="main-area">
        {selectedChannel ? (
          <ChatRoom channel={selectedChannel} />
        ) : (
          <div className="no-channel">
            <div className="no-channel-icon">💬</div>
            <h3>채널을 선택하세요</h3>
            <p>왼쪽 사이드바에서 채널을 선택하거나 새 채널을 만들어보세요.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ChatApp />
    </AuthProvider>
  );
}
