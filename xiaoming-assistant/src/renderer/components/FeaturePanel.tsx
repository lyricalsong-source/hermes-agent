import React from 'react';
import {
  RobotOutlined,
  BarChartOutlined,
  CalendarOutlined,
} from '@ant-design/icons';

interface FeaturePanelProps {
  onNavigate: (page: string) => void;
}

const features = [
  {
    key: 'chat',
    icon: <RobotOutlined />,
    title: '小明聊天',
    color: '#667eea',
    path: '/chat',
  },
  {
    key: 'summary',
    icon: <BarChartOutlined />,
    title: '工作总结',
    color: '#52c41a',
    path: '/summary',
  },
  {
    key: 'schedule',
    icon: <CalendarOutlined />,
    title: '项目日程',
    color: '#faad14',
    path: '/schedule',
  },
];

const FeaturePanel: React.FC<FeaturePanelProps> = ({ onNavigate }) => {
  return (
    <div className="feature-panel">
      {features.map((feature) => (
        <div
          key={feature.key}
          className="feature-card"
          onClick={() => onNavigate(feature.path)}
          style={{ borderColor: feature.color }}
        >
          <span
            className="feature-card-icon"
            style={{ color: feature.color }}
          >
            {feature.icon}
          </span>
          <span className="feature-card-title">{feature.title}</span>
        </div>
      ))}
    </div>
  );
};

export default FeaturePanel;
