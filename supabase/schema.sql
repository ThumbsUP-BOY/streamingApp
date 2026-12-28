-- ============================================
-- 실시간 채팅 앱 — 데이터베이스 스키마
-- ============================================

-- 1. channels 테이블
CREATE TABLE IF NOT EXISTS channels (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. messages 테이블
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_id UUID NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  user_email TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. 인덱스
CREATE INDEX IF NOT EXISTS idx_messages_channel_id
  ON messages(channel_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at
  ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_messages_channel_created
  ON messages(channel_id, created_at);

-- 4. RLS 활성화
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- 5. channels RLS 정책
CREATE POLICY "channels_select_authenticated"
  ON channels FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "channels_insert_authenticated"
  ON channels FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "channels_update_owner"
  ON channels FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

CREATE POLICY "channels_delete_owner"
  ON channels FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- 6. messages RLS 정책
CREATE POLICY "messages_select_authenticated"
  ON messages FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "messages_insert_authenticated"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "messages_delete_own"
  ON messages FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 7. Realtime 설정
ALTER TABLE messages REPLICA IDENTITY FULL;
ALTER TABLE channels REPLICA IDENTITY FULL;

-- Supabase Realtime publication에 테이블 추가
-- (이미 추가되어 있으면 에러 무시)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE messages;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE channels;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;
