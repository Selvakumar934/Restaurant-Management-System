import { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Typography, Table, Tag, Button } from 'antd';
import { ShoppingCartOutlined, DollarOutlined, UserOutlined, InboxOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import SummaryCards from '../../components/dashboard/SummaryCards';
import RecentOrders from '../../components/dashboard/RecentOrders';
import Loader from '../../components/common/Loader';

const { Title } = Typography;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => { fetchDashboard(); }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/admin/dashboard');
      const data = response.data.data;
      setStats(data.stats || {});
      setRecentOrders(data.recentOrders || []);
    } catch (error) { console.error('Failed to fetch dashboard:', error); }
    finally { setLoading(false); }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <Title level={3} className="mb-6">Admin Dashboard</Title>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={12} sm={12} md={6}>
          <Card hoverable className="dashboard-card">
            <Statistic title="Total Revenue" value={stats.totalRevenue || 0} prefix={<DollarOutlined />} precision={2} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card hoverable className="dashboard-card">
            <Statistic title="Today Orders" value={stats.todayOrders || 0} prefix={<ShoppingCartOutlined />} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card hoverable className="dashboard-card">
            <Statistic title="Total Customers" value={stats.totalCustomers || 0} prefix={<UserOutlined />} valueStyle={{ color: '#722ed1' }} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card hoverable className="dashboard-card">
            <Statistic title="Low Stock Items" value={stats.lowStockItems || 0} prefix={<InboxOutlined />} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <RecentOrders data={recentOrders} />
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Quick Actions" className="dashboard-card">
            <div className="space-y-3">
              <Button type="primary" block onClick={() => navigate('/admin/orders')}>View Orders</Button>
              <Button block onClick={() => navigate('/admin/tables')}>Manage Tables</Button>
              <Button block onClick={() => navigate('/admin/inventory')}>Check Inventory</Button>
              <Button block onClick={() => navigate('/admin/reports')}>View Reports</Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;
