import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Modal, 
  Form, 
  Input, 
  ColorPicker, 
  message, 
  Typography, 
  Space, 
  Popconfirm,
  Tag,
  Avatar,
  Tooltip,
  Divider,
  Select
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  TagOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const { Title, Text } = Typography;

const CustomCategories = ({ onCategoryChange }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form] = Form.useForm();

  const defaultCategories = [
    { name: 'Food', color: '#ff4d4f', icon: '🍔', type: 'expense' },
    { name: 'Transportation', color: '#1890ff', icon: '🚗', type: 'expense' },
    { name: 'Entertainment', color: '#722ed1', icon: '🎬', type: 'expense' },
    { name: 'Shopping', color: '#eb2f96', icon: '🛍️', type: 'expense' },
    { name: 'Bills', color: '#fa8c16', icon: '📄', type: 'expense' },
    { name: 'Medical', color: '#52c41a', icon: '🏥', type: 'expense' },
    { name: 'Education', color: '#13c2c2', icon: '📚', type: 'expense' },
    { name: 'Travel', color: '#2f54eb', icon: '✈️', type: 'expense' },
    { name: 'Groceries', color: '#52c41a', icon: '🛒', type: 'expense' },
    { name: 'Utilities', color: '#faad14', icon: '⚡', type: 'expense' },
    { name: 'Salary', color: '#52c41a', icon: '💰', type: 'income' },
    { name: 'Freelance', color: '#1890ff', icon: '💼', type: 'income' },
    { name: 'Investment', color: '#722ed1', icon: '📈', type: 'income' },
    { name: 'Other', color: '#8c8c8c', icon: '📝', type: 'both' }
  ];

  const categoryIcons = [
    '🍔', '🚗', '🎬', '🛍️', '📄', '🏥', '📚', '✈️', '🛒', '⚡',
    '💰', '💼', '📈', '📝', '🏠', '👕', '🍕', '☕', '🎮', '📱',
    '🎵', '🎨', '🏃', '🧘', '🎯', '🎪', '🎭', '🎨', '📷', '🎪'
  ];

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      const response = await axios.post('/api/v1/category/get-categories', {
        userid: user._id
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.data.success && response.data.data.length > 0) {
        setCategories(response.data.data);
      } else {
        // Use default categories if none exist
        setCategories(defaultCategories);
        await saveCategories(defaultCategories);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      // Use default categories as fallback
      setCategories(defaultCategories);
    }
  };

  const saveCategories = async (categoriesToSave) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      await axios.post('/api/v1/category/save-categories', {
        userid: user._id,
        categories: categoriesToSave
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Error saving categories:', error);
    }
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    form.resetFields();
    setShowModal(true);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    form.setFieldsValue(category);
    setShowModal(true);
  };

  const handleDeleteCategory = async (categoryName) => {
    const updatedCategories = categories.filter(cat => cat.name !== categoryName);
    setCategories(updatedCategories);
    await saveCategories(updatedCategories);
    message.success('Category deleted successfully');
    onCategoryChange(updatedCategories);
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      
      const newCategory = {
        ...values,
        id: editingCategory ? editingCategory.id : Date.now(),
        createdAt: editingCategory ? editingCategory.createdAt : new Date(),
        updatedAt: new Date()
      };

      let updatedCategories;
      if (editingCategory) {
        updatedCategories = categories.map(cat => 
          cat.id === editingCategory.id ? newCategory : cat
        );
      } else {
        updatedCategories = [...categories, newCategory];
      }

      setCategories(updatedCategories);
      await saveCategories(updatedCategories);
      
      message.success(editingCategory ? 'Category updated successfully' : 'Category added successfully');
      setShowModal(false);
      form.resetFields();
      onCategoryChange(updatedCategories);
    } catch (error) {
      console.error('Error saving category:', error);
      message.error('Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingCategory(null);
    form.resetFields();
  };

  const getCategoryStats = (categoryName) => {
    // This would typically come from your transaction data
    // For now, return mock data
    return {
      count: Math.floor(Math.random() * 50) + 1,
      total: Math.floor(Math.random() * 1000) + 100
    };
  };

  const renderCategoryCard = (category) => {
    const stats = getCategoryStats(category.name);
    
    return (
      <motion.div
        key={category.id || category.name}
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ scale: 1.02 }}
        className="category-card"
      >
        <Card
          size="small"
          className="category-item"
          style={{ borderLeft: `4px solid ${category.color}` }}
        >
          <div className="category-header">
            <div className="category-info">
              <Avatar
                size={40}
                style={{ backgroundColor: category.color }}
                icon={<span style={{ fontSize: '20px' }}>{category.icon}</span>}
              />
              <div className="category-details">
                <Title level={5} className="category-name">
                  {category.name}
                </Title>
                <Tag color={category.type === 'income' ? 'green' : category.type === 'expense' ? 'red' : 'blue'}>
                  {category.type}
                </Tag>
              </div>
            </div>
            <div className="category-actions">
              <Tooltip title="Edit category">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => handleEditCategory(category)}
                  size="small"
                />
              </Tooltip>
              <Popconfirm
                title="Delete category"
                description="Are you sure you want to delete this category?"
                onConfirm={() => handleDeleteCategory(category.name)}
                okText="Yes"
                cancelText="No"
              >
                <Tooltip title="Delete category">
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
          
          <div className="category-stats">
            <div className="stat-item">
              <Text type="secondary">Transactions</Text>
              <Text strong>{stats.count}</Text>
            </div>
            <div className="stat-item">
              <Text type="secondary">Total</Text>
              <Text strong>${stats.total.toFixed(2)}</Text>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="custom-categories">
      <Card className="categories-card">
        <div className="categories-header">
          <Title level={4} className="categories-title">
            <TagOutlined />
            Custom Categories
          </Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddCategory}
            className="add-category-btn"
          >
            Add Category
          </Button>
        </div>

        <div className="categories-grid">
          <AnimatePresence>
            {categories.map(renderCategoryCard)}
          </AnimatePresence>
        </div>
      </Card>

      <Modal
        title={
          <div className="modal-header">
            <SettingOutlined />
            <span>{editingCategory ? 'Edit Category' : 'Add New Category'}</span>
          </div>
        }
        open={showModal}
        onCancel={handleModalClose}
        footer={null}
        width={500}
        className="category-modal"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="category-form"
        >
          <Form.Item
            name="name"
            label="Category Name"
            rules={[{ required: true, message: 'Please enter category name' }]}
          >
            <Input placeholder="Enter category name" />
          </Form.Item>

          <Form.Item
            name="type"
            label="Category Type"
            rules={[{ required: true, message: 'Please select category type' }]}
            initialValue="expense"
          >
            <Select placeholder="Select type">
              <Select.Option value="income">Income</Select.Option>
              <Select.Option value="expense">Expense</Select.Option>
              <Select.Option value="both">Both</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="icon"
            label="Category Icon"
            rules={[{ required: true, message: 'Please select an icon' }]}
          >
            <div className="icon-selector">
              {categoryIcons.map(icon => (
                <Button
                  key={icon}
                  type="text"
                  className="icon-option"
                  onClick={() => form.setFieldsValue({ icon })}
                >
                  {icon}
                </Button>
              ))}
            </div>
          </Form.Item>

          <Form.Item
            name="color"
            label="Category Color"
            rules={[{ required: true, message: 'Please select a color' }]}
            initialValue="#1890ff"
          >
            <ColorPicker showText />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description (Optional)"
          >
            <Input.TextArea
              placeholder="Enter category description"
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
                {editingCategory ? 'Update' : 'Add'} Category
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <style jsx>{`
        .custom-categories {
          margin-bottom: 24px;
        }

        .categories-card {
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          border: none;
        }

        .categories-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .categories-title {
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1890ff;
        }

        .add-category-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 8px;
          height: 40px;
          padding: 0 20px;
          font-weight: 600;
        }

        .categories-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 16px;
        }

        .category-card {
          cursor: pointer;
        }

        .category-item {
          border-radius: 12px;
          transition: all 0.3s ease;
          height: 100%;
        }

        .category-item:hover {
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        }

        .category-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .category-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .category-details {
          flex: 1;
        }

        .category-name {
          margin: 0;
          color: #262626;
        }

        .category-actions {
          display: flex;
          gap: 4px;
        }

        .category-stats {
          display: flex;
          justify-content: space-between;
        }

        .stat-item {
          text-align: center;
        }

        .stat-item .ant-typography {
          display: block;
          margin: 0;
        }

        .modal-header {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1890ff;
        }

        .category-form {
          margin-top: 20px;
        }

        .icon-selector {
          display: grid;
          grid-template-columns: repeat(10, 1fr);
          gap: 8px;
          max-height: 200px;
          overflow-y: auto;
          padding: 12px;
          border: 1px solid #d9d9d9;
          border-radius: 8px;
        }

        .icon-option {
          width: 40px;
          height: 40px;
          font-size: 20px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .icon-option:hover {
          background: #e6f7ff;
          border-color: #1890ff;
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
          .categories-grid {
            grid-template-columns: 1fr;
          }

          .categories-header {
            flex-direction: column;
            gap: 12px;
            align-items: stretch;
          }

          .icon-selector {
            grid-template-columns: repeat(8, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default CustomCategories;
