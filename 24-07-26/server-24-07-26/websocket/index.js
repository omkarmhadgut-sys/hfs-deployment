const { initSocket } = require("./socket.server");
const registerSocketEvents = require("./socket.events");

const setupWebSocket = (server) => {
  const io = initSocket(server);
  registerSocketEvents(io);
};

module.exports = setupWebSocket;
