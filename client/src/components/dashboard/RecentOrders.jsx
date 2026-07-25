import { Card, Table, Tag } from 'antd';
import { useNavigate } from 'react-router-dom';

const statusColors = { pending: 'orange', confirmed: 'blue', preparing: 'processing', ready: 'success', served: 'success', completed: 'default', cancelled: 'error' };

const RecentOrders = ({ data, loading }) => {
  const navigate = useNavigate();
  const columns = [
    { title: 'Order #', dataIndex: 'orderNumber', key: 'orderNumber', render: (text, record) => <a onClick={() => navigate(`/admin/orders/${record._id}`)} className="text-blue-600 hover:underline">{text}</a> },
    { title: 'Customer', dataIndex: ['customer', 'name'], key: 'customer', render: (text) => text || 'Walk-in' },
    { title: 'Items', dataIndex: 'items', key: 'items', render: (items) => items?.length || 0 },
    { title: 'Total', dataIndex: 'totalAmount', key: 'totalAmount', render: (amount) => `$${amount?.toFixed(2)}` },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => <Tag color={statusColors[status]}>{status?.toUpperCase()}</Tag> },
    { title: 'Time', dataIndex: 'createdAt', key: 'createdAt', render: (date) => new Date(date).toLocaleTimeString() },
  ];

  return (
    <Card title="Recent Orders" loading={loading} className="dashboard-card">
      <Table columns={columns} dataSource={data} rowKey="_id" pagination={false} size="small" scroll={{ x: true }} />
    </Card>
  );
};
export default RecentOrders;
