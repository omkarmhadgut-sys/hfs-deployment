const { registerUser, removeUser } = require("./socket.manager");

const registerSocketEvents = (io) => {
  io.on("connection", (socket) => {
    console.log("🔌 User connected:", socket.id);

    /**
     * Register user after login
     * frontend should send: userId + optional role
     */
    socket.on("register", ({ userId, role }) => {
      if (!userId) return;

      // Map userId -> socketId
      registerUser(userId, socket.id);

      // ✅ Join global room (for sendToAll alternative)
      socket.join("all_users");

      // ✅ Optional: Role-based room (future use)
      if (role) {
        socket.join(`role_${role}`);
      }

      console.log(`✅ User ${userId} registered with socket ${socket.id}`);
    });

    /**
     * Optional: Join custom room (vendor/team आधारित use cases)
     */
    socket.on("join_room", (roomName) => {
      socket.join(roomName);
      console.log(`📌 Socket ${socket.id} joined room: ${roomName}`);
    });

    /**
     * Optional: Leave room
     */
    socket.on("leave_room", (roomName) => {
      socket.leave(roomName);
      console.log(`📤 Socket ${socket.id} left room: ${roomName}`);
    });

    /**
     * Disconnect handling
     */
    socket.on("disconnect", () => {
      removeUser(socket.id);
      console.log("❌ User disconnected:", socket.id);
    });
  });
};

module.exports = registerSocketEvents;
