import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Input, 
  Select, 
  DatePicker, 
  Button, 
  Row, 
  Col, 
  Tag, 
  Space, 
  Typography, 
  Slider, 
  Collapse,
  Badge,
  Tooltip
} from 'antd';
import { 
  SearchOutlined, 
  FilterOutlined, 
  ClearOutlined, 
  SaveOutlined,
  HistoryOutlined,
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import moment from 'moment';

const { Option } = Select;
const { RangePicker } = DatePicker;
const { Title, Text } = Typography;
const { Panel } = Collapse;

const AdvancedSearch = ({ onSearch, onClear, searchHistory = [] }) => {
  const [searchParams, setSearchParams] = useState({
    query: '',
    types: [],
    wallets: [],
    currencies: [],
    dateRange: null,
    amountRange: [0, 10000],
    tags: [],
    description: '',
    reference: '',
    minAmount: null,
    maxAmount: null,
    sortBy: 'date',
    sortOrder: 'desc'
  });

  const [savedSearches, setSavedSearches] = useState([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeFilters, setActiveFilters] = useState(0);

  const walletTypes = [
    'cash', 'bank', 'upi', 'credit_card', 'debit_card', 'savings'
  ];

  const currencies = [
    'USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'
  ];

  const transactionTypes = [
    { value: 'income', label: 'Income', color: 'green' },
    { value: 'expense', label: 'Expense', color: 'red' }
  ];

  const sortOptions = [
    { value: 'date', label: 'Date' },
    { value: 'amount', label: 'Amount' },
    { value: 'type', label: 'Type' }
  ];

  useEffect(() => {
    // Count active filters
    let count = 0;
    if (searchParams.query) count++;
    if (searchParams.types.length > 0) count++;
    if (searchParams.wallets.length > 0) count++;
    if (searchParams.currencies.length > 0) count++;
    if (searchParams.dateRange) count++;
    if (searchParams.amountRange[0] > 0 || searchParams.amountRange[1] < 10000) count++;
    if (searchParams.tags.length > 0) count++;
    if (searchParams.description) count++;
    if (searchParams.reference) count++;
    if (searchParams.minAmount || searchParams.maxAmount) count++;
    
    setActiveFilters(count);
  }, [searchParams]);

  const handleSearch = () => {
    const searchData = {
      ...searchParams,
      startDate: searchParams.dateRange ? searchParams.dateRange[0] : null,
      endDate: searchParams.dateRange ? searchParams.dateRange[1] : null
    };
    onSearch(searchData);
  };

  const handleClear = () => {
    setSearchParams({
      query: '',
      types: [],
      wallets: [],
      currencies: [],
      dateRange: null,
      amountRange: [0, 10000],
      tags: [],
      description: '',
      reference: '',
      minAmount: null,
      maxAmount: null,
      sortBy: 'date',
      sortOrder: 'desc'
    });
    onClear();
  };

  const handleSaveSearch = () => {
    const searchName = prompt('Enter a name for this search:');
    if (searchName) {
      const newSearch = {
        id: Date.now(),
        name: searchName,
        params: { ...searchParams },
        createdAt: new Date()
      };
      setSavedSearches([...savedSearches, newSearch]);
      localStorage.setItem('savedSearches', JSON.stringify([...savedSearches, newSearch]));
    }
  };

  const handleLoadSearch = (savedSearch) => {
    setSearchParams(savedSearch.params);
  };

  const handleQuickSearch = (type) => {
    const today = moment();
    const quickSearches = {
      today: [today.startOf('day'), today.endOf('day')],
      week: [today.startOf('week'), today.endOf('week')],
      month: [today.startOf('month'), today.endOf('month')],
      year: [today.startOf('year'), today.endOf('year')],
      lastMonth: [today.subtract(1, 'month').startOf('month'), today.subtract(1, 'month').endOf('month')]
    };

    if (quickSearches[type]) {
      setSearchParams(prev => ({
        ...prev,
        dateRange: quickSearches[type]
      }));
    }
  };

  const renderFilterTags = () => {
    const tags = [];
    
    if (searchParams.types.length > 0) {
      tags.push(
        <Tag key="types" closable onClose={() => setSearchParams(prev => ({ ...prev, types: [] }))}>
          Types: {searchParams.types.join(', ')}
        </Tag>
      );
    }
    
    if (searchParams.wallets.length > 0) {
      tags.push(
        <Tag key="wallets" closable onClose={() => setSearchParams(prev => ({ ...prev, wallets: [] }))}>
          Wallets: {searchParams.wallets.join(', ')}
        </Tag>
      );
    }
    
    if (searchParams.dateRange) {
      tags.push(
        <Tag key="date" closable onClose={() => setSearchParams(prev => ({ ...prev, dateRange: null }))}>
          Date: {searchParams.dateRange[0].format('MMM DD')} - {searchParams.dateRange[1].format('MMM DD')}
        </Tag>
      );
    }
    
    if (searchParams.amountRange[0] > 0 || searchParams.amountRange[1] < 10000) {
      tags.push(
        <Tag key="amount" closable onClose={() => setSearchParams(prev => ({ ...prev, amountRange: [0, 10000] }))}>
          Amount: ${searchParams.amountRange[0]} - ${searchParams.amountRange[1]}
        </Tag>
      );
    }

    return tags;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="advanced-search-container"
    >
      <Card className="search-card">
        <div className="search-header">
          <Title level={4} className="search-title">
            <SearchOutlined />
            Advanced Search
          </Title>
          <Badge count={activeFilters} showZero={false}>
            <Button
              type={showAdvanced ? 'primary' : 'default'}
              icon={<FilterOutlined />}
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              Filters
            </Button>
          </Badge>
        </div>

        {/* Basic Search */}
        <div className="basic-search">
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} sm={12} md={8}>
              <Input
                placeholder="Search transactions..."
                prefix={<SearchOutlined />}
                value={searchParams.query}
                onChange={(e) => setSearchParams(prev => ({ ...prev, query: e.target.value }))}
                onPressEnter={handleSearch}
                className="search-input"
              />
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                placeholder="Sort by"
                value={searchParams.sortBy}
                onChange={(value) => setSearchParams(prev => ({ ...prev, sortBy: value }))}
                className="sort-select"
              >
                {sortOptions.map(option => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <Select
                value={searchParams.sortOrder}
                onChange={(value) => setSearchParams(prev => ({ ...prev, sortOrder: value }))}
                className="order-select"
              >
                <Option value="asc">Ascending</Option>
                <Option value="desc">Descending</Option>
              </Select>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Space>
                <Button type="primary" onClick={handleSearch} icon={<SearchOutlined />}>
                  Search
                </Button>
                <Button onClick={handleClear} icon={<ClearOutlined />}>
                  Clear
                </Button>
                <Tooltip title="Save this search">
                  <Button icon={<SaveOutlined />} onClick={handleSaveSearch} />
                </Tooltip>
              </Space>
            </Col>
          </Row>
        </div>

        {/* Active Filters */}
        {activeFilters > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="active-filters"
          >
            <Text strong>Active Filters:</Text>
            <div className="filter-tags">
              {renderFilterTags()}
            </div>
          </motion.div>
        )}

        {/* Advanced Filters */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="advanced-filters"
            >
              <Collapse defaultActiveKey={['1']} ghost>
                <Panel header="Types & Wallets" key="1">
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                      <Text strong>Transaction Types:</Text>
                      <Select
                        mode="multiple"
                        placeholder="Select types"
                        value={searchParams.types}
                        onChange={(value) => setSearchParams(prev => ({ ...prev, types: value }))}
                        className="type-select"
                      >
                        {transactionTypes.map(type => (
                          <Option key={type.value} value={type.value}>
                            <Tag color={type.color}>{type.label}</Tag>
                          </Option>
                        ))}
                      </Select>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Text strong>Wallets:</Text>
                      <Select
                        mode="multiple"
                        placeholder="Select wallets"
                        value={searchParams.wallets}
                        onChange={(value) => setSearchParams(prev => ({ ...prev, wallets: value }))}
                        className="wallet-select"
                      >
                        {walletTypes.map(wallet => (
                          <Option key={wallet} value={wallet}>
                            {wallet.charAt(0).toUpperCase() + wallet.slice(1).replace('_', ' ')}
                          </Option>
                        ))}
                      </Select>
                    </Col>
                  </Row>
                </Panel>

                <Panel header="Date & Amount" key="2">
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                      <Text strong>Date Range:</Text>
                      <RangePicker
                        value={searchParams.dateRange}
                        onChange={(dates) => setSearchParams(prev => ({ ...prev, dateRange: dates }))}
                        className="date-range-picker"
                      />
                      <div className="quick-dates">
                        <Text type="secondary">Quick select:</Text>
                        <Space size="small">
                          <Button size="small" onClick={() => handleQuickSearch('today')}>Today</Button>
                          <Button size="small" onClick={() => handleQuickSearch('week')}>This Week</Button>
                          <Button size="small" onClick={() => handleQuickSearch('month')}>This Month</Button>
                          <Button size="small" onClick={() => handleQuickSearch('year')}>This Year</Button>
                        </Space>
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Text strong>Amount Range: ${searchParams.amountRange[0]} - ${searchParams.amountRange[1]}</Text>
                      <Slider
                        range
                        min={0}
                        max={10000}
                        step={10}
                        value={searchParams.amountRange}
                        onChange={(value) => setSearchParams(prev => ({ ...prev, amountRange: value }))}
                        className="amount-slider"
                      />
                    </Col>
                  </Row>
                </Panel>

                <Panel header="Currencies" key="3">
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                      <Text strong>Currencies:</Text>
                      <Select
                        mode="multiple"
                        placeholder="Select currencies"
                        value={searchParams.currencies}
                        onChange={(value) => setSearchParams(prev => ({ ...prev, currencies: value }))}
                        className="currency-select"
                      >
                        {currencies.map(currency => (
                          <Option key={currency} value={currency}>
                            {currency}
                          </Option>
                        ))}
                      </Select>
                    </Col>
                  </Row>
                </Panel>

                <Panel header="Additional Filters" key="4">
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                      <Text strong>Description:</Text>
                      <Input
                        placeholder="Search in descriptions"
                        value={searchParams.description}
                        onChange={(e) => setSearchParams(prev => ({ ...prev, description: e.target.value }))}
                      />
                    </Col>
                    <Col xs={24} sm={12}>
                      <Text strong>Reference:</Text>
                      <Input
                        placeholder="Search in references"
                        value={searchParams.reference}
                        onChange={(e) => setSearchParams(prev => ({ ...prev, reference: e.target.value }))}
                      />
                    </Col>
                  </Row>
                </Panel>
              </Collapse>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Saved Searches */}
        {savedSearches.length > 0 && (
          <div className="saved-searches">
            <Title level={5}>
              <HistoryOutlined />
              Saved Searches
            </Title>
            <Space wrap>
              {savedSearches.map(search => (
                <Button
                  key={search.id}
                  size="small"
                  onClick={() => handleLoadSearch(search)}
                  className="saved-search-btn"
                >
                  {search.name}
                </Button>
              ))}
            </Space>
          </div>
        )}
      </Card>

      <style jsx>{`
        .advanced-search-container {
          margin-bottom: 24px;
        }

        .search-card {
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          border: none;
        }

        .search-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .search-title {
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1890ff;
        }

        .basic-search {
          margin-bottom: 16px;
        }

        .search-input {
          border-radius: 8px;
        }

        .sort-select,
        .order-select {
          width: 100%;
        }

        .active-filters {
          margin: 16px 0;
          padding: 12px;
          background: #f6f8fa;
          border-radius: 8px;
          border-left: 4px solid #1890ff;
        }

        .filter-tags {
          margin-top: 8px;
        }

        .advanced-filters {
          margin-top: 16px;
          border-top: 1px solid #f0f0f0;
          padding-top: 16px;
        }

        .type-select,
        .wallet-select,
        .currency-select {
          width: 100%;
          margin-top: 8px;
        }

        .date-range-picker {
          width: 100%;
          margin-top: 8px;
        }

        .quick-dates {
          margin-top: 12px;
        }

        .amount-slider {
          margin-top: 8px;
        }

        .saved-searches {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #f0f0f0;
        }

        .saved-search-btn {
          border-radius: 16px;
          background: #f0f2f5;
          border: 1px solid #d9d9d9;
        }

        .saved-search-btn:hover {
          background: #e6f7ff;
          border-color: #1890ff;
        }

        @media (max-width: 768px) {
          .search-header {
            flex-direction: column;
            gap: 12px;
            align-items: stretch;
          }

          .basic-search .ant-col {
            margin-bottom: 8px;
          }
        }
      `}</style>
    </motion.div>
  );
};

export default AdvancedSearch;
