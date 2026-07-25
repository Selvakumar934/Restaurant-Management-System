import { useState, useEffect } from 'react';
import { Table, Card, Tag, Typography, Select, Button, Modal, Descriptions, message } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import orderAPI from '../../services/orderAPI';
import Pagination from '../../components/common/Pagination';

const { Title } = Typography;
const statusColors = { pending: 'orange', confirmed: 'blue', preparing: 'processing', ready: 'success', served: 'success', completed: 'default', cancelled: 'error' };

const MyOrders = () => {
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
      const response = await orderAPI.getAll(params);
      const data = response.data;
      setOrders(data.data?.orders || []);
      setPagination((prev) => ({ ...prev, total: data.pagination?.total || 0 }));
    } catch (error) { message.error('Failed to fetch orders'); }
    finally { setLoading(false); }
  };

  const columns = [
    { title: 'Order #', dataIndex: 'orderNumber', key: 'orderNumber', render: (text) => <span className="font-mono text-blue-600">{text}</span> },
    { title: 'Items', dataIndex: 'items', key: 'items', render: (items) => items?.map((i) => i.name).join(', ') },
    { title: 'Total', dataIndex: 'totalAmount', key: 'totalAmount', render: (val) => <span className="font-semibold">${val?.toFixed(2)}</span> },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => <Tag color={statusColors[status]}>{status?.toUpperCase()}</Tag> },
    { title: 'Date', dataIndex: 'createdAt', key: 'createdAt', render: (date) => new Date(date).toLocaleDateString() },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => { setSelectedOrder(record); setModalVisible(true); }}>View</Button>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Title level={3} className="mb-0">My Orders</Title>
        <Select placeholder="Filter by status" allowClear style={{ width: 200 }}
          onChange={(value) => { setStatusFilter(value || ''); setPagination((prev) => ({ ...prev, current: 1 })); }}
          options={Object.keys(statusColors).map((k) => ({ label: k.charAt(0).toUpperCase() + k.slice(1), value: k }))} />
      </div>
      <Card>
        <Table dataSource={orders} columns={columns} rowKey="_id" pagination={false} loading={loading} scroll={{ x: true }} />
        <Pagination current={pagination.current} total={pagination.total} pageSize={pagination.pageSize}
          onChange={(page, pageSize) => setPagination({ current: page, pageSize })} />
      </Card>
      <Modal title={`Order #${selectedOrder?.orderNumber}`} open={modalVisible} onCancel={() => setModalVisible(false)} footer={null} width={600}>
        {selectedOrder && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="Status"><Tag color={statusColors[selectedOrder.status]}>{selectedOrder.status}</Tag></Descriptions.Item>
            <Descriptions.Item label="Type">{selectedOrder.orderType}</Descriptions.Item>
            <Descriptions.Item label="Items" span={2}>
              {selectedOrder.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between py-1"><span>{item.name} x{item.quantity}</span><span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span></div>
              ))}
            </Descriptions.Item>
            <Descriptions.Item label="Subtotal">${selectedOrder.subtotal?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="Total"><span className="font-bold text-lg">${selectedOrder.totalAmount?.toFixed(2)}</span></Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default MyOrders;
