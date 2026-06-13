import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import * as mediasoup from "mediasoup";

const app = express();

app.use(cors());
app.use(express.json());

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
  },
});

app.get("/", (req, res) => {
  res.send("🚀 Voxera Backend Online");
});

let worker;
let router;

const transports = [];
const producers = [];
const consumers = [];
// ==========================
// VARIABLES
// ==========================

const connectedUsers = {};

let rooms = [
  {
    id: "general",
    name: "general",
  },
];

const roomMessages = {};

// ==========================
// SOCKET.IO
// ==========================

io.on("connection", (socket) => {
  console.log("🔌 Cliente conectado:", socket.id);

  // ==========================
  // NUEVO USUARIO
  // ==========================

  socket.on("join-user", (username) => {
    connectedUsers[socket.id] = username;

    console.log(`👤 Usuario conectado: ${username}`);

    io.emit(
      "update-users-list",
      Object.values(connectedUsers)
    );

    socket.emit(
      "rooms-updated",
      rooms
    );
  });

  // ==========================
  // CREAR SALA
  // ==========================

  socket.on("create-room", (roomName) => {
    if (!roomName?.trim()) return;

    const exists = rooms.find(
      (r) =>
        r.name.toLowerCase() ===
        roomName.toLowerCase()
    );

    if (exists) {
      return;
    }

    const newRoom = {
      id: Date.now().toString(),
      name: roomName.trim(),
    };

    rooms.push(newRoom);

    roomMessages[newRoom.id] = [];

    console.log(
      "📂 Nueva sala:",
      newRoom.name
    );

    io.emit(
      "rooms-updated",
      rooms
    );
  });

  // ==========================
  // ENTRAR A SALA
  // ==========================

  socket.on(
    "join-room",
    ({ roomId, username }) => {
      try {
        // salir de todas las salas anteriores
        socket.rooms.forEach((room) => {
          if (room !== socket.id) {
            socket.leave(room);
          }
        });

        socket.join(roomId);

        console.log(
          `👤 ${username} entró a ${roomId}`
        );

        socket.emit(
          "room-history",
          roomMessages[roomId] || []
        );
      } catch (error) {
        console.error(
          "❌ Error join-room:",
          error
        );
      }
    }
  );

  // ==========================
  // MENSAJES
  // ==========================

  socket.on(
    "send-message",
    ({
      roomId,
      username,
      message,
    }) => {
      if (!message?.trim()) return;

      const msg = {
        username,
        message,
        createdAt: Date.now(),
      };

      if (!roomMessages[roomId]) {
        roomMessages[roomId] = [];
      }

      roomMessages[roomId].push(msg);

      io.to(roomId).emit(
        "receive-message",
        msg
      );

      console.log(
        `💬 ${username}: ${message}`
      );
    }
  );

  // ==========================
  // NOTAS DE VOZ
  // ==========================

  socket.on(
    "send-audio",
    ({
      roomId,
      username,
      audio,
    }) => {
      const audioMessage = {
        username,
        audio,
        isAudio: true,
        createdAt: Date.now(),
      };

      if (!roomMessages[roomId]) {
        roomMessages[roomId] = [];
      }

      roomMessages[roomId].push(
        audioMessage
      );

      io.to(roomId).emit(
        "voice-note",
        audioMessage
      );

      console.log(
        `🎙 Audio recibido de ${username}`
      );
    }
  );

  // ==========================
  // TYPING
  // ==========================

  socket.on(
    "typing",
    ({
      roomId,
      username,
    }) => {
      socket.to(roomId).emit(
        "user-typing",
        username
      );
    }
  );

// ==========================
// WEBRTC SIGNALING
// ==========================

socket.on(
  "join-call-room",
  ({ roomId }) => {

    socket.join(
      `call-${roomId}`
    );

    console.log(
      `📹 Usuario entró a videollamada ${roomId}`
    );

  }
);

socket.on(
  "offer",
  ({
    roomId,
    offer
  }) => {

    socket.to(
      `call-${roomId}`
    ).emit(
      "offer",
      offer
    );

  }
);

socket.on(
  "answer",
  ({
    roomId,
    answer
  }) => {

    socket.to(
      `call-${roomId}`
    ).emit(
      "answer",
      answer
    );

  }
);

socket.on(
  "ice-candidate",
  ({
    roomId,
    candidate
  }) => {

    socket.to(
      `call-${roomId}`
    ).emit(
      "ice-candidate",
      candidate
    );

  }
);

  // ==========================
  // DESCONECTAR
  // ==========================

  socket.on("disconnect", () => {
    console.log(
      "❌ Desconectado:",
      socket.id
    );

    delete connectedUsers[socket.id];

    io.emit(
      "update-users-list",
      Object.values(
        connectedUsers
      )
    );
  });
});


const PORT = 5000;

httpServer.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log(
      `🚀 Voxera ejecutándose en puerto ${PORT}`
    );
  }
);