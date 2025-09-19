import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Modal, 
  Form, 
  Input, 
  InputNumber, 
  Select, 
  DatePicker, 
  Progress, 
  message, 
  Row, 
  Col, 
  Typography, 
  Space, 
  Popconfirm,
  Tag,
  Tooltip,
  Divider,
  Badge,
  Avatar,
  Statistic
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  TrophyOutlined,
  AimOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  StarOutlined
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import moment from 'moment';

const { Title, Text } = Typography;
const { Option } = Select;

const GoalTracker = () => {
  const [goals, setGoals] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form] = Form.useForm();

  const goalTypes = [
    { value: 'savings', label: 'Savings Goal', icon: '💰', color: '#52c41a' },
    { value: 'expense_limit', label: 'Expense Limit', icon: '📉', color: '#ff4d4f' },
    { value: 'income_target', label: 'Income Target', icon: '📈', color: '#1890ff' },
    { value: 'debt_payoff', label: 'Debt Payoff', icon: '💳', color: '#fa8c16' },
    { value: 'investment', label: 'Investment Goal', icon: '📊', color: '#722ed1' }
  ];

  const defaultAchievements = [
    {
      id: 1,
      title: 'First Goal Set',
      description: 'Set your first financial goal',
      icon: '🎯',
      unlocked: false,
      points: 10
    },
    {
      id: 2,
      title: 'Goal Achiever',
      description: 'Complete your first goal',
      icon: '🏆',
      unlocked: false,
      points: 50
    },
    {
      id: 3,
      title: 'Saver',
      description: 'Save $1000',
      icon: '💰',
      unlocked: false,
      points: 25
    },
    {
      id: 4,
      title: 'Big Saver',
      description: 'Save $5000',
      icon: '💎',
      unlocked: false,
      points: 100
    },
    {
      id: 5,
      title: 'Streak Master',
      description: 'Maintain a 30-day streak',
      icon: '🔥',
      unlocked: false,
      points: 75
    }
  ];

  useEffect(() => {
    loadGoals();
    loadAchievements();
  }, []);

  const loadGoals = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      const response = await axios.post('/api/v1/goal/get-goals', {
        userid: user._id
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setGoals(response.data.data);
      }
    } catch (error) {
      console.error('Error loading goals:', error);
    }
  };

  const loadAchievements = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      const response = await axios.post('/api/v1/achievement/get-achievements', {
        userid: user._id
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setAchievements(response.data.data);
      } else {
        setAchievements(defaultAchievements);
      }
    } catch (error) {
      console.error('Error loading achievements:', error);
      setAchievements(defaultAchievements);
    }
  };

  const saveGoal = async (goalData) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      await axios.post('/api/v1/goal/save-goal', {
        userid: user._id,
        ...goalData
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Error saving goal:', error);
    }
  };

  const handleAddGoal = () => {
    setEditingGoal(null);
    form.resetFields();
    setShowModal(true);
  };

  const handleEditGoal = (goal) => {
    setEditingGoal(goal);
    form.setFieldsValue(goal);
    setShowModal(true);
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      await axios.post('/api/v1/goal/delete-goal', {
        userid: user._id,
        goalId
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setGoals(goals.filter(goal => goal.id !== goalId));
      message.success('Goal deleted successfully');
    } catch (error) {
      console.error('Error deleting goal:', error);
      message.error('Failed to delete goal');
    }
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      
      const goalData = {
        ...values,
        id: editingGoal ? editingGoal.id : Date.now(),
        createdAt: editingGoal ? editingGoal.createdAt : new Date(),
        updatedAt: new Date(),
        currentAmount: editingGoal ? editingGoal.currentAmount : 0,
        status: 'active'
      };

      await saveGoal(goalData);
      
      if (editingGoal) {
        setGoals(goals.map(goal => goal.id === editingGoal.id ? goalData : goal));
      } else {
        setGoals([...goals, goalData]);
      }
      
      message.success(editingGoal ? 'Goal updated successfully' : 'Goal created successfully');
      setShowModal(false);
      form.resetFields();
    } catch (error) {
      console.error('Error saving goal:', error);
      message.error('Failed to save goal');
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingGoal(null);
    form.resetFields();
  };

  const calculateProgress = (goal) => {
    if (goal.type === 'expense_limit') {
      return Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
    }
    return Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return '#52c41a';
    if (progress >= 75) return '#1890ff';
    if (progress >= 50) return '#faad14';
    return '#ff4d4f';
  };

  const getGoalStatus = (goal) => {
    const progress = calculateProgress(goal);
    if (progress >= 100) return 'completed';
    if (goal.endDate && moment().isAfter(goal.endDate)) return 'overdue';
    return 'active';
  };

  const getTotalPoints = () => {
    return achievements.filter(achievement => achievement.unlocked).reduce((total, achievement) => total + achievement.points, 0);
  };

  const getActiveGoals = () => {
    return goals.filter(goal => getGoalStatus(goal) === 'active').length;
  };

  const getCompletedGoals = () => {
    return goals.filter(goal => getGoalStatus(goal) === 'completed').length;
  };

  const renderGoalCard = (goal) => {
    const progress = calculateProgress(goal);
    const status = getGoalStatus(goal);
    const goalType = goalTypes.find(type => type.value === goal.type);
    
    return (
      <motion.div
        key={goal.id}
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ scale: 1.02 }}
        className="goal-card"
      >
        <Card
          size="small"
          className={`goal-item ${status}`}
          style={{ borderLeft: `4px solid ${goalType?.color || '#1890ff'}` }}
        >
          <div className="goal-header">
            <div className="goal-info">
              <Avatar
                size={40}
                style={{ backgroundColor: goalType?.color || '#1890ff' }}
                icon={<span style={{ fontSize: '20px' }}>{goalType?.icon || '🎯'}</span>}
              />
              <div className="goal-details">
                <Title level={5} className="goal-name">
                  {goal.name}
                </Title>
                <Tag color={status === 'completed' ? 'green' : status === 'overdue' ? 'red' : 'blue'}>
                  {status}
                </Tag>
              </div>
            </div>
            <div className="goal-actions">
              <Tooltip title="Edit goal">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => handleEditGoal(goal)}
                  size="small"
                />
              </Tooltip>
              <Popconfirm
                title="Delete goal"
                description="Are you sure you want to delete this goal?"
                onConfirm={() => handleDeleteGoal(goal.id)}
                okText="Yes"
                cancelText="No"
              >
                <Tooltip title="Delete goal">
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                  />
                </Tooltip>
              </Popconfirm>
            </div>
          </div>
          
          <Divider style={{ margin: '12px 0' }} />
          
          <div className="goal-progress">
            <div className="progress-header">
              <Text strong>Progress</Text>
              <Text strong>{progress.toFixed(1)}%</Text>
            </div>
            <Progress
              percent={progress}
              strokeColor={getProgressColor(progress)}
              showInfo={false}
              className="goal-progress-bar"
            />
            <div className="progress-amounts">
              <Text type="secondary">
                ${goal.currentAmount.toFixed(2)} of ${goal.targetAmount.toFixed(2)}
              </Text>
              <Text type="secondary">
                Remaining: ${(goal.targetAmount - goal.currentAmount).toFixed(2)}
              </Text>
            </div>
          </div>

          {goal.endDate && (
            <div className="goal-deadline">
              <CalendarOutlined />
              <Text type="secondary">
                Due: {moment(goal.endDate).format('MMM DD, YYYY')}
              </Text>
            </div>
          )}
        </Card>
      </motion.div>
    );
  };

  const renderAchievementCard = (achievement) => {
    return (
      <motion.div
        key={achievement.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}`}
      >
        <Card size="small" className="achievement-item">
          <div className="achievement-content">
            <Avatar
              size={50}
              style={{ 
                backgroundColor: achievement.unlocked ? '#52c41a' : '#d9d9d9',
                color: achievement.unlocked ? 'white' : '#8c8c8c'
              }}
              icon={<span style={{ fontSize: '24px' }}>{achievement.icon}</span>}
            />
            <div className="achievement-details">
              <Title level={5} className="achievement-title">
                {achievement.title}
              </Title>
              <Text type="secondary" className="achievement-description">
                {achievement.description}
              </Text>
              <div className="achievement-points">
                <StarOutlined />
                <Text strong>{achievement.points} points</Text>
              </div>
            </div>
            {achievement.unlocked && (
              <Badge status="success" text="Unlocked" />
            )}
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="goal-tracker">
      {/* Stats Overview */}
      <Row gutter={[16, 16]} className="stats-overview">
        <Col xs={24} sm={8}>
          <Card className="stat-card">
            <Statistic
              title="Total Points"
              value={getTotalPoints()}
              prefix={<StarOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="stat-card">
            <Statistic
              title="Active Goals"
              value={getActiveGoals()}
              prefix={<AimOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="stat-card">
            <Statistic
              title="Completed Goals"
              value={getCompletedGoals()}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Goals Section */}
      <Card className="goals-card">
        <div className="goals-header">
          <Title level={4} className="goals-title">
            <AimOutlined />
            Financial Goals
          </Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddGoal}
            className="add-goal-btn"
          >
            Add Goal
          </Button>
        </div>

        <div className="goals-grid">
          <AnimatePresence>
            {goals.map(renderGoalCard)}
          </AnimatePresence>
        </div>
      </Card>

      {/* Achievements Section */}
      <Card className="achievements-card">
        <Title level={4} className="achievements-title">
          <TrophyOutlined />
          Achievements
        </Title>
        <div className="achievements-grid">
          {achievements.map(renderAchievementCard)}
        </div>
      </Card>

      {/* Add/Edit Goal Modal */}
      <Modal
        title={
          <div className="modal-header">
            <AimOutlined />
            <span>{editingGoal ? 'Edit Goal' : 'Add New Goal'}</span>
          </div>
        }
        open={showModal}
        onCancel={handleModalClose}
        footer={null}
        width={600}
        className="goal-modal"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="goal-form"
        >
          <Form.Item
            name="name"
            label="Goal Name"
            rules={[{ required: true, message: 'Please enter goal name' }]}
          >
            <Input placeholder="Enter goal name" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="Goal Type"
                rules={[{ required: true, message: 'Please select goal type' }]}
              >
                <Select placeholder="Select goal type">
                  {goalTypes.map(type => (
                    <Option key={type.value} value={type.value}>
                      <span style={{ marginRight: 8 }}>{type.icon}</span>
                      {type.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="targetAmount"
                label="Target Amount"
                rules={[{ required: true, message: 'Please enter target amount' }]}
              >
                <InputNumber
                  placeholder="Enter target amount"
                  style={{ width: '100%' }}
                  min={0}
                  step={0.01}
                  prefix="₹"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="endDate"
            label="Target Date"
            rules={[{ required: true, message: 'Please select target date' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              placeholder="Select target date"
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
          >
            <Input.TextArea
              placeholder="Enter goal description"
              rows={3}
            />
          </Form.Item>

          <Form.Item className="form-actions">
            <Space>
              <Button onClick={handleModalClose}>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="save-btn"
              >
                {editingGoal ? 'Update' : 'Add'} Goal
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <style jsx>{`
        .goal-tracker {
          margin-bottom: 24px;
        }

        .stats-overview {
          margin-bottom: 24px;
        }

        .stat-card {
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          border: none;
        }

        .goals-card,
        .achievements-card {
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          border: none;
          margin-bottom: 24px;
        }

        .goals-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .goals-title,
        .achievements-title {
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1890ff;
        }

        .add-goal-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 8px;
          height: 40px;
          padding: 0 20px;
          font-weight: 600;
        }

        .goals-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 16px;
        }

        .goal-card {
          cursor: pointer;
        }

        .goal-item {
          border-radius: 12px;
          transition: all 0.3s ease;
          height: 100%;
        }

        .goal-item:hover {
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        }

        .goal-item.completed {
          background: linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%);
        }

        .goal-item.overdue {
          background: linear-gradient(135deg, #fff2f0 0%, #ffccc7 100%);
        }

        .goal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .goal-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .goal-details {
          flex: 1;
        }

        .goal-name {
          margin: 0;
          color: #262626;
        }

        .goal-actions {
          display: flex;
          gap: 4px;
        }

        .goal-progress {
          margin: 16px 0;
        }

        .progress-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .goal-progress-bar {
          margin-bottom: 8px;
        }

        .progress-amounts {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
        }

        .goal-deadline {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #f0f0f0;
        }

        .achievements-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 16px;
        }

        .achievement-card.unlocked {
          opacity: 1;
        }

        .achievement-card.locked {
          opacity: 0.6;
        }

        .achievement-item {
          border-radius: 12px;
          transition: all 0.3s ease;
        }

        .achievement-content {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .achievement-details {
          flex: 1;
        }

        .achievement-title {
          margin: 0 0 4px 0;
          color: #262626;
        }

        .achievement-description {
          margin-bottom: 8px;
        }

        .achievement-points {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #faad14;
        }

        .modal-header {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1890ff;
        }

        .goal-form {
          margin-top: 20px;
        }

        .form-actions {
          margin-bottom: 0;
          text-align: right;
        }

        .save-btn {
          background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
          border: none;
          border-radius: 8px;
          height: 40px;
          padding: 0 24px;
          font-weight: 600;
        }

        @media (max-width: 768px) {
          .goals-grid,
          .achievements-grid {
            grid-template-columns: 1fr;
          }

          .goals-header {
            flex-direction: column;
            gap: 12px;
            align-items: stretch;
          }
        }
      `}</style>
    </div>
  );
};

export default GoalTracker;
