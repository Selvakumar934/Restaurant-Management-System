import { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, DatePicker, Select, Table, Button, message } from 'antd';
import { FilePdfOutlined, FileExcelOutlined } from '@ant-design/icons';
import api from '../../services/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import dayjs from 'dayjs';

const { Title } = Typography;
const { RangePicker } = DatePicker;

const Reports = () => {
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState([dayjs().subtract(7, 'day'), dayjs()]);
  const [groupBy, setGroupBy] = useState('day');

  useEffect(() => { fetchReport(); }, [dateRange, groupBy]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/sales', { params: { groupBy, startDate: dateRange[0].toISOString(), endDate: dateRange[1].toISOString() } });
      const rawData = res.data.data?.salesData || [];
      setSalesData(rawData.map(d => ({ date: d._id, revenue: d.totalRevenue || 0, orders: d.totalOrders || 0 })));
    } catch (error) { message.error('Failed to fetch report'); }
    finally { setLoading(false); }
  };

  const columns = [
    { title: 'Period', dataIndex: 'date', key: 'date' },
    { title: 'Revenue', dataIndex: 'revenue', key: 'revenue', render: (val) => `$${val?.toFixed(2)}` },
    { title: 'Orders', dataIndex: 'orders', key: 'orders' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Title level={3} className="mb-0">Reports</Title>
        <Space>
          <RangePicker value={dateRange} onChange={(dates) => setDateRange(dates)} />
          <Select value={groupBy} onChange={setGroupBy} options={[{ label: 'Daily', value: 'day' }, { label: 'Weekly', value: 'week' }, { label: 'Monthly', value: 'month' }]} />
          <Button icon={<FilePdfOutlined />}>PDF</Button>
          <Button icon={<FileExcelOutlined />}>Excel</Button>
        </Space>
      </div>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="Revenue & Orders" loading={loading}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#1677ff" strokeWidth={2} />
                <Line type="monotone" dataKey="orders" stroke="#52c41a" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={24}>
          <Card title="Sales Data">
            <Table dataSource={salesData} columns={columns} rowKey="date" loading={loading} pagination={false} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

const Space = ({ children }) => <div className="flex gap-2 items-center">{children}</div>;
export default Reports;
