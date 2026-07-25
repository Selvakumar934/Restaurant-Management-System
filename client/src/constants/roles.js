export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  CASHIER: 'cashier',
  CHEF: 'chef',
  KITCHEN_STAFF: 'kitchen_staff',
  WAITER: 'waiter',
  INVENTORY_MANAGER: 'inventory_manager',
  CUSTOMER: 'customer',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.MANAGER]: 'Manager',
  [ROLES.CASHIER]: 'Cashier',
  [ROLES.CHEF]: 'Chef',
  [ROLES.KITCHEN_STAFF]: 'Kitchen Staff',
  [ROLES.WAITER]: 'Waiter',
  [ROLES.INVENTORY_MANAGER]: 'Inventory Manager',
  [ROLES.CUSTOMER]: 'Customer',
};

export const ROLE_COLORS = {
  [ROLES.ADMIN]: 'red',
  [ROLES.MANAGER]: 'blue',
  [ROLES.CASHIER]: 'green',
  [ROLES.CHEF]: 'purple',
  [ROLES.KITCHEN_STAFF]: 'orange',
  [ROLES.WAITER]: 'cyan',
  [ROLES.INVENTORY_MANAGER]: 'geekblue',
  [ROLES.CUSTOMER]: 'default',
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  READY: 'ready',
  SERVED: 'served',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
};

export const ORDER_STATUS_COLORS = {
  pending: 'orange',
  confirmed: 'blue',
  preparing: 'processing',
  ready: 'success',
  served: 'success',
  completed: 'default',
  cancelled: 'error',
  refunded: 'warning',
};

export const TABLE_STATUS = {
  AVAILABLE: 'available',
  OCCUPIED: 'occupied',
  RESERVED: 'reserved',
  MAINTENANCE: 'maintenance',
};

export const TABLE_STATUS_COLORS = {
  available: 'green',
  occupied: 'red',
  reserved: 'orange',
  maintenance: 'gray',
};
