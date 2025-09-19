import React, { useState, useEffect } from "react";
import { Card, Row, Col, Typography, Select, Button } from "antd";
import { ArrowUpOutlined, ArrowDownOutlined, ReloadOutlined } from "@ant-design/icons";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  ResponsiveContainer
} from "recharts";
import axios from "axios";
import moment from "moment";
import "../com/analytics.css";

const { Option } = Select;

const Analytics = ({ allTransaction }) => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [period, setPeriod] = useState('monthly');

  // Calculate analytics from transaction data
  const calculateAnalytics = () => {
    if (!allTransaction || allTransaction.length === 0) return null;

    const now = moment();
    let filteredTransactions = allTransaction;

    // Filter by period
    switch (period) {
      case 'daily':
        filteredTransactions = allTransaction.filter(t => 
          moment(t.date).isSame(now, 'day')
        );
        break;
      case 'weekly':
        filteredTransactions = allTransaction.filter(t => 
          moment(t.date).isSame(now, 'week')
        );
        break;
      case 'monthly':
        filteredTransactions = allTransaction.filter(t => 
          moment(t.date).isSame(now, 'month')
        );
        break;
      case 'yearly':
        filteredTransactions = allTransaction.filter(t => 
          moment(t.date).isSame(now, 'year')
        );
        break;
    }

    // Calculate totals
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // Calculate category breakdown
    const categoryData = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        const category = t.category || 'general';
        acc[category] = (acc[category] || 0) + t.amount;
        return acc;
      }, {});

    const categoryChartData = Object.entries(categoryData)
      .map(([category, amount]) => ({
        name: category.charAt(0).toUpperCase() + category.slice(1),
        value: amount,
        amount: `₹${amount.toFixed(2)}`
      }))
      .sort((a, b) => b.value - a.value);

    // Calculate wallet breakdown
    const walletData = filteredTransactions
      .reduce((acc, t) => {
        const wallet = t.wallet || 'cash';
        acc[wallet] = (acc[wallet] || 0) + t.amount;
        return acc;
      }, {});

    const walletChartData = Object.entries(walletData)
      .map(([wallet, amount]) => ({
        name: wallet.charAt(0).toUpperCase() + wallet.slice(1),
        value: amount,
        amount: `₹${amount.toFixed(2)}`
      }))
      .sort((a, b) => b.value - a.value);

    // Calculate daily spending trend
    const dailyTrend = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        const date = moment(t.date).format('YYYY-MM-DD');
        acc[date] = (acc[date] || 0) + t.amount;
        return acc;
      }, {});

    const trendData = Object.entries(dailyTrend)
      .map(([date, amount]) => ({
        date,
        amount,
        formattedDate: moment(date).format('MMM DD')
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    return {
      income,
      expense,
      balance: income - expense,
      categoryChartData,
      walletChartData,
      trendData,
      totalTransactions: filteredTransactions.length
    };
  };

  const analytics = calculateAnalytics();

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  if (!analytics) {
    return (
      <Card>
        <Typography.Text>No transaction data available for analysis.</Typography.Text>
      </Card>
    );
  }

  return (
    <div className="analytics-container">
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col xs={24} sm={12}>
            <Typography.Title level={4}>Analytics Dashboard</Typography.Title>
          </Col>
          <Col xs={24} sm={12} style={{ textAlign: 'right' }}>
            <Select value={period} onChange={setPeriod} style={{ width: 120 }}>
              <Option value="daily">Daily</Option>
              <Option value="weekly">Weekly</Option>
              <Option value="monthly">Monthly</Option>
              <Option value="yearly">Yearly</Option>
            </Select>
          </Col>
        </Row>
      </Card>

      {/* Summary Cards */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <Typography.Text type="secondary">Total Income</Typography.Text>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a' }}>
                ₹{analytics.income.toFixed(2)}
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <Typography.Text type="secondary">Total Expense</Typography.Text>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ff4d4f' }}>
                ₹{analytics.expense.toFixed(2)}
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <Typography.Text type="secondary">Total Balance</Typography.Text>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: analytics.balance >= 0 ? '#52c41a' : '#ff4d4f' }}>
                ₹{analytics.balance.toFixed(2)}
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row gutter={16}>
        {/* Category Distribution Pie Chart */}
        <Col xs={24} lg={12}>
          <Card title="Expense by Category" className="chart-card">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.categoryChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Amount']} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Monthly Trend Line Chart */}
        <Col xs={24} lg={12}>
          <Card title="Income vs Expense Trend" className="chart-card">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="formattedDate" />
                <YAxis />
                <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, '']} />
                <Legend />
                <Line type="monotone" dataKey="amount" stroke="#00C49F" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Advanced Stats */}
      {analytics && (
        <Row gutter={16} style={{ marginTop: 24 }}>
          <Col xs={24} lg={12}>
            <Card title="Wallet Breakdown" className="chart-card">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.walletChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Amount']} />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="Total Transactions" className="chart-card">
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-label">Total Transactions</div>
                  <div className="stat-value">{analytics.totalTransactions}</div>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default Analytics;