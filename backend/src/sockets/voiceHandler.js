import { createWebRtcTransport } from "../mediasoup/transports.js";
import {
  voiceRooms,
  initializeVoiceRoom,
  addRoomResource,
  removePeerFromRoom
} from "../state/rooms.js";

import { getRouter } from "../mediasoup/worker.js";

export function handleVoiceSockets(socket, io) {

  console.log(
    `👤 Usuario conectado por Socket: ${socket.id}`
  );

  // ==========================
  // CHAT DE TEXTO
  // ==========================

  socket.on(
    "join-room",
    ({ roomId, username }) => {

      socket.join(roomId);

      console.log(
        `📥 ${username} se unió al chat ${roomId}`
      );

    }
  );

  socket.on(
    "send-message",
    (data) => {

      io.to(data.roomId).emit(
        "receive-message",
        data
      );

    }
  );

  socket.on(
  "send-audio",
  (data) => {

    console.log(
      "🎵 Audio recibido:",
      data.username
    );

    io.to(
      data.roomId
    ).emit(
      "receive-audio",
      {
        username:
          data.username,

        audio:
          data.audio,

        isAudio: true,
      }
    );

  }
);
  socket.on(
    "typing",
    ({ roomId, username }) => {

      socket.to(roomId).emit(
        "user-typing",
        username
      );

    }
  );

  // ==========================
  // MEDIASOUP
  // ==========================

  socket.on(
    "get-rtp-capabilities",
    (callback) => {

      const router = getRouter();

      callback(
        router.rtpCapabilities
      );

    }
  );

  socket.on(
    "join-voice-channel",
    ({ roomId, roomName }) => {

      const room =
        initializeVoiceRoom(
          roomId,
          roomName
        );

      room.peers.add(
        socket.id
      );

      socket.join(
        `voice-${roomId}`
      );

      console.log(
        `🎙️ ${socket.id} conectado a voz ${roomName}`
      );

    }
  );

  socket.on(
    "create-webrtc-transport",
    async (
      { roomId, direction },
      callback
    ) => {

      try {

        const transport =
          await createWebRtcTransport();

        transport.appData = {
          socketId: socket.id,
          direction
        };

        addRoomResource(
          roomId,
          "transports",
          transport
        );

        callback({
          id: transport.id,
          iceParameters:
            transport.iceParameters,
          iceCandidates:
            transport.iceCandidates,
          dtlsParameters:
            transport.dtlsParameters,
        });

      } catch (error) {

        console.error(error);

        callback({
          error: error.message
        });

      }

    }
  );

  socket.on(
    "connect-transport",
    async ({
      roomId,
      transportId,
      dtlsParameters
    }) => {

      const room =
        voiceRooms[roomId];

      const transport =
        room?.transports.find(
          t => t.id === transportId
        );

      if (!transport) return;

      await transport.connect({
        dtlsParameters
      });

    }
  );

  socket.on(
    "produce",
    async (
      {
        roomId,
        transportId,
        kind,
        rtpParameters
      },
      callback
    ) => {

      const room =
        voiceRooms[roomId];

      const transport =
        room?.transports.find(
          t => t.id === transportId
        );

      if (!transport) {

        return callback({
          error:
            "Transporte no encontrado"
        });

      }

      const producer =
        await transport.produce({
          kind,
          rtpParameters
        });

      producer.appData = {
        socketId: socket.id
      };

      addRoomResource(
        roomId,
        "producers",
        producer
      );

      socket.to(
        `voice-${roomId}`
      ).emit(
        "new-producer",
        {
          producerId:
            producer.id
        }
      );

      callback({
        id: producer.id
      });

    }
  );

  // ==========================
  // DISCONNECT
  // ==========================

  socket.on(
    "disconnect",
    () => {

      console.log(
        `🛑 Usuario desconectado: ${socket.id}`
      );

      Object.keys(
        voiceRooms
      ).forEach(
        (roomId) => {

          removePeerFromRoom(
            roomId,
            socket.id
          );

        }
      );

    }
  );

}