import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Layout } from 'antd';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '../../hooks/useAuth';

const { Content } = Layout;

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const toggleSidebar = () => setCollapsed(!collapsed);
  return (
    <Layout className="min-h-screen">
      <Sidebar collapsed={collapsed} userRole={user?.role} toggleSidebar={toggleSidebar} />
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'all 0.2s' }}>
        <Navbar collapsed={collapsed} toggleSidebar={toggleSidebar} user={user} />
        <Content className="p-6 bg-gray-50 min-h-[calc(100vh-64px)] mt-16">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
