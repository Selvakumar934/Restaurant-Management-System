import { useSelector, useDispatch } from 'react-redux';
import { login, register, logout, clearError } from '../redux/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, token, isAuthenticated, loading, error } = useSelector((state) => state.auth);

  return {
    user,
    token,
    isAuthenticated,
    loading,
    error,
    login: (credentials) => dispatch(login(credentials)),
    register: (userData) => dispatch(register(userData)),
    logout: () => dispatch(logout()),
    clearError: () => dispatch(clearError()),
    isAdmin: user?.role === 'admin',
    isManager: user?.role === 'manager',
    isStaff: ['admin', 'manager', 'chef', 'kitchen_staff', 'waiter', 'cashier', 'inventory_manager'].includes(user?.role),
    isCustomer: user?.role === 'customer',
    hasRole: (roles) => roles.includes(user?.role),
  };
};
