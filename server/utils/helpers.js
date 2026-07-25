const crypto = require('crypto');

const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

const generateInvoiceNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `INV-${timestamp}-${random}`;
};

const generateEmployeeId = (department, count) => {
  const prefix = department.substring(0, 3).toUpperCase();
  const number = String(count + 1).padStart(4, '0');
  return `${prefix}${number}`;
};

const generateTableQRCode = (tableNumber) => {
  return `TBL-${tableNumber}-${crypto.randomBytes(4).toString('hex')}`;
};

const calculatePagination = (page = 1, limit = 10) => {
  const skip = (parseInt(page) - 1) * parseInt(limit);
  return { skip, limit: parseInt(limit), page: parseInt(page) };
};

const buildFilterQuery = (filters) => {
  const query = {};
  const allowedOperators = ['gt', 'gte', 'lt', 'lte', 'in', 'nin', 'ne'];
  
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue;
    
    if (typeof value === 'object' && !Array.isArray(value)) {
      const operatorConditions = {};
      for (const [op, opValue] of Object.entries(value)) {
        if (allowedOperators.includes(op)) {
          operatorConditions[`$${op}`] = opValue;
        }
      }
      if (Object.keys(operatorConditions).length > 0) {
        query[key] = operatorConditions;
      }
    } else {
      query[key] = value;
    }
  }
  return query;
};

const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim();
};

const calculateOrderTotals = (items, taxRate = 0.08, discountPercent = 0) => {
  const subtotal = items.reduce((sum, item) => {
    const itemTotal = item.price * item.quantity;
    const modifierTotal = (item.modifiers || []).reduce((mSum, mod) => mSum + (mod.price || 0), 0);
    return sum + itemTotal + modifierTotal;
  }, 0);

  const discountAmount = (subtotal * discountPercent) / 100;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * taxRate;
  const totalAmount = taxableAmount + taxAmount;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discountAmount: Math.round(discountAmount * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
  };
};

module.exports = {
  generateOrderNumber,
  generateInvoiceNumber,
  generateEmployeeId,
  generateTableQRCode,
  calculatePagination,
  buildFilterQuery,
  sanitizeInput,
  calculateOrderTotals,
};

