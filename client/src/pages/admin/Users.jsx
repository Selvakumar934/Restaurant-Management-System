import { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, Tag, message, Space, Typography } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../services/api';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';

const { Title } = Typography;

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [form] = Form.useForm();
  const [search, setSearch] = useState('');

  useEffect(() => { fetchUsers(); }, [pagination.current, pagination.pageSize, search]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page: pagination.current, limit: pagination.pageSize };
      if (search) params.search = search;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.data?.users || []);
      setPagination(prev => ({ ...prev, total: res.data.pagination?.total || 0 }));
    } catch (error) { message.error('Failed to fetch users'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingUser) {
        await api.put(`/admin/users/${editingUser._id}`, values);
        message.success('User updated');
      } else {
        await api.post('/admin/users', values);
        message.success('User created');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingUser(null);
      fetchUsers();
    } catch (error) { message.error(error.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      message.success('User deleted');
      fetchUsers();
    } catch (error) { message.error('Failed to delete user'); }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Role', dataIndex: 'role', key: 'role', render: (role) => <Tag color={role === 'admin' ? 'red' : role === 'manager' ? 'blue' : 'green'}>{role}</Tag> },
    { title: 'Phone', dataIndex: 'phone', key: 'phone', render: (v) => v || '-' },
    { title: 'Status', dataIndex: 'isActive', key: 'isActive', render: (active) => <Tag color={active ? 'green' : 'red'}>{active ? 'Active' : 'Inactive'}</Tag> },
    { title: 'Created', dataIndex: 'createdAt', key: 'createdAt', render: (date) => new Date(date).toLocaleDateString() },
    { title: 'Actions', key: 'actions', render: (_, record) => (
      <Space>
        <Button type="link" icon={<EditOutlined />} onClick={() => { setEditingUser(record); form.setFieldsValue(record); setModalVisible(true); }} />
        <Button type="link" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record._id)} />
      </Space>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Title level={3} className="mb-0">User Management</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingUser(null); form.resetFields(); setModalVisible(true); }}>Add User</Button>
      </div>
      <Card>
        <div className="mb-4"><SearchBar onSearch={setSearch} placeholder="Search users..." /></div>
        <Table columns={columns} dataSource={users} rowKey="_id" pagination={false} loading={loading} scroll={{ x: true }} />
        <Pagination current={pagination.current} total={pagination.total} pageSize={pagination.pageSize}
          onChange={(page, pageSize) => setPagination({ current: page, pageSize })} />
      </Card>
      <Modal title={editingUser ? 'Edit User' : 'Add User'} open={modalVisible} onCancel={() => setModalVisible(false)} onOk={() => form.submit()} width={500}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
          {!editingUser && <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}><Input.Password /></Form.Item>}
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Select options={['admin', 'manager', 'cashier', 'chef', 'kitchen_staff', 'waiter', 'inventory_manager', 'customer'].map(r => ({ label: r.replace('_', ' '), value: r }))} />
          </Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
export default Users;
