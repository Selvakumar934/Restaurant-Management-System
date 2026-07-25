import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Typography } from 'antd';
import {
  DashboardOutlined,
  ShoppingCartOutlined,
  CalendarOutlined,
  MenuOutlined,
  TableOutlined,
  AuditOutlined,
  DollarOutlined,
  TeamOutlined,
  SettingOutlined,
  StarOutlined,
  ProfileOutlined,
  CoffeeOutlined,
} from '@ant-design/icons';
import { ROLES } from '../../constants/roles';

const { Sider } = Layout;
const { Text } = Typography;

const Sidebar = ({ collapsed, userRole, toggleSidebar }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path);

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
      roles: ['admin', 'manager', 'customer', 'chef', 'waiter', 'cashier', 'inventory_manager'],
    },
    {
      key: '/orders',
      icon: <ShoppingCartOutlined />,
      label: 'Orders',
      roles: ['admin', 'manager', 'waiter', 'cashier'],
    },
    {
      key: '/menu',
      icon: <MenuOutlined />,
      label: 'Menu',
      roles: ['admin', 'manager', 'waiter', 'chef'],
    },
    {
      key: '/bookings',
      icon: <CalendarOutlined />,
      label: 'Bookings',
      roles: ['admin', 'manager', 'waiter'],
    },
    {
      key: '/tables',
      icon: <TableOutlined />,
      label: 'Tables',
      roles: ['admin', 'manager', 'waiter'],
    },
    {
      key: '/kitchen',
      icon: <CoffeeOutlined />,
      label: 'Kitchen',
      roles: ['admin', 'manager', 'chef', 'kitchen_staff'],
    },
    {
      key: '/inventory',
      icon: <AuditOutlined />,
      label: 'Inventory',
      roles: ['admin', 'manager', 'inventory_manager'],
    },
    {
      key: '/billing',
      icon: <DollarOutlined />,
      label: 'Billing',
      roles: ['admin', 'manager', 'cashier'],
    },
    {
      key: '/staff',
      icon: <TeamOutlined />,
      label: 'Staff',
      roles: ['admin', 'manager'],
    },
    {
      key: '/reports',
      icon: <ProfileOutlined />,
      label: 'Reports',
      roles: ['admin', 'manager'],
    },
    {
      key: '/feedback',
      icon: <StarOutlined />,
      label: 'Feedback',
      roles: ['admin', 'manager'],
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: 'Settings',
      roles: ['admin', 'manager'],
    },
  ];

  const filteredItems = menuItems
    .filter((item) => item.roles.includes(userRole))
    .map(({ roles, ...item }) => ({
      ...item,
      onClick: () => navigate(item.key),
    }));

  const getSelectedKey = () => {
    const match = menuItems.find((item) => isActive(item.key));
    return match ? match.key : '/dashboard';
  };

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={toggleSidebar}
      className="fixed left-0 top-0 h-screen z-20"
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        background: '#001529',
      }}
      width={200}
      collapsedWidth={80}
      trigger={null}
    >
      <div
        className="flex items-center justify-center h-16 border-b border-gray-700 cursor-pointer"
        onClick={() => navigate('/dashboard')}
      >
        {collapsed ? (
          <span className="text-white text-xl font-bold">R</span>
        ) : (
          <Text className="text-white text-lg font-bold m-0">Restaurant</Text>
        )}
      </div>

      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[getSelectedKey()]}
        items={filteredItems}
        className="border-r-0"
      />
    </Sider>
  );
};

export default Sidebar;

