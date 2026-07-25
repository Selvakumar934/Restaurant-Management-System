import { useState } from 'react';
import { Layout, Button, Avatar, Dropdown, Space, Badge, Typography } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const { Header } = Layout;
const { Text } = Typography;

const Navbar = ({ collapsed, toggleSidebar, user }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [notifications] = useState(3);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const menuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
      onClick: () => navigate('/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
      onClick: () => navigate('/settings'),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <Header
      className="fixed top-0 right-0 z-10 flex items-center justify-between px-6 bg-white shadow-sm"
      style={{
        left: collapsed ? 80 : 200,
        height: 64,
        transition: 'all 0.2s',
        borderBottom: '1px solid #f0f0f0',
      }}
    >
      <div className="flex items-center gap-4">
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggleSidebar}
          className="text-lg"
        />
        <Text className="text-gray-500 text-sm hidden sm:block">
          Welcome back, {user?.name || 'User'}
        </Text>
      </div>

      <Space size="middle" className="flex items-center">
        <Badge count={notifications} size="small">
          <Button
            type="text"
            icon={<BellOutlined className="text-lg" />}
            className="flex items-center justify-center"
          />
        </Badge>

        <Dropdown menu={{ items: menuItems }} placement="bottomRight" trigger={['click']}>
          <Space className="cursor-pointer hover:bg-gray-50 rounded-lg px-2 py-1">
            <Avatar
              size="small"
              icon={<UserOutlined />}
              className="bg-blue-500"
              src={user?.avatar || undefined}
            />
            <span className="text-sm font-medium hidden sm:inline">{user?.name}</span>
          </Space>
        </Dropdown>
      </Space>
    </Header>
  );
};

export default Navbar;
