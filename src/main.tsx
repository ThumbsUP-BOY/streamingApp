import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root')!);

async function start() {
  try {
    const { default: App } = await import('./App');
    root.render(<App />);
  } catch (error) {
    console.error('앱 초기화 실패', error);
    const missingConfig = !import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY;
    root.render(
      <main role="alert" style={{ maxWidth: 480, margin: '15vh auto', padding: 24, fontFamily: 'system-ui' }}>
        <h1>실시간 채팅</h1>
        <p>{missingConfig
          ? 'Supabase 연결 설정이 필요합니다. 관리자가 프로젝트 URL과 공개 키를 등록한 후 다시 배포해야 합니다.'
          : '앱을 시작하지 못했습니다. 페이지를 새로고침해 주세요.'}</p>
      </main>
    );
  }
}

void start();

