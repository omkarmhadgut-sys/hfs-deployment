const { getIO } = require("./socket.server");

const userSocketMap = new Map();

/**
 * Register user
 */
const registerUser = (userId, socketId) => {
  userSocketMap.set(userId, socketId);
};

/**
 * Remove disconnected user
 */
const removeUser = (socketId) => {
  for (let [userId, id] of userSocketMap.entries()) {
    if (id === socketId) {
      userSocketMap.delete(userId);
      break;
    }
  }
};

/**
 * Send to specific user
 */
const sendToUser = (userId, event, data) => {
  const io = getIO();
  const socketId = userSocketMap.get(userId);

  if (socketId) {
    io.to(socketId).emit(event, data);
  }
};

/**
 * Send to ALL connected users
 */
const sendToAll = (event, data) => {
  const io = getIO();
  io.emit(event, data);
};

/**
 * Send to multiple users (array)
 */
const sendToUsers = (userIds, event, data) => {
  userIds.forEach((userId) => {
    sendToUser(userId, event, data);
  });
};

module.exports = {
  registerUser,
  removeUser,
  sendToUser,
  sendToUsers,
  sendToAll,
};
