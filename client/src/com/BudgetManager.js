import React, { useState, useEffect } from 'react';
import { Card, Button, Modal, Form, Input, Select, DatePicker, message, Table, Progress, Tag } from 'antd';
import { PlusOutlined, DeleteOutlined, DollarOutlined } from '@ant-design/icons';
import axios from 'axios';
// import moment from 'moment'; // Not used currently

const { Option } = Select;

const BudgetManager = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [form] = Form.useForm();

  const categories = [
    'food', 'transport', 'shopping', 'bills', 'salary', 'other',
    'entertainment', 'medical', 'education', 'travel', 'groceries', 'utilities'
  ];

  const periods = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' }
  ];

  const columns = [
    {
      title: <div style={{ textAlign: 'center' }}>Category</div>,
      dataIndex: 'category',
      key: 'category',
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    {
      title: <div style={{ textAlign: 'center' }}>Budget</div>,
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => `₹${amount.toFixed(2)}`
    },
    {
      title: <div style={{ textAlign: 'center' }}>Spent</div>,
      dataIndex: 'spent',
      key: 'spent',
      render: (spent) => `₹${spent.toFixed(2)}`
    },
    {
      title: <div style={{ textAlign: 'center' }}>Remaining</div>,
      dataIndex: 'remaining',
      key: 'remaining',
      render: (remaining) => (
        <span style={{ color: remaining >= 0 ? '#52c41a' : '#ff4d4f' }}>
          ₹{remaining.toFixed(2)}
        </span>
      )
    },
    {
      title: <div style={{ textAlign: 'center' }}>Progress</div>,
      key: 'progress',
      render: (_, record) => {
        const percentage = (record.spent / record.amount) * 100;
        return (
          <Progress
            percent={Math.round(percentage)}
            status={percentage >= 100 ? 'exception' : percentage >= 80 ? 'active' : 'success'}
            strokeColor={percentage >= 100 ? '#ff4d4f' : percentage >= 80 ? '#faad14' : '#52c41a'}
          />
        );
      }
    },
    {
      title: <div style={{ textAlign: 'center' }}>Period</div>,
      dataIndex: 'period',
      key: 'period',
      render: (period) => <Tag>{period}</Tag>
    },
    {
      title: <div style={{ textAlign: 'center' }}>Actions</div>,
      key: 'actions',
      render: (_, record) => (
        <Button
          type="link"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteBudget(record._id)}
        >
          Delete
        </Button>
      )
    }
  ];

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      const response = await axios.post('/api/v1/budget/get-budgets', {
        userid: user._id
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setBudgets(response.data.data);
    } catch (error) {
      console.error('Error fetching budgets:', error);
      message.error('Failed to fetch budgets');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      const budgetData = {
        userid: user._id,
        category: values.category,
        amount: parseFloat(values.amount),
        period: values.period,
        startDate: values.dateRange[0].toDate(),
        endDate: values.dateRange[1].toDate(),
        alertThreshold: values.alertThreshold || 80
      };

      await axios.post('/api/v1/budget/create-budget', budgetData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      message.success('Budget created successfully');
      setShowModal(false);
      form.resetFields();
      fetchBudgets();
    } catch (error) {
      console.error('Error creating budget:', error);
      message.error('Failed to create budget');
    }
  };

  const handleDeleteBudget = async (budgetId) => {
    try {
      const token = localStorage.getItem("token");
      
      await axios.post('/api/v1/budget/delete-budget', {
        budgetId
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      message.success('Budget deleted successfully');
      fetchBudgets();
    } catch (error) {
      console.error('Error deleting budget:', error);
      message.error('Failed to delete budget');
    }
  };

  return (
    <div className="budget-manager">
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <DollarOutlined />
            Budget Manager
          </div>
        }
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setShowModal(true)}
          >
            Add Budget
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={budgets}
          loading={loading}
          rowKey="_id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="Create New Budget"
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Please select a category' }]}
          >
            <Select placeholder="Select category">
              {categories.map(category => (
                <Option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="amount"
            label="Budget Amount"
            rules={[{ required: true, message: 'Please enter budget amount' }]}
          >
            <Input type="number" placeholder="Enter amount" prefix="₹" />
          </Form.Item>

          <Form.Item
            name="period"
            label="Period"
            rules={[{ required: true, message: 'Please select period' }]}
          >
            <Select placeholder="Select period">
              {periods.map(period => (
                <Option key={period.value} value={period.value}>
                  {period.label}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="dateRange"
            label="Date Range"
            rules={[{ required: true, message: 'Please select date range' }]}
          >
            <DatePicker.RangePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="alertThreshold"
            label="Alert Threshold (%)"
            initialValue={80}
          >
            <Input type="number" min={0} max={100} placeholder="80" suffix="%" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Create Budget
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BudgetManager;
