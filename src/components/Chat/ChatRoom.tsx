import { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import MessageBubble from './MessageBubble';
import type { Channel, Message } from '../../types';

interface ChatRoomProps {
  channel: Channel;
}

export default function ChatRoom({ channel }: ChatRoomProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 메시지 로드 + Realtime 구독
  useEffect(() => {
    setMessages([]);
    loadMessages();

    const subscription = supabase
      .channel(`messages:${channel.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `channel_id=eq.${channel.id}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          setMessages(prev => {
            // 중복 방지
            if (prev.some(m => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });
        }
      )
      .subscribe((status) => {
        console.log(`Realtime 구독 상태 [${channel.name}]:`, status);
      });

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [channel.id]);

  // 새 메시지 도착 시 자동 스크롤
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadMessages() {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('channel_id', channel.id)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('메시지 로드 실패:', error.message);
      return;
    }
    if (data) setMessages(data);
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !user || sending) return;

    setSending(true);
    const { error } = await supabase.from('messages').insert({
      channel_id: channel.id,
      user_id: user.id,
      user_email: user.email ?? 'unknown',
      content: input.trim(),
    });

    if (error) {
      console.error('메시지 전송 실패:', error.message);
      alert('메시지 전송에 실패했습니다.');
    } else {
      setInput('');
    }
    setSending(false);
  }

  return (
    <div className="chat-room">
      <div className="chat-room-header">
        <span className="channel-hash">#</span>
        <h3>{channel.name}</h3>
      </div>

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="no-channel">
            <p>아직 메시지가 없습니다. 첫 메시지를 보내보세요!</p>
          </div>
        ) : (
          messages.map(msg => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isMe={msg.user_id === user?.id}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="message-input-area">
        <form className="message-input-form" onSubmit={sendMessage}>
          <input
            type="text"
            placeholder={`#${channel.name}에 메시지 보내기`}
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={sending}
            autoFocus
          />
          <button type="submit" disabled={sending || !input.trim()}>
            {sending ? '전송 중...' : '전송'}
          </button>
        </form>
      </div>
    </div>
  );
}
