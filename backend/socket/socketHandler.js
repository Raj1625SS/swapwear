const jwt = require('jsonwebtoken');
const User = require('../models/User');

const initSocket = (io) => {
  // Authenticate socket connections using the same JWT
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.cookie?.split('; ').find((c) => c.startsWith('token='))?.split('=')[1];

      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('User not found'));

      socket.userId = String(user._id);
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    // Personal room for direct notifications
    socket.join(`user:${socket.userId}`);

    socket.on('join_swap', (swapId) => {
      socket.join(`swap:${swapId}`);
    });

    socket.on('leave_swap', (swapId) => {
      socket.leave(`swap:${swapId}`);
    });

    socket.on('typing', ({ swapId, isTyping }) => {
      socket.to(`swap:${swapId}`).emit('typing', { userId: socket.userId, isTyping });
    });

    socket.on('disconnect', () => {
      // Cleanup hook if needed (e.g. update lastActive)
    });
  });
};

module.exports = initSocket;
