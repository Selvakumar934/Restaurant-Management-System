import { useState, useEffect } from 'react';
import { Card, Table, Tag, Typography, Button, Space, Modal, Form, InputNumber, Select, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../services/api';

const { Title } = Typography;
const { Option } = Select;

const statusColors = { available: 'green', occupied: 'red', reserved: 'orange', maintenance: 'gray' };
const statusOptions = ['available', 'occupied', 'reserved', 'maintenance'];
const sectionOptions = ['indoor', 'outdoor', 'bar', 'vip', 'private'];
const shapeOptions = ['square', 'round', 'rectangle'];

const AdminTables = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { fetchTables(); }, []);

  const fetchTables = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tables');
      setTables(response.data.data?.tables || response.data?.data || []);
    } catch (error) {
      message.error('Failed to fetch tables');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (values) => {
    try {
      if (editingTable) {
        await api.put(`/tables/${editingTable._id}`, values);
        message.success('Table updated');
      } else {
        await api.post('/tables', values);
        message.success('Table created');
      }
      setModalVisible(false);
      setEditingTable(null);
      form.resetFields();
      fetchTables();
    } catch (error) {
      message.error('Failed to save table');
    }
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: 'Delete table?',
      content: 'This action cannot be undone',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/tables/${id}`);
          message.success('Table deleted');
          fetchTables();
        } catch (error) {
          message.error('Failed to delete table');
        }
      },
    });
  };

  const openEditModal = (table) => {
    setEditingTable(table);
    form.setFieldsValue(table);
    setModalVisible(true);
  };

  const columns = [
    { title: 'Table #', dataIndex: 'tableNumber', key: 'tableNumber', render: (text) => <span className="font-mono text-blue-600">{text}</span> },
    { title: 'Capacity', dataIndex: 'capacity', key: 'capacity', render: (val) => `${val} seats` },
    { title: 'Section', dataIndex: 'section', key: 'section', render: (val) => <Tag>{val}</Tag> },
    { title: 'Shape', dataIndex: 'shape', key: 'shape' },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (val) => <Tag color={statusColors[val]}>{val?.toUpperCase()}</Tag> },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEditModal(record)}>Edit</Button>
          <Button type="link" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record._id)}>Delete</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Title level={3} className="mb-0">Table Management</Title>
        <Button type="primary" icon={<PlusOutlined />}
          onClick={() => { setEditingTable(null); form.resetFields(); setModalVisible(true); }}>
          Add Table
        </Button>
      </div>
      <Card>
        <Table dataSource={tables} columns={columns} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} scroll={{ x: true }} />
      </Card>
      <Modal
        title={editingTable ? 'Edit Table' : 'Add Table'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditingTable(null); }}
        onOk={() => form.submit()}
        okText={editingTable ? 'Update' : 'Create'}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="tableNumber" label="Table Number" rules={[{ required: true, message: 'Required' }]}>
            <Select>
              {Array.from({ length: 20 }, (_, i) => `T${i + 1}`).map((t) => (
                <Option key={t} value={t}>{t}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="capacity" label="Capacity" rules={[{ required: true, message: 'Required' }]}>
            <InputNumber min={1} max={20} className="w-full" />
          </Form.Item>
          <Form.Item name="section" label="Section" rules={[{ required: true, message: 'Required' }]}>
            <Select>
              {sectionOptions.map((s) => <Option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="shape" label="Shape" rules={[{ required: true, message: 'Required' }]}>
            <Select>
              {shapeOptions.map((s) => <Option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Required' }]}>
            <Select>
              {statusOptions.map((s) => <Option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</Option>)}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminTables;

