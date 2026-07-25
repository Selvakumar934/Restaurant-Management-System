import { Card } from 'antd';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const OrdersChart = ({ data, loading }) => (
  <Card title="Order Statistics" loading={loading} className="dashboard-card">
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="completed" fill="#52c41a" radius={[4, 4, 0, 0]} />
        <Bar dataKey="pending" fill="#faad14" radius={[4, 4, 0, 0]} />
        <Bar dataKey="cancelled" fill="#ff4d4f" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </Card>
);
export default OrdersChart;
