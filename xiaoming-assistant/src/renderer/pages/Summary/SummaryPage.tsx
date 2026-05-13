import React, { useState, useCallback } from 'react';
import {
  Button,
  DatePicker,
  Card,
  Tabs,
  Empty,
  Spin,
  message,
  Space,
  Switch,
  Typography,
} from 'antd';
import {
  ArrowLeftOutlined,
  FileTextOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { RangePicker } = DatePicker;
const { Paragraph } = Typography;

interface SummaryPageProps {
  onBack: () => void;
}

interface SummaryData {
  id: string;
  date: string;
  type: string;
  content: string;
  items: Array<{
    id: string;
    content: string;
    category: string;
    visible: boolean;
    source: string;
  }>;
}

const SummaryPage: React.FC<SummaryPageProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    try {
      let range: { start: string; end: string } | undefined;

      switch (activeTab) {
        case 'daily':
          range = { start: selectedDate.format('YYYY-MM-DD'), end: selectedDate.format('YYYY-MM-DD') };
          break;
        case 'weekly':
          range = {
            start: selectedDate.startOf('week').format('YYYY-MM-DD'),
            end: selectedDate.endOf('week').format('YYYY-MM-DD'),
          };
          break;
        case 'monthly':
          range = { start: selectedDate.format('YYYY-MM'), end: selectedDate.format('YYYY-MM') };
          break;
        case 'custom':
          if (!dateRange) {
            message.warning('请选择日期范围');
            setIsLoading(false);
            return;
          }
          range = {
            start: dateRange[0].format('YYYY-MM-DD'),
            end: dateRange[1].format('YYYY-MM-DD'),
          };
          break;
      }

      const result = await window.xiaoming.summary.generate(activeTab, range);
      if (result.success && result.data) {
        setSummary(result.data as SummaryData);
      } else {
        message.error((result as { error?: string }).error || '生成失败');
      }
    } catch (error) {
      message.error('生成总结时出错');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, selectedDate, dateRange]);

  const handleExport = useCallback(async () => {
    if (!summary) return;
    const result = await window.xiaoming.summary.export(summary.id, 'md');
    if (result.success && result.content) {
      // Copy to clipboard
      navigator.clipboard.writeText(result.content);
      message.success('已复制到剪贴板');
    }
  }, [summary]);

  const handleToggleVisible = useCallback(
    async (itemId: string, visible: boolean) => {
      await window.xiaoming.summary.toggleVisible(itemId, visible);
      if (summary) {
        setSummary({
          ...summary,
          items: summary.items.map((item) =>
            item.id === itemId ? { ...item, visible } : item,
          ),
        });
      }
    },
    [summary],
  );

  const tabItems = [
    { key: 'daily', label: '日报' },
    { key: 'weekly', label: '周报' },
    { key: 'monthly', label: '月报' },
    { key: 'custom', label: '自定义' },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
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
        <span style={{ fontWeight: 600 }}>工作总结</span>
      </div>

      {/* Tabs */}
      <div style={{ padding: '0 12px' }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="small"
        />
      </div>

      {/* Controls */}
      <div
        style={{
          padding: '0 12px 8px',
          display: 'flex',
          gap: 8,
          alignItems: 'center',
        }}
      >
        {activeTab === 'custom' ? (
          <RangePicker
            size="small"
            value={dateRange}
            onChange={(dates) =>
              setDateRange(dates as [Dayjs, Dayjs] | null)
            }
          />
        ) : (
          <DatePicker
            size="small"
            value={selectedDate}
            onChange={(date) => date && setSelectedDate(date)}
            picker={activeTab === 'monthly' ? 'month' : activeTab === 'weekly' ? 'week' : 'date'}
          />
        )}
        <Button
          type="primary"
          size="small"
          icon={<FileTextOutlined />}
          onClick={handleGenerate}
          loading={isLoading}
        >
          生成
        </Button>
        {summary && (
          <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={handleExport}
          >
            导出
          </Button>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: '0 12px 12px' }}>
        {isLoading ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
            }}
          >
            <Spin tip="AI 正在生成总结..." />
          </div>
        ) : summary ? (
          <Card size="small">
            <Paragraph
              style={{ whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.8 }}
            >
              {summary.content}
            </Paragraph>

            {summary.items.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: 8,
                    fontSize: 13,
                  }}
                >
                  工作项展示控制：
                </div>
                {summary.items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '4px 0',
                      opacity: item.visible ? 1 : 0.5,
                    }}
                  >
                    <Switch
                      size="small"
                      checked={item.visible}
                      onChange={(checked) =>
                        handleToggleVisible(item.id, checked)
                      }
                    />
                    <span style={{ fontSize: 12 }}>
                      [{item.category}] {item.content}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        ) : (
          <Empty description="选择日期并点击生成" style={{ marginTop: 60 }} />
        )}
      </div>
    </div>
  );
};

export default SummaryPage;
