import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import { Card, Typography, Row, Col, Button, Modal, Form, DatePicker, TimePicker, InputNumber, message, Tag, Select } from 'antd';
import { CalendarOutlined, ClockCircleOutlined, TeamOutlined } from '@ant-design/icons';
import bookingAPI from '../../services/bookingAPI';

const { Title } = Typography;

const BookTable = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [availableTables, setAvailableTables] = useState([]);
  const [searched, setSearched] = useState(false);

  const checkAvailability = async (values) => {
    setLoading(true);
    try {
      const params = { date: values.date.format('YYYY-MM-DD'), time: values.time.format('HH:mm'), guests: values.guests };
      const response = await bookingAPI.checkAvailability(params);
      setAvailableTables(response.data.data?.tables || []);
      setSearched(true);
    } catch (error) { message.error('Failed to check availability'); }
    finally { setLoading(false); }
  };

  const handleBook = async (tableId) => {
    try {
      const values = form.getFieldsValue();
      await bookingAPI.create({ table: tableId, bookingDate: values.date.toISOString(), bookingTime: values.time.format('HH:mm'), numberOfGuests: values.guests, occasion: values.occasion });
      message.success('Table booked successfully!');
      setAvailableTables([]); setSearched(false); form.resetFields();
    } catch (error) { message.error('Failed to book table'); }
  };

  return (
    <div>
      <Title level={3} className="mb-6">Book a Table</Title>
      <Row gutter={24}>
        <Col xs={24} md={8}>
          <Card title="Search Availability" className="mb-6">
            <Form form={form} layout="vertical" onFinish={checkAvailability} initialValues={{ guests: 2, occasion: 'casual' }}>
              <Form.Item name="date" label="Date" rules={[{ required: true }]}><DatePicker className="w-full" disabledDate={(d) => d && d < dayjs().startOf('day')} /></Form.Item>
              <Form.Item name="time" label="Time" rules={[{ required: true }]}><TimePicker className="w-full" format="HH:mm" minuteStep={30} /></Form.Item>
              <Form.Item name="guests" label="Guests" rules={[{ required: true }]}><InputNumber min={1} max={50} className="w-full" /></Form.Item>
              <Form.Item name="occasion" label="Occasion">
                <Select options={[{ label: 'Casual', value: 'casual' }, { label: 'Birthday', value: 'birthday' }, { label: 'Anniversary', value: 'anniversary' }, { label: 'Business', value: 'business' }]} />
              </Form.Item>
              <Button type="primary" htmlType="submit" block loading={loading}>Check Availability</Button>
            </Form>
          </Card>
        </Col>
        <Col xs={24} md={16}>
          <Row gutter={[16, 16]}>
            {availableTables.map((table) => (
              <Col xs={24} sm={12} lg={8} key={table._id}>
                <Card hoverable className="dashboard-card" actions={[<Button type="primary" key="book" onClick={() => handleBook(table._id)}>Book Now</Button>]}>
                  <div className="text-center">
                    <Title level={4} className="mb-2">{table.tableNumber}</Title>
                    <Tag color={table.status === 'available' ? 'green' : 'orange'}>{table.status}</Tag>
                    <div className="mt-3 text-gray-500"><p>Capacity: {table.capacity}</p><p>Section: {table.section}</p></div>
                  </div>
                </Card>
              </Col>
            ))}
            {searched && availableTables.length === 0 && (
              <Col span={24}><Card><div className="text-center text-gray-500 py-8"><p className="text-lg mb-2">No tables available</p></div></Card></Col>
            )}
          </Row>
        </Col>
      </Row>
    </div>
  );
};

export default BookTable;
