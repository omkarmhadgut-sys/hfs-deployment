import { io } from "socket.io-client";
import { BACKEND_ORIGIN } from "./config/env";

const socket = io(BACKEND_ORIGIN, {
  transports: ["websocket"],
  withCredentials: true,
});

socket.on("connect", () => {
  console.log("Socket connected:", socket.id);
});

socket.on("disconnect", () => {
  console.log("Socket disconnected");
});

export default socket;
