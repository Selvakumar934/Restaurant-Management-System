import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuth } from '../hooks/useAuth';
import MainLayout from '../components/layout/MainLayout';

// Lazy loaded pages
const Login = lazy(() => import('../pages/auth/Login'));
const Register = lazy(() => import('../pages/auth/Register'));
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword'));

// Customer pages
const CustomerDashboard = lazy(() => import('../pages/customer/Dashboard'));
const MyOrders = lazy(() => import('../pages/customer/MyOrders'));
const BookTable = lazy(() => import('../pages/customer/BookTable'));
const Feedback = lazy(() => import('../pages/customer/Feedback'));
const CustomerProfile = lazy(() => import('../pages/customer/Profile'));

// Admin pages
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));
const Users = lazy(() => import('../pages/admin/Users'));
const Tables = lazy(() => import('../pages/admin/Tables'));
const Orders = lazy(() => import('../pages/admin/Orders'));
const Inventory = lazy(() => import('../pages/admin/Inventory'));
const Staff = lazy(() => import('../pages/admin/Staff'));
const Reports = lazy(() => import('../pages/admin/Reports'));
const Settings = lazy(() => import('../pages/admin/Settings'));

// Staff pages
const KitchenDashboard = lazy(() => import('../pages/kitchen/KitchenDashboard'));
const BillingDashboard = lazy(() => import('../pages/billing/BillingDashboard'));

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <Spin size="large" />
  </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected routes with layout */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Customer routes */}
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/book-table" element={<BookTable />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/profile" element={<CustomerProfile />} />

          {/* Admin routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roles={['admin', 'manager']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <Users />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/tables"
            element={
              <ProtectedRoute roles={['admin', 'manager']}>
                <Tables />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute roles={['admin', 'manager', 'cashier']}>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/inventory"
            element={
              <ProtectedRoute roles={['admin', 'manager', 'inventory_manager']}>
                <Inventory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/staff"
            element={
              <ProtectedRoute roles={['admin', 'manager']}>
                <Staff />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute roles={['admin', 'manager']}>
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute roles={['admin']}>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* Kitchen routes */}
          <Route
            path="/kitchen"
            element={
              <ProtectedRoute roles={['admin', 'manager', 'chef', 'kitchen_staff']}>
                <KitchenDashboard />
              </ProtectedRoute>
            }
          />

          {/* Billing routes */}
          <Route
            path="/billing"
            element={
              <ProtectedRoute roles={['admin', 'manager', 'cashier']}>
                <BillingDashboard />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Default redirect */}
        <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
