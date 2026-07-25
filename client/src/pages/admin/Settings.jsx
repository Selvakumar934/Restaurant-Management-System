import { useState } from 'react';
import { Card, Typography, Form, Switch, Input, Button, message, Divider, Select, Tabs } from 'antd';
import api from '../../services/api';

const { Title, Text } = Typography;

const Settings = () => {
  const [generalForm] = Form.useForm();
  const [notifForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleGeneralSave = async (values) => {
    setLoading(true);
    try {
      await api.put('/admin/settings', values);
      message.success('Settings saved');
    } catch (error) { message.error('Failed to save'); }
    finally { setLoading(false); }
  };

  const tabItems = [
    {
      key: 'general',
      label: 'General',
      children: (
        <Card>
          <Form form={generalForm} layout="vertical" onFinish={handleGeneralSave} initialValues={{ restaurantName: 'My Restaurant', taxRate: 8.5, serviceCharge: 10, currency: 'USD', timezone: 'America/New_York' }}>
            <Form.Item name="restaurantName" label="Restaurant Name" rules={[{ required: true }]}><Input /></Form.Item>
            <div className="grid grid-cols-2 gap-4">
              <Form.Item name="taxRate" label="Tax Rate (%)" rules={[{ required: true }]}><Input type="number" /></Form.Item>
              <Form.Item name="serviceCharge" label="Service Charge (%)"><Input type="number" /></Form.Item>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Form.Item name="currency" label="Currency"><Select options={[{ label: 'USD ($)', value: 'USD' }, { label: 'EUR (€)', value: 'EUR' }, { label: 'GBP (£)', value: 'GBP' }]} /></Form.Item>
              <Form.Item name="timezone" label="Timezone">
                <Select options={[{ label: 'Eastern Time', value: 'America/New_York' }, { label: 'Central Time', value: 'America/Chicago' }, { label: 'Pacific Time', value: 'America/Los_Angeles' }]} />
              </Form.Item>
            </div>
            <Button type="primary" htmlType="submit" loading={loading}>Save Settings</Button>
          </Form>
        </Card>
      ),
    },
    {
      key: 'notifications',
      label: 'Notifications',
      children: (
        <Card>
          <Form form={notifForm} layout="vertical">
            <Form.Item name="emailNotifications" label="Email Notifications" valuePropName="checked"><Switch /></Form.Item>
            <Form.Item name="smsNotifications" label="SMS Notifications" valuePropName="checked"><Switch /></Form.Item>
            <Form.Item name="orderAlerts" label="Order Alerts" valuePropName="checked"><Switch /></Form.Item>
            <Form.Item name="inventoryAlerts" label="Low Inventory Alerts" valuePropName="checked"><Switch /></Form.Item>
            <Button type="primary">Save Preferences</Button>
          </Form>
        </Card>
      ),
    },
    {
      key: 'security',
      label: 'Security',
      children: (
        <Card>
          <Form layout="vertical">
            <Form.Item name="twoFactor" label="Two-Factor Authentication" valuePropName="checked"><Switch /></Form.Item>
            <Form.Item name="sessionTimeout" label="Session Timeout (minutes)"><Input type="number" /></Form.Item>
            <Form.Item name="maxLoginAttempts" label="Max Login Attempts"><Input type="number" /></Form.Item>
            <Button type="primary">Save Security Settings</Button>
          </Form>
        </Card>
      ),
    },
  ];

  return (
    <div>
      <Title level={3} className="mb-6">System Settings</Title>
      <Tabs defaultActiveKey="general" items={tabItems} />
    </div>
  );
};

export default Settings;
