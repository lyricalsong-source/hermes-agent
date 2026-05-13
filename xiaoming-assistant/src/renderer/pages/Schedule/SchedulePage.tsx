import React, { useEffect, useState, useCallback } from 'react';
import {
  Button,
  DatePicker,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  Empty,
  Tooltip,
  Space,
  Segmented,
} from 'antd';
import {
  ArrowLeftOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  UnorderedListOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { useScheduleStore } from '../../stores/scheduleStore';
import { ROLES, CDT_PHASES } from '../../../shared/constants';

interface SchedulePageProps {
  onBack: () => void;
}

const QUADRANT_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: '重要且紧急', color: '#ff4d4f' },
  2: { label: '重要不紧急', color: '#faad14' },
  3: { label: '紧急不重要', color: '#1890ff' },
  4: { label: '不重要不紧急', color: '#d9d9d9' },
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'default',
  in_progress: 'processing',
  completed: 'success',
  overdue: 'error',
};

const STATUS_LABELS: Record<string, string> = {
  pending: '未开始',
  in_progress: '进行中',
  completed: '已完成',
  overdue: '已延期',
};

const SchedulePage: React.FC<SchedulePageProps> = ({ onBack }) => {
  const {
    quadrants,
    selectedDate,
    viewMode,
    setSelectedDate,
    setViewMode,
    loadQuadrant,
    addTask,
    updateTask,
    deleteTask,
  } = useScheduleStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Record<string, unknown> | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadQuadrant();
  }, []);

  const handleAddTask = useCallback(async () => {
    try {
      const values = await form.validateFields();
      if (editingTask) {
        await updateTask(editingTask.id as string, values);
      } else {
        await addTask({
          ...values,
          startDate: values.startDate?.format('YYYY-MM-DD'),
          dueDate: values.dueDate?.format('YYYY-MM-DD'),
        });
      }
      setShowAddModal(false);
      setEditingTask(null);
      form.resetFields();
    } catch {
      // Validation failed
    }
  }, [form, editingTask, addTask, updateTask]);

  const handleEdit = useCallback(
    (task: Record<string, unknown>) => {
      setEditingTask(task);
      form.setFieldsValue({
        ...task,
        startDate: task.startDate ? dayjs(task.startDate as string) : undefined,
        dueDate: task.dueDate ? dayjs(task.dueDate as string) : undefined,
      });
      setShowAddModal(true);
    },
    [form],
  );

  const handleDelete = useCallback(
    async (taskId: string) => {
      Modal.confirm({
        title: '确认删除',
        content: '确定要删除这个任务吗？',
        onOk: () => deleteTask(taskId),
      });
    },
    [deleteTask],
  );

  const renderTask = (task: Record<string, unknown>) => (
    <div key={task.id as string} className="task-item">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span className="task-item-title">{task.title as string}</span>
        <Space size={4}>
          <Tooltip title="编辑">
            <EditOutlined
              onClick={() => handleEdit(task)}
              style={{ fontSize: 12, color: '#999', cursor: 'pointer' }}
            />
          </Tooltip>
          <Tooltip title="删除">
            <DeleteOutlined
              onClick={() => handleDelete(task.id as string)}
              style={{ fontSize: 12, color: '#999', cursor: 'pointer' }}
            />
          </Tooltip>
        </Space>
      </div>
      <div
        className={`task-item-due ${task.status === 'overdue' ? 'overdue' : ''}`}
      >
        截止: {task.dueDate as string}
        <Tag
          color={STATUS_COLORS[task.status as string]}
          style={{ marginLeft: 4, fontSize: 10 }}
        >
          {STATUS_LABELS[task.status as string]}
        </Tag>
      </div>
    </div>
  );

  const allTasks = Object.values(quadrants).flat();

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
        <span style={{ fontWeight: 600, flex: 1 }}>项目日程</span>
        <Segmented
          size="small"
          value={viewMode}
          onChange={(v) => setViewMode(v as 'quadrant' | 'list')}
          options={[
            { value: 'quadrant', icon: <AppstoreOutlined /> },
            { value: 'list', icon: <UnorderedListOutlined /> },
          ]}
        />
      </div>

      {/* Controls */}
      <div
        style={{
          padding: '8px 12px',
          display: 'flex',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <DatePicker
          size="small"
          value={dayjs(selectedDate)}
          onChange={(date) => date && setSelectedDate(date.format('YYYY-MM-DD'))}
        />
        <Button
          type="primary"
          size="small"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingTask(null);
            form.resetFields();
            setShowAddModal(true);
          }}
        >
          添加任务
        </Button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {viewMode === 'quadrant' ? (
          <div className="quadrant-grid">
            {[1, 2, 3, 4].map((q) => (
              <div key={q} className={`quadrant-cell q${q}`}>
                <div className="quadrant-label">
                  {QUADRANT_LABELS[q].label}
                </div>
                {quadrants[q]?.length > 0 ? (
                  quadrants[q].map((task: Record<string, unknown>) =>
                    renderTask(task),
                  )
                ) : (
                  <div
                    style={{
                      textAlign: 'center',
                      color: '#ccc',
                      fontSize: 12,
                      marginTop: 16,
                    }}
                  >
                    暂无任务
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: 12, overflow: 'auto', height: '100%' }}>
            {allTasks.length > 0 ? (
              allTasks.map((task: Record<string, unknown>) =>
                renderTask(task),
              )
            ) : (
              <Empty description="暂无任务" style={{ marginTop: 60 }} />
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Task Modal */}
      <Modal
        title={editingTask ? '编辑任务' : '添加任务'}
        open={showAddModal}
        onOk={handleAddTask}
        onCancel={() => {
          setShowAddModal(false);
          setEditingTask(null);
        }}
        width={360}
      >
        <Form form={form} layout="vertical" size="small">
          <Form.Item
            name="title"
            label="任务名称"
            rules={[{ required: true, message: '请输入任务名称' }]}
          >
            <Input placeholder="输入任务名称" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} placeholder="任务描述（可选）" />
          </Form.Item>
          <Form.Item name="role" label="角色">
            <Select placeholder="选择角色" allowClear>
              {ROLES.map((role) => (
                <Select.Option key={role.key} value={role.key}>
                  {role.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="startDate" label="开始日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="dueDate"
            label="截止日期"
            rules={[{ required: true, message: '请选择截止日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="cdtPhase" label="CDT阶段">
            <Select placeholder="选择CDT阶段" allowClear>
              {CDT_PHASES.map((phase) => (
                <Select.Option key={phase.phase} value={phase.phase}>
                  {phase.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select defaultValue="pending">
              <Select.Option value="pending">未开始</Select.Option>
              <Select.Option value="in_progress">进行中</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SchedulePage;
