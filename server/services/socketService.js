const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) {
        return next(new Error('Authentication required'));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`User connected: ${socket.userId}`);

    socket.join(`user:${socket.userId}`);
    socket.join(`role:${socket.userRole}`);

    if (['admin', 'manager', 'chef', 'kitchen_staff'].includes(socket.userRole)) {
      socket.join('kitchen');
    }
    if (['admin', 'manager', 'cashier'].includes(socket.userRole)) {
      socket.join('billing');
    }
    if (['admin', 'manager'].includes(socket.userRole)) {
      socket.join('admin');
    }

    socket.on('join-order', (orderId) => {
      socket.join(`order:${orderId}`);
    });

    socket.on('leave-order', (orderId) => {
      socket.leave(`order:${orderId}`);
    });

    socket.on('join-table', (tableId) => {
      socket.join(`table:${tableId}`);
    });

    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${socket.userId}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

const emitOrderUpdate = (orderId, data) => {
  io.to(`order:${orderId}`).emit('order:updated', data);
  io.to('kitchen').emit('order:updated', data);
  io.to('billing').emit('order:updated', data);
};

const emitKitchenUpdate = (data) => {
  io.to('kitchen').emit('kitchen:updated', data);
};

const emitTableUpdate = (tableId, data) => {
  io.to(`table:${tableId}`).emit('table:updated', data);
  io.emit('table:status-changed', data);
};

const emitNotification = (userId, notification) => {
  io.to(`user:${userId}`).emit('notification:new', notification);
};

const emitInventoryAlert = (data) => {
  io.to('role:inventory_manager').emit('inventory:alert', data);
  io.to('role:admin').emit('inventory:alert', data);
};

module.exports = {
  initSocket,
  getIO,
  emitOrderUpdate,
  emitKitchenUpdate,
  emitTableUpdate,
  emitNotification,
  emitInventoryAlert,
};
