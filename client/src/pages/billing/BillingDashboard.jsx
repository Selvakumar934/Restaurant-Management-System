import { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, Table, Tag, Button, Modal, Descriptions, Statistic, message, Space } from 'antd';
import { DollarOutlined, PrinterOutlined, SendOutlined, CheckCircleOutlined } from '@ant-design/icons';
import billingAPI from '../../services/billingAPI';
import api from '../../services/api';
import Loader from '../../components/common/Loader';

const { Title } = Typography;
const statusColors = { draft: 'default', sent: 'blue', paid: 'success', partial: 'warning', overdue: 'error', cancelled: 'default', refunded: 'purple' };

const BillingDashboard = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [stats, setStats] = useState({ totalRevenue: 0, pendingPayments: 0, todayInvoices: 0 });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [billingRes, statsRes] = await Promise.all([billingAPI.getAll({ limit: 20 }), api.get('/reports/dashboard')]);
      setInvoices(billingRes.data.data?.bills || []);
      const dash = statsRes.data.data || {};
      setStats({ totalRevenue: dash.todayRevenue || 0, pendingPayments: dash.pendingPayments || 0, todayInvoices: dash.todayOrders || 0 });
    } catch (error) { message.error('Failed to fetch data'); }
    finally { setLoading(false); }
  };

  const handlePayment = async (invoiceId) => {
    try {
      await billingAPI.processPayment({ billing: invoiceId, amount: selectedInvoice?.balanceDue || selectedInvoice?.totalAmount, paymentMethod: 'cash' });
      message.success('Payment processed');
      setModalVisible(false); fetchData();
    } catch (error) { message.error('Payment failed'); }
  };

  const columns = [
    { title: 'Invoice #', dataIndex: 'invoiceNumber', key: 'invoiceNumber', render: (text) => <span className="font-mono">{text}</span> },
    { title: 'Customer', dataIndex: ['customer', 'name'], key: 'customer', render: (text) => text || 'Walk-in' },
    { title: 'Total', dataIndex: 'totalAmount', key: 'totalAmount', render: (val) => <span className="font-semibold">${val?.toFixed(2)}</span> },
    { title: 'Paid', dataIndex: 'amountPaid', key: 'amountPaid', render: (val) => `$${val?.toFixed(2)}` },
    { title: 'Due', dataIndex: 'balanceDue', key: 'balanceDue', render: (val) => <span className={val > 0 ? 'text-orange-500' : 'text-green-500'}>${val?.toFixed(2)}</span> },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => <Tag color={statusColors[status]}>{status}</Tag> },
    { title: 'Date', dataIndex: 'createdAt', key: 'createdAt', render: (date) => new Date(date).toLocaleDateString() },
    { title: 'Actions', key: 'actions', render: (_, record) => (
      <Space>
        <Button type="link" size="small" onClick={() => { setSelectedInvoice(record); setModalVisible(true); }}>View</Button>
        {record.status !== 'paid' && record.status !== 'cancelled' && (
          <Button type="primary" size="small" icon={<DollarOutlined />} onClick={() => { setSelectedInvoice(record); handlePayment(record._id); }}>Pay</Button>
        )}
      </Space>
    )},
  ];

  if (loading) return <Loader />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Title level={3} className="mb-0">Billing & Invoices</Title>
      </div>
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={8}><Card><Statistic title="Today Revenue" value={stats.totalRevenue} prefix={<DollarOutlined />} precision={2} valueStyle={{ color: '#1677ff' }} /></Card></Col>
        <Col xs={8}><Card><Statistic title="Pending Payments" value={stats.pendingPayments} valueStyle={{ color: '#faad14' }} /></Card></Col>
        <Col xs={8}><Card><Statistic title="Invoices Today" value={stats.todayInvoices} valueStyle={{ color: '#52c41a' }} /></Card></Col>
      </Row>
      <Card title="Invoices">
        <Table dataSource={invoices} columns={columns} rowKey="_id" loading={loading} scroll={{ x: true }} />
      </Card>
      <Modal title={`Invoice #${selectedInvoice?.invoiceNumber}`} open={modalVisible} onCancel={() => setModalVisible(false)} footer={[
        <Button key="print" icon={<PrinterOutlined />}>Print</Button>,
        <Button key="email" icon={<SendOutlined />}>Email</Button>,
        selectedInvoice?.status !== 'paid' && <Button key="pay" type="primary" icon={<CheckCircleOutlined />} onClick={() => handlePayment(selectedInvoice._id)}>Process Payment</Button>,
      ]} width={600}>
        {selectedInvoice && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="Invoice #">{selectedInvoice.invoiceNumber}</Descriptions.Item>
            <Descriptions.Item label="Status"><Tag color={statusColors[selectedInvoice.status]}>{selectedInvoice.status}</Tag></Descriptions.Item>
            <Descriptions.Item label="Subtotal">${selectedInvoice.subtotal?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="Tax">${selectedInvoice.taxAmount?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="Discount">${selectedInvoice.discountAmount?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="Total"><span className="font-bold">${selectedInvoice.totalAmount?.toFixed(2)}</span></Descriptions.Item>
            <Descriptions.Item label="Amount Paid">${selectedInvoice.amountPaid?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="Balance Due">${selectedInvoice.balanceDue?.toFixed(2)}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default BillingDashboard;
