import { useState, useEffect } from 'react';
import { Card, Typography, Table, Button, Modal, Form, Input, Select, Tag, message, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import staffAPI from '../../services/staffAPI';
import SearchBar from '../../components/common/SearchBar';

const { Title } = Typography;

const StaffPage = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { fetchStaff(); }, []);

  const fetchStaff = async () => {
    setLoading(true);
    try { const res = await staffAPI.getAll(); setStaff(res.data.data?.staff || []); }
    catch (error) { message.error('Failed to fetch staff'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingStaff) {
        await staffAPI.update(editingStaff._id, values);
        message.success('Staff updated');
      } else {
        await staffAPI.create(values);
        message.success('Staff added');
      }
      setModalOpen(false); form.resetFields(); setEditingStaff(null); fetchStaff();
    } catch (error) { message.error('Operation failed'); }
  };

  const handleDelete = async (id) => {
    Modal.confirm({ title: 'Delete staff?', content: 'This action cannot be undone', onOk: async () => {
      try { await staffAPI.delete(id); message.success('Deleted'); fetchStaff(); }
      catch (error) { message.error('Delete failed'); }
    }});
  };

  const columns = [
    { title: 'Employee ID', dataIndex: 'employeeId', key: 'employeeId' },
    { title: 'Name', dataIndex: ['user', 'name'], key: 'name', render: (text, record) => text || record.name },
    { title: 'Position', dataIndex: 'position', key: 'position', render: (text) => <Tag>{text}</Tag> },
    { title: 'Department', dataIndex: 'department', key: 'department' },
    { title: 'Salary', dataIndex: 'salary', key: 'salary', render: (val) => `$${val?.toLocaleString()}` },
    { title: 'Status', dataIndex: 'isActive', key: 'isActive', render: (val) => <Tag color={val ? 'green' : 'red'}>{val ? 'Active' : 'Inactive'}</Tag> },
    { title: 'Actions', key: 'actions', render: (_, record) => (
      <Space>
        <Button type="link" icon={<EditOutlined />} onClick={() => { setEditingStaff(record); form.setFieldsValue(record); setModalOpen(true); }}>Edit</Button>
        <Button type="link" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record._id)}>Delete</Button>
      </Space>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Title level={3} className="mb-0">Staff Management</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingStaff(null); form.resetFields(); setModalOpen(true); }}>Add Staff</Button>
      </div>
      <Card>
        <Table dataSource={staff} columns={columns} rowKey="_id" loading={loading} scroll={{ x: true }} />
      </Card>
      <Modal title={editingStaff ? 'Edit Staff' : 'Add Staff'} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} width={600}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="employeeId" label="Employee ID" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="position" label="Position" rules={[{ required: true }]}>
            <Select options={['manager', 'chef', 'kitchen_staff', 'waiter', 'cashier', 'inventory_manager'].map(p => ({ label: p.replace('_', ' '), value: p }))} />
          </Form.Item>
          <Form.Item name="department" label="Department" rules={[{ required: true }]}>
            <Select options={['management', 'kitchen', 'service', 'cashier', 'inventory'].map(d => ({ label: d, value: d }))} />
          </Form.Item>
          <Form.Item name="salary" label="Salary" rules={[{ required: true }]}><Input type="number" /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StaffPage;
