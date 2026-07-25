import { useState } from 'react';
import { Card, Typography, Form, Input, Button, message, Descriptions, Avatar } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import authAPI from '../../services/authAPI';

const { Title } = Typography;

const CustomerProfile = () => {
  const { user, updateUser } = useAuth();
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleUpdateProfile = async (values) => {
    setProfileLoading(true);
    try {
      const response = await authAPI.updateProfile(values);
      if (updateUser) updateUser(response.data.data?.user);
      message.success('Profile updated');
    } catch (error) {
      message.error('Update failed');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdatePassword = async (values) => {
    setPasswordLoading(true);
    try {
      await authAPI.updatePassword(values);
      message.success('Password updated');
      passwordForm.resetFields();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div>
      <Title level={3} className="mb-6">My Profile</Title>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Profile Information">
          <div className="text-center mb-6">
            <Avatar size={80} icon={<UserOutlined />} className="bg-blue-500" />
            <Title level={4} className="mt-3 mb-0">{user?.name}</Title>
            <p className="text-gray-500 capitalize">{user?.role}</p>
          </div>
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Email">{user?.email}</Descriptions.Item>
            <Descriptions.Item label="Phone">{user?.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label="Status">
              {user?.isVerified ? <span className="text-green-500">Verified</span> : <span className="text-orange-500">Unverified</span>}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <div>
          <Card title="Edit Profile" className="mb-6">
            <Form form={profileForm} layout="vertical" onFinish={handleUpdateProfile} initialValues={{ name: user?.name, phone: user?.phone }}>
              <Form.Item name="name" label="Full Name" rules={[{ required: true, message: 'Please enter your name' }]}>
                <Input />
              </Form.Item>
              <Form.Item name="phone" label="Phone Number">
                <Input />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={profileLoading}>
                Update Profile
              </Button>
            </Form>
          </Card>

          <Card title="Change Password">
            <Form form={passwordForm} layout="vertical" onFinish={handleUpdatePassword}>
              <Form.Item name="currentPassword" label="Current Password" rules={[{ required: true, message: 'Please enter current password' }]}>
                <Input.Password />
              </Form.Item>
              <Form.Item name="newPassword" label="New Password" rules={[{ required: true, min: 6, message: 'Password must be at least 6 characters' }]}>
                <Input.Password />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={passwordLoading}>
                Change Password
              </Button>
            </Form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;
