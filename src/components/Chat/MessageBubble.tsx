import type { Message } from '../../types';

interface MessageBubbleProps {
  message: Message;
  isMe: boolean;
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;

  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;

  return date.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getDisplayName(email: string): string {
  return email.split('@')[0];
}

export default function MessageBubble({ message, isMe }: MessageBubbleProps) {
  return (
    <div className={`message-wrapper ${isMe ? 'mine' : 'others'}`}>
      {!isMe && (
        <span className="message-sender">
          {getDisplayName(message.user_email)}
        </span>
      )}
      <div className={`message-bubble ${isMe ? 'mine' : 'others'}`}>
        {message.content}
      </div>
      <span className="message-time">{formatTime(message.created_at)}</span>
    </div>
  );
}
