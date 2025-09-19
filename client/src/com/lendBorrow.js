import React, { useEffect, useState } from 'react';
import { Card, Input, Button, List, Modal, Form, DatePicker, Select, Typography, message, Popconfirm } from 'antd';
import { UserAddOutlined, PlusOutlined, CheckCircleOutlined, UserOutlined, BookOutlined, DeleteOutlined, FilterOutlined, ReloadOutlined } from '@ant-design/icons';
import axios from 'axios';
import '../com/lend-borrow.css';

const { Option } = Select;
const { RangePicker } = DatePicker;

const LendBorrow = () => {
  const [parties, setParties] = useState([]);
  const [selected, setSelected] = useState(null);
  const [entries, setEntries] = useState([]);
  const [showPartyModal, setShowPartyModal] = useState(false);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [form] = Form.useForm();
  const [entryForm] = Form.useForm();
  const [filters, setFilters] = useState({ direction: 'all', wallet: 'all', status: 'open', search: '', dateRange: [] });

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));
  const api = (url, data) => axios.post(url, { userid: user._id, ...data }, { headers: { Authorization: `Bearer ${token}` } });

  const loadParties = async () => {
    const res = await api('/api/v1/party/list');
    setParties(res.data.data || []);
  };

  const loadEntries = async (partyId, overrideFilters) => {
    if (!partyId) return;
    const f = overrideFilters || filters;
    const payload = { partyId };
    if (f.direction && f.direction !== 'all') payload.direction = f.direction;
    if (f.wallet && f.wallet !== 'all') payload.wallet = f.wallet;
    if (f.status && f.status !== 'all') payload.status = f.status;
    if (f.search) payload.search = f.search;
    if (f.dateRange && f.dateRange.length === 2) {
      payload.dateFrom = f.dateRange[0]?.toDate?.() || f.dateRange[0];
      payload.dateTo = f.dateRange[1]?.toDate?.() || f.dateRange[1];
    }
    const res = await api('/api/v1/party/entry/list', payload);
    setEntries(res.data.data || []);
  };

  useEffect(() => { loadParties(); }, []);

  const createParty = async (values) => {
    await api('/api/v1/party/create', values);
    setShowPartyModal(false);
    form.resetFields();
    await loadParties();
    message.success('Person added');
  };

  const addEntry = async (values) => {
    await api('/api/v1/party/entry/add', {
      partyId: selected._id,
      direction: values.direction,
      amount: Number(values.amount),
      date: values.date?.toDate?.() || values.date,
      note: values.note,
      reference: values.reference,
      createTransaction: values.createTransaction !== false,
      wallet: values.wallet || 'cash'
    });
    setShowEntryModal(false);
    entryForm.resetFields();
    await loadEntries(selected._id);
    await loadParties();
    message.success('Entry added');
  };

  const settle = async () => {
    await api('/api/v1/party/settle', { partyId: selected._id });
    await loadEntries(selected._id);
    await loadParties();
    message.success('Settled');
  };

  const deleteEntry = async (entryId, deleteLinked = false) => {
    await api('/api/v1/party/entry/delete', { entryId, deleteLinkedTransaction: deleteLinked });
    await loadEntries(selected._id);
    await loadParties();
    message.success('Entry deleted');
  };

  const applyFilters = async () => {
    if (selected) await loadEntries(selected._id);
  };

  const resetFilters = async () => {
    const reset = { direction: 'all', wallet: 'all', status: 'open', search: '', dateRange: [] };
    setFilters(reset);
    if (selected) await loadEntries(selected._id, reset);
  };

  return (
    <div className="lendborrow">
      <Card className="lb-card" title={<div className="lb-title"><UserOutlined /> People</div>}>
        <div className="lb-people-actions">
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => setShowPartyModal(true)}>
            Add Person
          </Button>
        </div>
        <List
          itemLayout="horizontal"
          dataSource={parties}
          rowKey={(p) => p._id}
          renderItem={(p) => (
            <List.Item className="lb-person" onClick={() => { setSelected(p); loadEntries(p._id); }} style={{ cursor: 'pointer' }}>
              <List.Item.Meta
                title={p.name}
                description={
                  <span>
                    Balance:{' '}
                    <b className={(p.balance || 0) >= 0 ? 'lb-balance-positive' : 'lb-balance-negative'}>
                      ₹{Number(p.balance || 0).toFixed(2)}
                    </b>
                  </span>
                }
              />
            </List.Item>
          )}
        />
      </Card>

      <Card className="lb-card" title={<div className="lb-title"><BookOutlined /> {selected ? `Ledger • ${selected.name}` : 'Ledger'}</div>}>
        {selected ? (
          <>
            <div className="lb-ledger-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowEntryModal(true)}>
                Add Entry
              </Button>
              <Button danger icon={<CheckCircleOutlined />} onClick={settle}>
                Settle
              </Button>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Select size="small" value={filters.direction} onChange={(v) => setFilters((f) => ({ ...f, direction: v }))} style={{ width: 150 }} suffixIcon={<FilterOutlined />}>
                  <Option value="all">All Types</Option>
                  <Option value="give">Give</Option>
                  <Option value="take">Take</Option>
                </Select>
                <Select size="small" value={filters.wallet} onChange={(v) => setFilters((f) => ({ ...f, wallet: v }))} style={{ width: 140 }}>
                  <Option value="all">All Wallets</Option>
                  <Option value="cash">Cash</Option>
                  <Option value="bank">Bank</Option>
                  <Option value="upi">UPI</Option>
                  <Option value="credit_card">Credit Card</Option>
                  <Option value="debit_card">Debit Card</Option>
                  <Option value="savings">Savings</Option>
                </Select>
                <Select size="small" value={filters.status} onChange={(v) => setFilters((f) => ({ ...f, status: v }))} style={{ width: 140 }}>
                  <Option value="open">Open</Option>
                  <Option value="settled">Settled</Option>
                  <Option value="all">All</Option>
                </Select>
                <RangePicker size="small" value={filters.dateRange} onChange={(v) => setFilters((f) => ({ ...f, dateRange: v || [] }))} />
                <Input size="small" placeholder="Search note/ref" value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))} style={{ width: 180 }} />
                <Button size="small" type="primary" onClick={applyFilters}>Apply</Button>
                <Button size="small" icon={<ReloadOutlined />} onClick={resetFilters}>Reset</Button>
              </div>
            </div>
            <List
              dataSource={entries}
              rowKey={(e) => e._id}
              locale={{ emptyText: <div className="lb-empty">No entries yet</div> }}
              renderItem={(e) => (
                <List.Item className="lb-entry"
                  actions={[
                    <Popconfirm
                      key="delete"
                      title="Delete entry?"
                      description="Also delete linked transaction?"
                      okText="Delete Both"
                      cancelText="Only Entry"
                      onConfirm={() => deleteEntry(e._id, true)}
                      onCancel={() => deleteEntry(e._id, false)}
                    >
                      <Button danger size="small" icon={<DeleteOutlined />}>Delete</Button>
                    </Popconfirm>
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{e.direction === 'give' ? 'You gave' : 'You took'} • ₹{Number(e.amount).toFixed(2)}</span>
                        <span className={`lb-pill ${e.direction === 'give' ? 'lb-pill-give' : 'lb-pill-take'}`}>{e.direction}</span>
                      </div>
                    }
                    description={`${new Date(e.date).toLocaleDateString()} • ${e.wallet?.toUpperCase() || 'CASH'}${e.note ? ` • ${e.note}` : ''}`}
                  />
                </List.Item>
              )}
            />
          </>
        ) : (
          <div className="lb-empty">Select a person to view ledger</div>
        )}
      </Card>

      <Modal open={showPartyModal} onCancel={() => setShowPartyModal(false)} footer={null} title="Add Person" className="lb-modal">
        <Form layout="vertical" form={form} onFinish={createParty}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={3} /></Form.Item>
          <Button type="primary" htmlType="submit" block>Add</Button>
        </Form>
      </Modal>

      <Modal open={showEntryModal} onCancel={() => setShowEntryModal(false)} footer={null} title={`Add Entry • ${selected?.name || ''}`} className="lb-modal">
        <Form layout="vertical" form={entryForm} onFinish={addEntry}>
          <Form.Item name="direction" label="Type" rules={[{ required: true }]}>
            <Select>
              <Option value="give">You gave (they owe you)</Option>
              <Option value="take">You took (you owe them)</Option>
            </Select>
          </Form.Item>
          <Form.Item name="amount" label="Amount" rules={[{ required: true }]}><Input type="number" prefix="₹" /></Form.Item>
          <Form.Item name="date" label="Date" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="wallet" label="Wallet" initialValue="cash">
            <Select>
              <Option value="cash">Cash</Option>
              <Option value="bank">Bank</Option>
              <Option value="upi">UPI</Option>
              <Option value="credit_card">Credit Card</Option>
              <Option value="debit_card">Debit Card</Option>
              <Option value="savings">Savings</Option>
            </Select>
          </Form.Item>
          <Form.Item name="note" label="Note"><Input /></Form.Item>
          <Form.Item name="reference" label="Reference"><Input /></Form.Item>
          <Form.Item name="createTransaction" label="Create linked transaction" initialValue={true}>
            <Select>
              <Option value={true}>Yes</Option>
              <Option value={false}>No</Option>
            </Select>
          </Form.Item>
          <Button type="primary" htmlType="submit" block>Add Entry</Button>
        </Form>
      </Modal>
    </div>
  );
};

export default LendBorrow;
