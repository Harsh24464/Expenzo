import React, { useState, useEffect } from "react";
import { FaWallet, FaPiggyBank, FaChartLine, FaMoneyBillWave } from 'react-icons/fa';
import { colors } from '../theme/designSystem';
import axios from "axios";
import { UnorderedListOutlined, AreaChartOutlined, SearchOutlined, ExportOutlined, ImportOutlined, PlusOutlined, CameraOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import Layout from "../com/layout/layout";
import Spinner from "../com/spinner";
import Analytics from "../com/Analytics";
import BudgetManager from "../com/BudgetManager";

import ReceiptScanner from "../com/ReceiptScanner";
import AdvancedSearch from "../com/AdvancedSearch";
import ExpenseTemplates from "../com/ExpenseTemplates";

import { Modal, Button, Form, Input, Select, DatePicker, message, Table, Tabs, Upload, Space, Card, Row, Col, Typography } from "antd";
import moment from "moment";
// import { saveAs } from 'file-saver'; // Not used currently
import * as XLSX from 'xlsx';
import "../com/home.css";
import "../com/advanced-features.css";
import LendBorrow from "../com/lendBorrow";
import "../com/lend-borrow.css";

const { Option } = Select;
const { RangePicker } = DatePicker;


const HomePage = () => {
  // State declarations (all at top, only once)
  const [wallet, setWallet] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showImportModal, setShowImportModal] = useState(false);
  const [showReceiptScanner, setShowReceiptScanner] = useState(false);
  const [form] = Form.useForm();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allTransaction, setAllTransaction] = useState([]);
  const [frequency, setFrequency] = useState('custom');
  const [selectDate, setSelectDate] = useState([]);
  const [type, setType] = useState('all');
  const [viewData, setViewData] = useState('table');
  const [editable, setEditable] = useState(null);
  const [activeTab, setActiveTab] = useState('transactions');
  // ...existing code...
  // Table columns
  const column = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      align: 'center',
      render: (date) => moment(date).format('DD MMM YYYY'),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      align: 'center',
      render: (type) => (
        <span style={{ color: type === 'income' ? colors.success : colors.warning, fontWeight: 'bold' }}>
          {type === 'income' ? <FaPiggyBank style={{ marginRight: 6 }} /> : <FaMoneyBillWave style={{ marginRight: 6 }} />}
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </span>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
      render: (amt, record) => (
        <span style={{ color: record.type === 'income' ? colors.success : colors.warning, fontWeight: 'bold' }}>
          ₹{amt}
        </span>
      ),
    },
    {
      title: 'Wallet',
      dataIndex: 'wallet',
      key: 'wallet',
      align: 'center',
      render: (wallet) => (
        <span style={{ color: colors.primary }}>
          <FaWallet style={{ marginRight: 6 }} />
          {wallet.charAt(0).toUpperCase() + wallet.slice(1)}
        </span>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      align: 'center',
      render: (category) => (
        <span style={{
          color: colors.secondary,
          fontWeight: 'bold',
          background: 'rgba(6, 182, 212, 0.1)',
          padding: '4px 8px',
          borderRadius: '12px',
          fontSize: '12px'
        }}>
          {category ? category.charAt(0).toUpperCase() + category.slice(1) : 'General'}
        </span>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      align: 'center',
      render: (desc) => (
        <span style={{ color: colors.textMuted }}>{desc}</span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      render: (text, record) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              setEditable(record);
              form.setFieldsValue({
                ...record,
                date: moment(record.date)
              });
              setShowModal(true);
            }}
            style={{ color: colors.primary }}
            title="Edit transaction"
          >
            Edit
          </Button>
          <Button
            type="link"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
            style={{ color: colors.warning }}
            title="Delete transaction"
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];
  // Dashboard summary calculations
  const totalIncome = allTransaction.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = allTransaction.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;
	// ...existing code...
  
  // Enhanced state for new features
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date');

  // Fetch transactions on component mount and when filters change
  useEffect(() => {
    getAllTransactions();
  }, [frequency, selectDate, type, wallet, searchTerm, sortBy, sortOrder]);

  // Fetch transactions
  const getAllTransactions = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      setLoading(true);
      const res = await axios.post('/api/v1/transaction/get-transaction', {
        userid: user._id,
        frequency,
        selectDate,
        type,
        wallet,
        search: searchTerm,
        sortBy,
        sortOrder
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setLoading(false);
      setAllTransaction(res.data.data);
      console.log(res.data.data);
    } catch (error) {
      console.log(error);
      if (error.response && error.response.status === 401) {
        message.error("Session expired. Please login again.");
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.href = "/login";
      } else {
        message.error("Fetch Issue with Transaction");
      }
    }
  }

  // Export functionality
  const handleExport = async (format) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      
      const response = await axios.post(`/api/v1/export/export-${format}`, {
        userid: user._id,
        startDate: selectDate[0],
        endDate: selectDate[1]
      }, {
        headers: { 'Authorization': `Bearer ${token}` },
        responseType: format === 'pdf' ? 'blob' : 'blob'
      });

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `transactions_${moment().format('YYYY-MM-DD')}.${format}`;
      link.click();
      window.URL.revokeObjectURL(url);
      
      message.success(`Exported successfully as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export error:', error);
      message.error('Export failed');
    }
  };

  // Import functionality
  const handleImport = async (file) => {
    try {
      // Validate file type by extension
      const fileName = file.name.toLowerCase();
      if (!fileName.endsWith('.csv') && !fileName.endsWith('.xlsx') && !fileName.endsWith('.xls')) {
        message.error('Please select a valid Excel (.xlsx, .xls) or CSV file');
        return false;
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        message.error('File size should not exceed 10MB');
        return false;
      }

      setLoading(true);

      let jsonData;
      if (file.type === 'text/csv') {
        const text = await file.text();
        const workbook = XLSX.read(text, { type: 'string' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        jsonData = XLSX.utils.sheet_to_json(worksheet);
      } else {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        jsonData = XLSX.utils.sheet_to_json(worksheet);
      }

      if (jsonData.length === 0) {
        message.error('The file appears to be empty or has no valid data');
        setLoading(false);
        return false;
      }

      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");

      await axios.post('/api/v1/export/import', {
        userid: user._id,
        transactions: jsonData
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setLoading(false);
      message.success(`Successfully imported ${jsonData.length} transactions`);
      setShowImportModal(false);
      // Adjust filters to show all transactions including imported ones
      setFrequency('365');
      setSelectDate([]);
      // Refresh transactions
      getAllTransactions();
      return false; // Prevent default upload behavior
    } catch (error) {
      setLoading(false);
      console.error('Import error:', error);
      if (error.response) {
        message.error(error.response.data.message || 'Import failed');
      } else {
        message.error('Import failed. Please check your file format and try again.');
      }
      return false; // Prevent default upload behavior
    }
  };

  // Modal handlers
  const handleSubmit = async (values) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      setLoading(true);
       if (editable) {
        await axios.post("/api/v1/transaction/edit-transaction", {
          payload: {
            ...values,
            userid: user._id,
          },
          transactionId: editable._id,
        }, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        setLoading(false);
        message.success("Transaction Updated Successfully");
       } else {
        await axios.post("/api/v1/transaction/add-transaction", {
          ...values,
          userid: user._id,
        }, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setLoading(false);
        message.success("Transaction Added Successfully");
       }
       setShowModal(false);
       setEditable(null);
       getAllTransactions(); // Refresh data after adding/editing
    } catch (error) {
      setLoading(false);
      message.error("please fill all fields");
    }
  };

  // Delete handler
  const handleDelete = async (record) => {
    try {
      const token = localStorage.getItem("token");
      setLoading(true);
      await axios.post("/api/v1/transaction/delete-transaction", {
        transactionId: record._id,
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setLoading(false);
      message.success("Transaction Deleted Successfully");
      getAllTransactions(); // Refresh data after deletion
    } catch (error) {
      setLoading(false);
      message.error("Failed to delete transaction");
    }
  };

  // New handler functions for advanced features
  const handleReceiptScanned = (receiptData) => {
    // Pre-fill the transaction form with scanned data
    form.setFieldsValue({
      amount: receiptData.amount,
      description: receiptData.merchant,
      date: moment(receiptData.date)
    });
    setShowModal(true);
    message.success('Receipt data loaded into transaction form');
  };

  const handleAdvancedSearch = (searchParams) => {
    // Apply advanced search filters
    setSearchTerm(searchParams.query || '');
    setType(searchParams.types?.length > 0 ? searchParams.types[0] : 'all');
    setWallet(searchParams.wallets?.length > 0 ? searchParams.wallets[0] : 'all');
    setSortBy(searchParams.sortBy || 'date');
    setSortOrder(searchParams.sortOrder || 'desc');
    
    if (searchParams.dateRange) {
      setSelectDate([searchParams.startDate, searchParams.endDate]);
    }
    
    getAllTransactions();
    message.success('Advanced search applied');
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setType('all');
    setWallet('all');
    setSortBy('date');
    setSortOrder('desc');
    setSelectDate([]);
    getAllTransactions();
    message.success('Search cleared');
  };

  const handleUseTemplate = (templateData) => {
    // Pre-fill the transaction form with template data
    form.setFieldsValue({
      amount: templateData.amount,
      type: templateData.type,
      description: templateData.description,
      wallet: templateData.wallet,
      currency: templateData.currency
    });
    setShowModal(true);
  };

  const tabItems = [
    {
      key: 'transactions',
      label: 'Transactions',
      children: (
        <div>
          {/* Enhanced Filters */}
          <Card style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col xs={24} sm={6}>
                <Typography.Text strong>Frequency</Typography.Text>
                <Select value={frequency} onChange={setFrequency} style={{ width: '100%' }}>
                  <Option value="7">Last 1 Week</Option>
                  <Option value="30">Last 1 Month</Option>
                  <Option value="365">Last 1 Year</Option>
                  <Option value="custom">Custom</Option>
                </Select>
                {frequency === 'custom' && (
                  <RangePicker 
                    value={selectDate} 
                    onChange={setSelectDate}
                    style={{ width: '100%', marginTop: 8 }}
                  />
                )}
              </Col>
              <Col xs={24} sm={6}>
                <Typography.Text strong>Type</Typography.Text>
                <Select value={type} onChange={setType} style={{ width: '100%' }}>
                  <Option value="all">All</Option>
                  <Option value="income">Income</Option>
                  <Option value="expense">Expense</Option>
                </Select>
              </Col>
              <Col xs={24} sm={6}>
                <Typography.Text strong>Wallet</Typography.Text>
                <Select value={wallet} onChange={setWallet} style={{ width: '100%' }}>
                  <Option value="all">All Wallets</Option>
                  <Option value="cash">Cash</Option>
                  <Option value="bank">Bank</Option>
                  <Option value="upi">UPI</Option>
                  <Option value="credit_card">Credit Card</Option>
                  <Option value="debit_card">Debit Card</Option>
                </Select>
              </Col>
              <Col xs={24} sm={6}>
                <Typography.Text strong>Search</Typography.Text>
                <Input
                  placeholder="Search transactions..."
                  prefix={<SearchOutlined />}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '100%' }}
                />
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col xs={24} sm={8}>
                <Typography.Text strong>Sort By</Typography.Text>
                <Select value={sortBy} onChange={setSortBy} style={{ width: '100%' }}>
                  <Option value="date">Date</Option>
                  <Option value="amount">Amount</Option>
                </Select>
              </Col>
              <Col xs={24} sm={8}>
                <Typography.Text strong>Order</Typography.Text>
                <Select value={sortOrder} onChange={setSortOrder} style={{ width: '100%' }}>
                  <Option value="desc">Descending</Option>
                  <Option value="asc">Ascending</Option>
                </Select>
              </Col>
            </Row>
          </Card>

          {/* Action Buttons */}
          <Card style={{ marginBottom: 16 }}>
            <Space>
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => setShowModal(true)}
              >
                Add Transaction
              </Button>
              <Button 
                icon={<CameraOutlined />}
                onClick={() => setShowReceiptScanner(true)}
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', color: 'white' }}
              >
                Scan Receipt
              </Button>
              <Button 
                icon={<ExportOutlined />}
                onClick={() => handleExport('csv')}
              >
                Export CSV
              </Button>
              <Button 
                icon={<ExportOutlined />}
                onClick={() => handleExport('pdf')}
              >
                Export PDF
              </Button>
              <Button 
                icon={<ImportOutlined />}
                onClick={() => setShowImportModal(true)}
              >
                Import
              </Button>
              <div className="switch-icon">
                <UnorderedListOutlined 
                  className={`mx-2 ${viewData === 'table' ? 'active-icon' : 'inactive-icon'}`}
                  onClick={() => setViewData("table")}
                />
                <AreaChartOutlined 
                  className={`mx-2 ${viewData === 'analytics' ? 'active-icon' : 'inactive-icon'}`}
                  onClick={() => setViewData("analytics")}
                />
              </div>
            </Space>
          </Card>

          {/* Content */}
          <div className="content">
            {viewData === 'table' ? (
              <Table 
                columns={column} 
                dataSource={allTransaction}
                pagination={{ pageSize: 10 }}
                scroll={{ x: 800 }}
              />
            ) : (
              <Analytics allTransaction={allTransaction} />
            )}
          </div>
        </div>
      )
    },
    {
      key: 'budgets',
      label: 'Budgets',
      children: <BudgetManager />
    },
    // currency tab removed
    {
      key: 'search',
      label: 'Advanced Search',
      children: (
        <div>
          <AdvancedSearch 
            onSearch={handleAdvancedSearch}
            onClear={handleClearSearch}
          />
          <Table 
            columns={column} 
            dataSource={allTransaction}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 800 }}
          />
        </div>
      )
    },
    {
      key: 'templates',
      label: 'Templates',
      children: <ExpenseTemplates onUseTemplate={handleUseTemplate} />
    },
    {
      key: 'lendborrow',
      label: 'Lend/Borrow',
      children: <LendBorrow />
    }
  ];

  return (
    <Layout>
      {loading && <Spinner/>}
      <div className="home-page" style={{ background: "linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)", minHeight: "100vh" }}>
        {/* Personalized Header */}
        <div style={{ textAlign: "center", padding: "32px 0 16px 0" }}>
          <Typography.Title style={{ color: colors.primary, fontSize: 36 }}>Welcome to Your Dashboard</Typography.Title>
          <Typography.Paragraph style={{ color: colors.textMuted, fontSize: 18 }}>
            Track your finances, set goals, and visualize your progress.
          </Typography.Paragraph>
        </div>

        {/* Dashboard Summary Cards */}
        <Row gutter={32} justify="center" style={{ marginBottom: 32 }}>
          <Col xs={24} sm={8} md={6}>
            <Card style={{ borderRadius: 20, textAlign: "center", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
              <FaWallet size={32} color={colors.primary} style={{ marginBottom: 8 }} />
              <Typography.Title level={4} style={{ color: colors.primary }}>Balance</Typography.Title>
              <Typography.Title level={2} style={{ color: colors.success }}>₹{balance.toLocaleString()}</Typography.Title>
            </Card>
          </Col>
          <Col xs={24} sm={8} md={6}>
            <Card style={{ borderRadius: 20, textAlign: "center", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
              <FaPiggyBank size={32} color={colors.success} style={{ marginBottom: 8 }} />
              <Typography.Title level={4} style={{ color: colors.success }}>Income</Typography.Title>
              <Typography.Title level={2} style={{ color: colors.success }}>₹{totalIncome.toLocaleString()}</Typography.Title>
            </Card>
          </Col>
          <Col xs={24} sm={8} md={6}>
            <Card style={{ borderRadius: 20, textAlign: "center", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
              <FaMoneyBillWave size={32} color={colors.warning} style={{ marginBottom: 8 }} />
              <Typography.Title level={4} style={{ color: colors.warning }}>Expense</Typography.Title>
              <Typography.Title level={2} style={{ color: colors.warning }}>₹{totalExpense.toLocaleString()}</Typography.Title>
            </Card>
          </Col>
        </Row>

        {/* Animated Progress Bar Example */}
        <div style={{ maxWidth: 600, margin: "0 auto 32px auto" }}>
          <Typography.Text strong>Monthly Savings Progress</Typography.Text>
          <div style={{ background: "#e0eafc", borderRadius: 12, height: 24, marginTop: 8 }}>
            <div style={{ background: colors.success, height: 24, borderRadius: 12, width: `${Math.min((balance / (totalIncome || 1)) * 100, 100)}%`, transition: "width 1s" }} />
          </div>
        </div>

        {/* Tabs and rest of dashboard */}
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          items={tabItems}
          size="large"
        />

        {/* Enhanced Add Transaction Modal */}
        {/* Slide-in Add/Edit Transaction Modal */}
        <Modal
          title={editable ? 'Edit Transaction' : 'Add Transaction'}
          open={showModal}
          onCancel={() => setShowModal(false)}
          footer={null}
          width={600}
          style={{ top: 40 }}
          bodyStyle={{ padding: 0, borderRadius: 24, background: '#fff' }}
        >
          <div style={{ padding: 32 }}>
            <Form layout="vertical" form={form} onFinish={handleSubmit} initialValues={editable}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="amount" label="Amount" rules={[{ required: true }]}> 
                    <Input type="number" prefix="₹" size="large" style={{ borderRadius: 12 }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="type" label="Type" rules={[{ required: true }]}> 
                    <Select size="large" style={{ borderRadius: 12 }}>
                      <Option value="income">Income</Option>
                      <Option value="expense">Expense</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="wallet" label="Wallet" initialValue="cash">
                    <Select size="large" style={{ borderRadius: 12 }}>
                      <Option value="cash">Cash</Option>
                      <Option value="bank">Bank</Option>
                      <Option value="upi">UPI</Option>
                      <Option value="credit_card">Credit Card</Option>
                      <Option value="debit_card">Debit Card</Option>
                      <Option value="savings">Savings</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="date" label="Date" rules={[{ required: true }]}> 
                    <DatePicker style={{ width: '100%', borderRadius: 12 }} size="large" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item name="category" label="Category" rules={[{ required: true }]}> 
                    <Select size="large" style={{ borderRadius: 12 }} placeholder="Select category">
                      <Option value="food">🍔 Food</Option>
                      <Option value="transport">🚗 Transport</Option>
                      <Option value="shopping">🛍️ Shopping</Option>
                      <Option value="bills">💡 Bills</Option>
                      <Option value="salary">💰 Salary</Option>
                      <Option value="other">📦 Other</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="description" label="Description" rules={[{ required: true }]}> 
                <Input.TextArea rows={3} style={{ borderRadius: 12 }} />
              </Form.Item>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="currency" label="Currency" initialValue="USD">
                    <Select size="large" style={{ borderRadius: 12 }}>
                      <Option value="USD">USD</Option>
                      <Option value="EUR">EUR</Option>
                      <Option value="GBP">GBP</Option>
                      <Option value="INR">INR</Option>
                      <Option value="JPY">JPY</Option>
                      <Option value="CAD">CAD</Option>
                      <Option value="AUD">AUD</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="isRecurring" label="Recurring" valuePropName="checked">
                    <Select size="large" style={{ borderRadius: 12 }} placeholder="Is this recurring?">
                      <Option value={false}>No</Option>
                      <Option value={true}>Yes</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item>
                <Button type="primary" htmlType="submit" block size="large" style={{ borderRadius: 12, fontWeight: "bold", background: colors.primary, transition: "background 0.3s" }}>
                  {editable ? 'Update Transaction' : 'Add Transaction'}
                </Button>
              </Form.Item>
            </Form>
          </div>
        </Modal>

        {/* Import Modal */}
        <Modal
          title="Import Transactions"
          open={showImportModal}
          onCancel={() => setShowImportModal(false)}
          footer={null}
        >
          <Upload
            accept=".xlsx,.xls,.csv"
            beforeUpload={handleImport}
            showUploadList={false}
          >
            <Button icon={<ImportOutlined />} block size="large">
              Choose Excel/CSV File
            </Button>
          </Upload>
          <Typography.Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
            Supported formats: Excel (.xlsx, .xls) and CSV files
          </Typography.Text>
        </Modal>

        {/* Receipt Scanner Modal */}
        <ReceiptScanner
          visible={showReceiptScanner}
          onClose={() => setShowReceiptScanner(false)}
          onReceiptScanned={handleReceiptScanned}
        />
      </div>
    </Layout>
  );
// End of HomePage.js
}
export default HomePage;
