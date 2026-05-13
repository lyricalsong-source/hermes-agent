import React, { useState, useEffect, useCallback } from 'react';
import {
  Button,
  Form,
  Input,
  Select,
  Slider,
  Switch,
  Card,
  Tabs,
  message,
  Typography,
} from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface SettingsPageProps {
  onBack: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ onBack }) => {
  const [aiForm] = Form.useForm();
  const [feishuForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const aiConfig = await window.xiaoming.settings.get('ai_config');
    if (aiConfig) {
      aiForm.setFieldsValue(aiConfig);
    }
    const feishuConfig = await window.xiaoming.settings.get('feishu_config');
    if (feishuConfig) {
      feishuForm.setFieldsValue(feishuConfig);
    }
  };

  const saveAIConfig = useCallback(async () => {
    setLoading(true);
    try {
      const values = await aiForm.validateFields();
      await window.xiaoming.settings.set('ai_config', values);
      message.success('AI 配置已保存');
    } catch {
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  }, [aiForm]);

  const saveFeishuConfig = useCallback(async () => {
    setLoading(true);
    try {
      const values = await feishuForm.validateFields();
      await window.xiaoming.settings.set('feishu_config', values);
      message.success('飞书配置已保存');
    } catch {
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  }, [feishuForm]);

  const tabItems = [
    {
      key: 'ai',
      label: 'AI 配置',
      children: (
        <Card size="small">
          <Form form={aiForm} layout="vertical" size="small">
            <Form.Item
              name="provider"
              label="AI 服务商"
              initialValue="anthropic"
            >
              <Select>
                <Select.Option value="anthropic">
                  Anthropic (Claude)
                </Select.Option>
                <Select.Option value="openai">OpenAI</Select.Option>
                <Select.Option value="openrouter">OpenRouter</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="model"
              label="模型"
              initialValue="claude-sonnet-4-20250514"
            >
              <Input placeholder="claude-sonnet-4-20250514" />
            </Form.Item>
            <Form.Item
              name="apiKey"
              label="API Key"
              rules={[{ required: true, message: '请输入 API Key' }]}
            >
              <Input.Password placeholder="sk-..." />
            </Form.Item>
            <Form.Item name="baseUrl" label="自定义 Base URL">
              <Input placeholder="可选，用于代理或自定义端点" />
            </Form.Item>
            <Form.Item
              name="maxTokens"
              label="最大输出长度"
              initialValue={4096}
            >
              <Slider min={256} max={16384} step={256} />
            </Form.Item>
            <Form.Item
              name="temperature"
              label="Temperature"
              initialValue={0.7}
            >
              <Slider min={0} max={1} step={0.1} />
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={saveAIConfig}
                loading={loading}
              >
                保存 AI 配置
              </Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: 'feishu',
      label: '飞书配置',
      children: (
        <Card size="small">
          <Text type="secondary" style={{ display: 'block', marginBottom: 16, fontSize: 12 }}>
            请在飞书开放平台创建企业自建应用，获取 App ID 和 App Secret
          </Text>
          <Form form={feishuForm} layout="vertical" size="small">
            <Form.Item name="appId" label="App ID">
              <Input placeholder="飞书应用 App ID" />
            </Form.Item>
            <Form.Item name="appSecret" label="App Secret">
              <Input.Password placeholder="飞书应用 App Secret" />
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={saveFeishuConfig}
                loading={loading}
              >
                保存飞书配置
              </Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: 'about',
      label: '关于',
      children: (
        <Card size="small">
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background:
                  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                color: 'white',
                fontSize: 24,
                fontWeight: 'bold',
              }}
            >
              小
            </div>
            <div style={{ fontWeight: 600, fontSize: 16 }}>小明助手</div>
            <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
              版本 1.0.0
            </div>
            <div
              style={{ color: '#999', fontSize: 12, marginTop: 8, padding: '0 20px' }}
            >
              AI 驱动的桌面工作效率助手
              <br />
              集成智能聊天 · 工作总结 · 项目日程
            </div>
          </div>
        </Card>
      ),
    },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          padding: '8px 12px',
          borderBottom: '1px solid #e8e8e8',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Button icon={<ArrowLeftOutlined />} size="small" onClick={onBack} />
        <span style={{ fontWeight: 600 }}>设置</span>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 12 }}>
        <Tabs items={tabItems} size="small" />
      </div>
    </div>
  );
};

export default SettingsPage;
