import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import type { Channel } from '../../types';

interface ChannelListProps {
  selectedChannel: Channel | null;
  onSelectChannel: (channel: Channel) => void;
}

export default function ChannelList({
  selectedChannel,
  onSelectChannel,
}: ChannelListProps) {
  const { user } = useAuth();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [newChannelName, setNewChannelName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadChannels();

    // 채널 목록 실시간 구독
    const subscription = supabase
      .channel('channels-list')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'channels' },
        (payload) => {
          const newChannel = payload.new as Channel;
          setChannels(prev => [...prev, newChannel]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  async function loadChannels() {
    const { data, error } = await supabase
      .from('channels')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('채널 목록 로드 실패:', error.message);
      return;
    }
    if (data) setChannels(data);
  }

  async function createChannel() {
    if (!newChannelName.trim() || !user) return;
    setCreating(true);

    const { error } = await supabase.from('channels').insert({
      name: newChannelName.trim(),
      created_by: user.id,
    });

    if (error) {
      console.error('채널 생성 실패:', error.message);
      alert('채널 생성에 실패했습니다.');
    } else {
      setNewChannelName('');
    }
    setCreating(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      createChannel();
    }
  }

  return (
    <div className="channel-list">
      <div className="channel-create">
        <input
          type="text"
          placeholder="새 채널 이름"
          value={newChannelName}
          onChange={e => setNewChannelName(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={creating}
        />
        <button onClick={createChannel} disabled={creating || !newChannelName.trim()}>
          +
        </button>
      </div>

      {channels.length === 0 ? (
        <div className="channel-empty">
          채널이 없습니다.<br />새 채널을 만들어보세요.
        </div>
      ) : (
        channels.map(channel => (
          <div
            key={channel.id}
            className={`channel-item ${selectedChannel?.id === channel.id ? 'active' : ''}`}
            onClick={() => onSelectChannel(channel)}
          >
            # {channel.name}
          </div>
        ))
      )}
    </div>
  );
}
