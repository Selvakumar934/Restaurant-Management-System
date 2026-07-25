import { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Typography, Table, Tag, Button } from 'antd';
import { ShoppingCartOutlined, DollarOutlined, CalendarOutlined, StarOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import { ORDER_STATUS_COLORS } from '../../constants/roles';
import Loader from '../../components/common/Loader';

const { Title } = Typography;

const CustomerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    pendingOrders: 0,
    loyaltyPoints: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, customerRes] = await Promise.all([
        api.get('/orders', { params: { limit: 5 } }),
        api.get('/auth/profile'),
      ]);
      setRecentOrders(ordersRes.data.data?.orders || []);
      const orders = ordersRes.data.data?.orders || [];
      setStats({
        totalOrders: ordersRes.data.pagination?.total || orders.length,
        totalSpent: orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
        pendingOrders: orders.filter((o) => ['pending', 'confirmed', 'preparing'].includes(o.status)).length,
        loyaltyPoints: customerRes.data.data?.user?.loyaltyPoints || 0,
      });
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: 'Order #', dataIndex: 'orderNumber', key: 'orderNumber', render: (text) => <span className="font-mono">{text}</span> },
    { title: 'Items', dataIndex: 'items', key: 'items', render: (items) => items?.length || 0 },
    { title: 'Total', dataIndex: 'totalAmount', key: 'totalAmount', render: (val) => `$${val?.toFixed(2)}` },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={ORDER_STATUS_COLORS[status]}>{status}</Tag>,
    },
    { title: 'Date', dataIndex: 'createdAt', key: 'createdAt', render: (date) => new Date(date).toLocaleDateString() },
  ];

  if (loading) return <Loader />;

  return (
    <div>
      <Title level={3} className="mb-6">Welcome back, {user?.name}!</Title>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={12} sm={12} md={6}>
          <Card hoverable className="dashboard-card">
            <Statistic title="Total Orders" value={stats.totalOrders} prefix={<ShoppingCartOutlined />} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card hoverable className="dashboard-card">
            <Statistic title="Total Spent" value={stats.totalSpent} prefix={<DollarOutlined />} precision={2} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card hoverable className="dashboard-card">
            <Statistic title="Active Orders" value={stats.pendingOrders} prefix={<CalendarOutlined />} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card hoverable className="dashboard-card">
            <Statistic title="Loyalty Points" value={stats.loyaltyPoints} prefix={<StarOutlined />} valueStyle={{ color: '#722ed1' }} />
          </Card>
        </Col>
      </Row>

      <Card
        title="Recent Orders"
        extra={<Button type="link" onClick={() => navigate('/my-orders')}>View All</Button>}
      >
        <Table
          dataSource={recentOrders}
          columns={columns}
          rowKey="_id"
          pagination={false}
          loading={loading}
          scroll={{ x: true }}
        />
      </Card>
    </div>
  );
};

export default CustomerDashboard;
