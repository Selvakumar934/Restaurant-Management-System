import { useState, useEffect } from 'react';
import { Table, Card, Tag, Typography, Select, Button, Modal, Descriptions, message, Space, Badge } from 'antd';
import { EyeOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import orderAPI from '../../services/orderAPI';
import Pagination from '../../components/common/Pagination';

const { Title } = Typography;
const statusColors = { pending: 'orange', confirmed: 'blue', preparing: 'processing', ready: 'success', served: 'success', completed: 'default', cancelled: 'error' };

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { fetchOrders(); }, [pagination.current, pagination.pageSize, statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = { page: pagination.current, limit: pagination.pageSize };
      if (statusFilter) params.status = statusFilter;
      const res = await orderAPI.getAll(params);
      setOrders(res.data.data?.orders || []);
      setPagination(prev => ({ ...prev, total: res.data.pagination?.total || 0 }));
    } catch (error) { message.error('Failed to fetch orders'); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await orderAPI.updateStatus(id, { status });
      message.success(`Order status updated to ${status}`);
      setModalVisible(false);
      fetchOrders();
    } catch (error) { message.error('Failed to update status'); }
  };

  const columns = [
    { title: 'Order #', dataIndex: 'orderNumber', key: 'orderNumber', render: (text) => <span className="font-mono text-blue-600">{text}</span> },
    { title: 'Customer', dataIndex: ['customer', 'name'], key: 'customer', render: (text) => text || 'Walk-in' },
    { title: 'Items', dataIndex: 'items', key: 'items', render: (items) => `${items?.length || 0} items` },
    { title: 'Total', dataIndex: 'totalAmount', key: 'totalAmount', render: (val) => <span className="font-semibold">${val?.toFixed(2)}</span> },
    { title: 'Type', dataIndex: 'orderType', key: 'orderType', render: (type) => <Tag>{type}</Tag> },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => <Tag color={statusColors[status]}>{status?.toUpperCase()}</Tag> },
    { title: 'Payment', dataIndex: 'paymentStatus', key: 'paymentStatus', render: (status) => <Badge status={status === 'paid' ? 'success' : 'warning'} text={status} /> },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => { setSelectedOrder(record); setModalVisible(true); }}>View</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Title level={3} className="mb-0">Order Management</Title>
        <Select placeholder="Filter by status" allowClear style={{ width: 200 }}
          onChange={(value) => { setStatusFilter(value || ''); setPagination(prev => ({ ...prev, current: 1 })); }}
          options={Object.keys(statusColors).map(k => ({ label: k.charAt(0).toUpperCase() + k.slice(1), value: k }))} />
      </div>
      <Card>
        <Table dataSource={orders} columns={columns} rowKey="_id" pagination={false} loading={loading} scroll={{ x: true }} />
        <Pagination current={pagination.current} total={pagination.total} pageSize={pagination.pageSize}
          onChange={(page, pageSize) => setPagination({ current: page, pageSize })} />
      </Card>
      <Modal title={`Order #${selectedOrder?.orderNumber}`} open={modalVisible} onCancel={() => setModalVisible(false)} footer={null} width={700}>
        {selectedOrder && (
          <div>
            <Descriptions column={2} bordered size="small" className="mb-4">
              <Descriptions.Item label="Status"><Tag color={statusColors[selectedOrder.status]}>{selectedOrder.status}</Tag></Descriptions.Item>
              <Descriptions.Item label="Type">{selectedOrder.orderType}</Descriptions.Item>
              <Descriptions.Item label="Payment">{selectedOrder.paymentStatus}</Descriptions.Item>
              <Descriptions.Item label="Table">{selectedOrder.table?.tableNumber || '-'}</Descriptions.Item>
              <Descriptions.Item label="Subtotal">${selectedOrder.subtotal?.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="Total"><span className="font-bold">${selectedOrder.totalAmount?.toFixed(2)}</span></Descriptions.Item>
            </Descriptions>
            <Title level={5}>Items</Title>
            {selectedOrder.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between py-2 border-b">
                <span>{item.name} x{item.quantity}</span>
                <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            {['pending', 'confirmed'].includes(selectedOrder.status) && (
              <div className="mt-4 flex gap-2">
                <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => updateStatus(selectedOrder._id, 'preparing')}>Accept & Prepare</Button>
                <Button danger icon={<CloseCircleOutlined />} onClick={() => updateStatus(selectedOrder._id, 'cancelled')}>Cancel Order</Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
export default AdminOrders;
