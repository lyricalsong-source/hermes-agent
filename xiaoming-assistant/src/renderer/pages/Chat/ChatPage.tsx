import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Button, Input, List, Empty, Spin, Tooltip } from 'antd';
import {
  SendOutlined,
  PlusOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { useChatStore } from '../../stores/chatStore';

const { TextArea } = Input;

interface ChatPageProps {
  onBack: () => void;
}

const ChatPage: React.FC<ChatPageProps> = ({ onBack }) => {
  const {
    sessions,
    currentSessionId,
    messages,
    isLoading,
    streamingContent,
    loadSessions,
    createSession,
    selectSession,
    deleteSession,
    sendMessage,
    stopGeneration,
    appendStreamingContent,
  } = useChatStore();

  const [input, setInput] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadSessions();
    const unsubscribe = window.xiaoming.chat.onStream((data) => {
      if (data.sessionId === currentSessionId) {
        appendStreamingContent(data.token);
      }
    });
    return unsubscribe;
  }, [currentSessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    await sendMessage(trimmed);
  }, [input, isLoading, sendMessage]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      {/* Session sidebar */}
      {showSidebar && (
        <div
          style={{
            width: 200,
            borderRight: '1px solid #e8e8e8',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              padding: '8px',
              borderBottom: '1px solid #e8e8e8',
              display: 'flex',
              gap: 4,
            }}
          >
            <Button
              icon={<ArrowLeftOutlined />}
              size="small"
              onClick={onBack}
            />
            <Button
              icon={<PlusOutlined />}
              size="small"
              onClick={() => createSession()}
              style={{ flex: 1 }}
            >
              新对话
            </Button>
          </div>
          <div style={{ flex: 1, overflow: 'auto' }}>
            <List
              size="small"
              dataSource={sessions}
              renderItem={(session) => (
                <List.Item
                  onClick={() => selectSession(session.id)}
                  style={{
                    cursor: 'pointer',
                    padding: '8px 12px',
                    background:
                      session.id === currentSessionId
                        ? '#e6f4ff'
                        : 'transparent',
                  }}
                  actions={[
                    <Tooltip title="删除" key="delete">
                      <DeleteOutlined
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSession(session.id);
                        }}
                        style={{ color: '#999', fontSize: 12 }}
                      />
                    </Tooltip>,
                  ]}
                >
                  <div
                    style={{
                      fontSize: 13,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {session.title}
                  </div>
                </List.Item>
              )}
            />
          </div>
        </div>
      )}

      {/* Chat area */}
      <div className="chat-container" style={{ flex: 1 }}>
        <div className="chat-messages">
          {messages.length === 0 && !isLoading && (
            <Empty
              description="开始和小明聊天吧！"
              style={{ marginTop: 80 }}
            />
          )}
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-message ${msg.role}`}>
              <div className="chat-message-bubble">{msg.content}</div>
            </div>
          ))}
          {isLoading && streamingContent && (
            <div className="chat-message assistant">
              <div className="chat-message-bubble">{streamingContent}</div>
            </div>
          )}
          {isLoading && !streamingContent && (
            <div
              style={{ display: 'flex', justifyContent: 'center', padding: 16 }}
            >
              <Spin tip="小明正在思考..." />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-area">
          <TextArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入消息，按 Enter 发送..."
            autoSize={{ minRows: 1, maxRows: 4 }}
            disabled={isLoading}
          />
          {isLoading ? (
            <Button
              icon={<StopOutlined />}
              onClick={stopGeneration}
              danger
            />
          ) : (
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSend}
              disabled={!input.trim()}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderColor: 'transparent',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
