import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Modal, 
  Form, 
  Input, 
  Select, 
  InputNumber, 
  message, 
  Row, 
  Col, 
  Typography, 
  Space, 
  Popconfirm,
  Tag,
  Tooltip,
  Divider,
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  CopyOutlined,
  ClockCircleOutlined,
  TagOutlined,
  ThunderboltOutlined,
  DollarOutlined
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const ExpenseTemplates = ({ onUseTemplate }) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [form] = Form.useForm();

  const categories = [
    'food', 'transportation', 'entertainment', 'shopping', 'bills',
    'medical', 'education', 'travel', 'groceries', 'utilities', 'other'
  ];

  const walletTypes = [
    'cash', 'bank', 'upi', 'credit_card', 'debit_card', 'savings'
  ];

  const currencies = [
    'USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'
  ];

  const defaultTemplates = [
    {
      name: 'Monthly Rent',
      amount: 1200,
      category: 'bills',
      type: 'expense',
      description: 'Monthly apartment rent payment',
      wallet: 'bank',
      currency: 'USD',
      tags: ['rent', 'monthly'],
      frequency: 'monthly',
      isRecurring: true
    },
    {
      name: 'Grocery Shopping',
      amount: 150,
      category: 'groceries',
      type: 'expense',
      description: 'Weekly grocery shopping',
      wallet: 'credit_card',
      currency: 'USD',
      tags: ['groceries', 'weekly'],
      frequency: 'weekly',
      isRecurring: true
    },
    {
      name: 'Salary',
      amount: 5000,
      category: 'salary',
      type: 'income',
      description: 'Monthly salary payment',
      wallet: 'bank',
      currency: 'USD',
      tags: ['salary', 'income'],
      frequency: 'monthly',
      isRecurring: true
    },
    {
      name: 'Coffee',
      amount: 4.50,
      category: 'food',
      type: 'expense',
      description: 'Morning coffee',
      wallet: 'cash',
      currency: 'USD',
      tags: ['coffee', 'daily'],
      frequency: 'daily',
      isRecurring: false
    },
    {
      name: 'Gas Station',
      amount: 45,
      category: 'transportation',
      type: 'expense',
      description: 'Car fuel refill',
      wallet: 'credit_card',
      currency: 'USD',
      tags: ['gas', 'car'],
      frequency: 'weekly',
      isRecurring: false
    }
  ];

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      const response = await axios.post('/api/v1/template/get-templates', {
        userid: user._id
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.data.success && response.data.data.length > 0) {
        setTemplates(response.data.data);
      } else {
        // Use default templates if none exist
        setTemplates(defaultTemplates);
        await saveTemplates(defaultTemplates);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      // Use default templates as fallback
      setTemplates(defaultTemplates);
    }
  };

  const saveTemplates = async (templatesToSave) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      await axios.post('/api/v1/template/save-templates', {
        userid: user._id,
        templates: templatesToSave
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Error saving templates:', error);
    }
  };

  const handleAddTemplate = () => {
    setEditingTemplate(null);
    form.resetFields();
    setShowModal(true);
  };

  const handleEditTemplate = (template) => {
    setEditingTemplate(template);
    form.setFieldsValue(template);
    setShowModal(true);
  };

  const handleDeleteTemplate = async (templateId) => {
    const updatedTemplates = templates.filter(template => template.id !== templateId);
    setTemplates(updatedTemplates);
    await saveTemplates(updatedTemplates);
    message.success('Template deleted successfully');
  };

  const handleDuplicateTemplate = (template) => {
    const duplicatedTemplate = {
      ...template,
      id: Date.now(),
      name: `${template.name} (Copy)`,
      createdAt: new Date()
    };
    const updatedTemplates = [...templates, duplicatedTemplate];
    setTemplates(updatedTemplates);
    saveTemplates(updatedTemplates);
    message.success('Template duplicated successfully');
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      
      const newTemplate = {
        ...values,
        id: editingTemplate ? editingTemplate.id : Date.now(),
        createdAt: editingTemplate ? editingTemplate.createdAt : new Date(),
        updatedAt: new Date()
      };

      let updatedTemplates;
      if (editingTemplate) {
        updatedTemplates = templates.map(template => 
          template.id === editingTemplate.id ? newTemplate : template
        );
      } else {
        updatedTemplates = [...templates, newTemplate];
      }

      setTemplates(updatedTemplates);
      await saveTemplates(updatedTemplates);
      
      message.success(editingTemplate ? 'Template updated successfully' : 'Template added successfully');
      setShowModal(false);
      form.resetFields();
    } catch (error) {
      console.error('Error saving template:', error);
      message.error('Failed to save template');
    } finally {
      setLoading(false);
    }
  };

  const handleUseTemplate = (template) => {
    const transactionData = {
      amount: template.amount,
      type: template.type,
      category: template.category,
      description: template.description,
      wallet: template.wallet,
      currency: template.currency,
      tags: template.tags,
      isRecurring: template.isRecurring,
      recurringPattern: template.isRecurring ? {
        frequency: template.frequency,
        interval: 1
      } : null
    };
    
    onUseTemplate(transactionData);
    message.success('Template applied successfully');
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingTemplate(null);
    form.resetFields();
  };

  const getFrequencyColor = (frequency) => {
    const colors = {
      daily: 'blue',
      weekly: 'green',
      monthly: 'orange',
      yearly: 'purple'
    };
    return colors[frequency] || 'default';
  };

  const getTypeColor = (type) => {
    return type === 'income' ? 'green' : 'red';
  };

  const renderTemplateCard = (template) => {
    return (
      <motion.div
        key={template.id}
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ scale: 1.02 }}
        className="template-card"
      >
        <Card
          size="small"
          className="template-item"
          actions={[
            <Tooltip title="Use Template">
              <Button
                type="text"
                icon={<ThunderboltOutlined />}
                onClick={() => handleUseTemplate(template)}
                size="small"
              />
            </Tooltip>,
            <Tooltip title="Edit Template">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => handleEditTemplate(template)}
                size="small"
              />
            </Tooltip>,
            <Tooltip title="Duplicate Template">
              <Button
                type="text"
                icon={<CopyOutlined />}
                onClick={() => handleDuplicateTemplate(template)}
                size="small"
              />
            </Tooltip>,
            <Popconfirm
              title="Delete template"
              description="Are you sure you want to delete this template?"
              onConfirm={() => handleDeleteTemplate(template.id)}
              okText="Yes"
              cancelText="No"
            >
              <Tooltip title="Delete Template">
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  size="small"
                />
              </Tooltip>
            </Popconfirm>
          ]}
        >
          <div className="template-header">
            <div className="template-info">
              <Title level={5} className="template-name">
                {template.name}
              </Title>
              <div className="template-tags">
                <Tag color={getTypeColor(template.type)}>
                  {template.type}
                </Tag>
                {template.isRecurring && (
                  <Tag color={getFrequencyColor(template.frequency)}>
                    <ClockCircleOutlined /> {template.frequency}
                  </Tag>
                )}
              </div>
            </div>
            <div className="template-amount">
              <Text strong className="amount-text">
                ${template.amount.toFixed(2)}
              </Text>
              <Text type="secondary" className="currency-text">
                {template.currency}
              </Text>
            </div>
          </div>
          
          <Divider style={{ margin: '12px 0' }} />
          
          <div className="template-details">
            <div className="detail-item">
              <TagOutlined />
              <Text type="secondary">{template.category}</Text>
            </div>
            <div className="detail-item">
              <DollarOutlined />
              <Text type="secondary">{template.wallet}</Text>
            </div>
            {template.description && (
              <div className="template-description">
                <Text type="secondary">{template.description}</Text>
              </div>
            )}
            {template.tags && template.tags.length > 0 && (
              <div className="template-tags-list">
                {template.tags.map((tag, index) => (
                  <Tag key={index} size="small">{tag}</Tag>
                ))}
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="expense-templates">
      <Card className="templates-card">
        <div className="templates-header">
          <Title level={4} className="templates-title">
            <ThunderboltOutlined />
            Expense Templates
          </Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddTemplate}
            className="add-template-btn"
          >
            Add Template
          </Button>
        </div>

        <div className="templates-grid">
          <AnimatePresence>
            {templates.map(renderTemplateCard)}
          </AnimatePresence>
        </div>
      </Card>

      <Modal
        title={
          <div className="modal-header">
            <ThunderboltOutlined />
            <span>{editingTemplate ? 'Edit Template' : 'Add New Template'}</span>
          </div>
        }
        open={showModal}
        onCancel={handleModalClose}
        footer={null}
        width={600}
        className="template-modal"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="template-form"
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Template Name"
                rules={[{ required: true, message: 'Please enter template name' }]}
              >
                <Input placeholder="Enter template name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="Amount"
                rules={[{ required: true, message: 'Please enter amount' }]}
              >
                <InputNumber
                  placeholder="Enter amount"
                  style={{ width: '100%' }}
                  min={0}
                  step={0.01}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="Transaction Type"
                rules={[{ required: true, message: 'Please select type' }]}
                initialValue="expense"
              >
                <Select placeholder="Select type">
                  <Option value="income">Income</Option>
                  <Option value="expense">Expense</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label="Category"
                rules={[{ required: true, message: 'Please select category' }]}
              >
                <Select placeholder="Select category">
                  {categories.map(category => (
                    <Option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="wallet"
                label="Wallet"
                rules={[{ required: true, message: 'Please select wallet' }]}
                initialValue="cash"
              >
                <Select placeholder="Select wallet">
                  {walletTypes.map(wallet => (
                    <Option key={wallet} value={wallet}>
                      {wallet.charAt(0).toUpperCase() + wallet.slice(1).replace('_', ' ')}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="currency"
                label="Currency"
                rules={[{ required: true, message: 'Please select currency' }]}
                initialValue="USD"
              >
                <Select placeholder="Select currency">
                  {currencies.map(currency => (
                    <Option key={currency} value={currency}>
                      {currency}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="Description"
          >
            <TextArea
              placeholder="Enter description"
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="tags"
            label="Tags (comma separated)"
          >
            <Input placeholder="e.g., monthly, rent, bills" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="isRecurring"
                label="Recurring Transaction"
                valuePropName="checked"
                initialValue={false}
              >
                <Select placeholder="Is recurring?">
                  <Option value={false}>No</Option>
                  <Option value={true}>Yes</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="frequency"
                label="Frequency"
                initialValue="monthly"
              >
                <Select placeholder="Select frequency">
                  <Option value="daily">Daily</Option>
                  <Option value="weekly">Weekly</Option>
                  <Option value="monthly">Monthly</Option>
                  <Option value="yearly">Yearly</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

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
                {editingTemplate ? 'Update' : 'Add'} Template
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <style jsx>{`
        .expense-templates {
          margin-bottom: 24px;
        }

        .templates-card {
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          border: none;
        }

        .templates-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .templates-title {
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1890ff;
        }

        .add-template-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 8px;
          height: 40px;
          padding: 0 20px;
          font-weight: 600;
        }

        .templates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 16px;
        }

        .template-card {
          cursor: pointer;
        }

        .template-item {
          border-radius: 12px;
          transition: all 0.3s ease;
          height: 100%;
        }

        .template-item:hover {
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        }

        .template-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .template-info {
          flex: 1;
        }

        .template-name {
          margin: 0 0 8px 0;
          color: #262626;
        }

        .template-tags {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
        }

        .template-amount {
          text-align: right;
        }

        .amount-text {
          font-size: 18px;
          color: #262626;
        }

        .currency-text {
          font-size: 12px;
          margin-left: 4px;
        }

        .template-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .template-description {
          margin-top: 8px;
        }

        .template-tags-list {
          margin-top: 8px;
        }

        .modal-header {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1890ff;
        }

        .template-form {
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
          .templates-grid {
            grid-template-columns: 1fr;
          }

          .templates-header {
            flex-direction: column;
            gap: 12px;
            align-items: stretch;
          }
        }
      `}</style>
    </div>
  );
};

export default ExpenseTemplates;
