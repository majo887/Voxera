import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
  transports: ["polling", "websocket"],
  reconnection: true,
  reconnectionAttempts: 10,
});

socket.on("connect", () => {
  console.log("✅ Conectado:", socket.id);
});

socket.on("disconnect", () => {
  console.log("❌ Desconectado");
});

socket.on("connect_error", (err) => {
  console.error("❌ ERROR:", err);
});

export default socket;