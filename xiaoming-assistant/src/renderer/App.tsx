import React, { useState, useEffect, useCallback } from 'react';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import FloatingBall from './components/FloatingBall';
import FeaturePanel from './components/FeaturePanel';
import ChatPage from './pages/Chat/ChatPage';
import SummaryPage from './pages/Summary/SummaryPage';
import SchedulePage from './pages/Schedule/SchedulePage';
import SettingsPage from './pages/Settings/SettingsPage';

type Page = 'home' | 'chat' | 'summary' | 'schedule' | 'settings';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');

  // Check if this is the floating ball window
  const isBallWindow = window.location.hash.includes('/ball');

  useEffect(() => {
    if (!isBallWindow) {
      // Listen for navigation events from main process
      const unsubscribe = window.xiaoming.onNavigate((page: string) => {
        setCurrentPage(page.replace('/', '') as Page || 'home');
      });
      return unsubscribe;
    }
  }, [isBallWindow]);

  const handleNavigate = useCallback((page: string) => {
    setCurrentPage(page.replace('/', '') as Page);
  }, []);

  const handleBack = useCallback(() => {
    setCurrentPage('home');
  }, []);

  if (isBallWindow) {
    return <FloatingBall />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'chat':
        return <ChatPage onBack={handleBack} />;
      case 'summary':
        return <SummaryPage onBack={handleBack} />;
      case 'schedule':
        return <SchedulePage onBack={handleBack} />;
      case 'settings':
        return <SettingsPage onBack={handleBack} />;
      default:
        return (
          <div
            style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Title bar */}
            <div className="title-bar">
              <span style={{ fontSize: 14, fontWeight: 500 }}>小明助手</span>
              <div className="title-bar-buttons">
                <span
                  onClick={() => setCurrentPage('settings')}
                  style={{ cursor: 'pointer', fontSize: 12 }}
                >
                  设置
                </span>
              </div>
            </div>

            {/* Welcome area */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
              }}
            >
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background:
                    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: 32,
                  fontWeight: 'bold',
                }}
              >
                小
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 600, color: '#333' }}>
                  你好！我是小明
                </div>
                <div style={{ fontSize: 13, color: '#999', marginTop: 4 }}>
                  你的智能工作助手
                </div>
              </div>
              <FeaturePanel onNavigate={handleNavigate} />
            </div>
          </div>
        );
    }
  };

  return (
    <ConfigProvider locale={zhCN}>
      <div
        style={{
          height: '100vh',
          background: '#fff',
          borderRadius: 8,
          overflow: 'hidden',
        }}
      >
        {renderPage()}
      </div>
    </ConfigProvider>
  );
};

export default App;
