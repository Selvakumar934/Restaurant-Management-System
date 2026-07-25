import { useState, useEffect } from 'react';
import { Table, Card, Tag, Typography, Button, Modal, Form, Input, InputNumber, Select, message, Space, Statistic, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, WarningOutlined } from '@ant-design/icons';
import inventoryAPI from '../../services/inventoryAPI';
import Pagination from '../../components/common/Pagination';

const { Title } = Typography;

const AdminInventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [form] = Form.useForm();

  useEffect(() => { fetchItems(); }, [pagination.current]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await inventoryAPI.getAll({ page: pagination.current, limit: pagination.pageSize });
      setItems(res.data.data?.items || []);
      setPagination(prev => ({ ...prev, total: res.data.pagination?.total || 0 }));
    } catch (error) { message.error('Failed to fetch inventory'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingItem) {
        await inventoryAPI.update(editingItem._id, values);
        message.success('Item updated');
      } else {
        await inventoryAPI.create(values);
        message.success('Item created');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingItem(null);
      fetchItems();
    } catch (error) { message.error('Operation failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await inventoryAPI.delete(id);
      message.success('Item deleted');
      fetchItems();
    } catch (error) { message.error('Delete failed'); }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'SKU', dataIndex: 'sku', key: 'sku' },
    { title: 'Category', dataIndex: 'category', key: 'category', render: (cat) => <Tag>{cat}</Tag> },
    { title: 'Qty', dataIndex: 'quantity', key: 'quantity', render: (val, record) => (
        <span className={val <= record.minimumStock ? 'text-red-500 font-bold' : ''}>
          {val} {record.unit}
          {val <= record.minimumStock && <WarningOutlined className="ml-1 text-orange-500" />}
        </span>
      )
    },
    { title: 'Unit Price', dataIndex: 'unitPrice', key: 'unitPrice', render: (val) => `$${val?.toFixed(2)}` },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => {
        const colors = { 'in-stock': 'green', 'low-stock': 'orange', 'out-of-stock': 'red', expired: 'red' };
        return <Tag color={colors[status]}>{status}</Tag>;
      }
    },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => { setEditingItem(record); form.setFieldsValue(record); setModalVisible(true); }}>Edit</Button>
          <Button type="link" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record._id)}>Delete</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Title level={3} className="mb-0">Inventory Management</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingItem(null); form.resetFields(); setModalVisible(true); }}>Add Item</Button>
      </div>
      <Card>
        <Table dataSource={items} columns={columns} rowKey="_id" pagination={false} loading={loading} scroll={{ x: true }} />
        <Pagination current={pagination.current} total={pagination.total} pageSize={pagination.pageSize}
          onChange={(page, pageSize) => setPagination({ current: page, pageSize })} />
      </Card>
      <Modal title={editingItem ? 'Edit Item' : 'Add Item'} open={modalVisible} onCancel={() => { setModalVisible(false); setEditingItem(null); }} footer={null} width={600}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="sku" label="SKU" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Select options={['produce', 'meat', 'seafood', 'dairy', 'dry-goods', 'beverages', 'cleaning', 'other'].map(c => ({ label: c, value: c }))} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="quantity" label="Qty" rules={[{ required: true }]}><InputNumber min={0} className="w-full" /></Form.Item></Col>
            <Col span={8}><Form.Item name="unit" label="Unit" rules={[{ required: true }]}>
              <Select options={['kg', 'g', 'lb', 'oz', 'L', 'pcs', 'box', 'case'].map(u => ({ label: u, value: u }))} />
            </Form.Item></Col>
            <Col span={8}><Form.Item name="unitPrice" label="Unit Price" rules={[{ required: true }]}><InputNumber min={0} prefix="$" className="w-full" /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="minimumStock" label="Min Stock"><InputNumber min={0} className="w-full" /></Form.Item></Col>
            <Col span={12}><Form.Item name="reorderPoint" label="Reorder Point"><InputNumber min={0} className="w-full" /></Form.Item></Col>
          </Row>
          <Form.Item name="supplier" label="Supplier"><Input /></Form.Item>
          <Button type="primary" htmlType="submit" block>{editingItem ? 'Update' : 'Create'} Item</Button>
        </Form>
      </Modal>
    </div>
  );
};
export default AdminInventory;
