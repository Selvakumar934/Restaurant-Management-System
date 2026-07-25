import { Card, Statistic, Row, Col } from 'antd';
import { DollarOutlined, ShoppingCartOutlined, UserOutlined, RiseOutlined, FallOutlined } from '@ant-design/icons';

const SummaryCards = ({ data, loading }) => {
  const cards = [
    { title: 'Total Revenue', value: data?.totalRevenue || 0, prefix: '$', icon: <DollarOutlined className="text-2xl text-green-500" />, color: '#10b981', bg: '#ecfdf5' },
    { title: 'Total Orders', value: data?.totalOrders || 0, icon: <ShoppingCartOutlined className="text-2xl text-blue-500" />, color: '#3b82f6', bg: '#eff6ff' },
    { title: 'Active Customers', value: data?.totalCustomers || 0, icon: <UserOutlined className="text-2xl text-purple-500" />, color: '#8b5cf6', bg: '#f5f3ff' },
    { title: 'Growth', value: data?.growth || 0, suffix: '%', icon: data?.growth >= 0 ? <RiseOutlined className="text-2xl text-green-500" /> : <FallOutlined className="text-2xl text-red-500" />, color: data?.growth >= 0 ? '#10b981' : '#ef4444', bg: data?.growth >= 0 ? '#ecfdf5' : '#fef2f2' },
  ];

  return (
    <Row gutter={[16, 16]}>
      {cards.map((card, idx) => (
        <Col xs={24} sm={12} lg={6} key={idx}>
          <Card loading={loading} className="dashboard-card" style={{ borderLeft: `4px solid ${card.color}` }}>
            <div className="flex items-center justify-between">
              <Statistic title={card.title} value={card.value} prefix={card.prefix} suffix={card.suffix} valueStyle={{ color: card.color }} />
              <div className="p-3 rounded-full" style={{ backgroundColor: card.bg }}>{card.icon}</div>
            </div>
          </Card>
        </Col>
      ))}
    </Row>
  );
};
export default SummaryCards;
