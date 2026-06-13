// backend/src/state/rooms.js

// Almacén central de las salas de voz
// Estructura interna esperada:
// {
//   [roomId]: {
//      name: "General",
//      transports: [], // Lista de WebRtcTransports activos
//      producers: [],  // Lista de Producers (audios en vivo) activos
//      consumers: [],  // Lista de Consumers activos
//      peers: new Set() // IDs de sockets de los usuarios adentro
//   }
// }
export const voiceRooms = {};

/**
 * Crea o inicializa una sala de voz en el estado si no existe
 */
export function initializeVoiceRoom(roomId, roomName) {
  if (!voiceRooms[roomId]) {
    voiceRooms[roomId] = {
      name: roomName,
      transports: [],
      producers: [],
      consumers: [],
      peers: new Set()
    };
    console.log(`🏠 Sala de voz [${roomName}] inicializada en el estado.`);
  }
  return voiceRooms[roomId];
}

/**
 * Añade un elemento (transport, producer, etc.) al array correspondiente de una sala
 */
export function addRoomResource(roomId, resourceType, resource) {
  if (voiceRooms[roomId] && voiceRooms[roomId][resourceType]) {
    voiceRooms[roomId][resourceType].push(resource);
  }
}

/**
 * Limpia los recursos de un usuario (peer) cuando se desconecta
 */
export function removePeerFromRoom(roomId, socketId) {
  const room = voiceRooms[roomId];

  if (!room) return;

  room.peers.delete(socketId);

  room.transports =
    room.transports.filter((t) => {

      if (
        t.appData?.socketId === socketId
      ) {
        t.close();
        return false;
      }

      return true;
    });

  room.producers =
    room.producers.filter((p) => {

      if (
        p.appData?.socketId === socketId
      ) {
        p.close();
        return false;
      }

      return true;
    });

  room.consumers =
    room.consumers.filter((c) => {

      if (
        c.appData?.socketId === socketId
      ) {
        c.close();
        return false;
      }

      return true;
    });

  if (room.peers.size === 0) {

    console.log(
      `🧹 Sala ${roomId} vacía`
    );

    // delete voiceRooms[roomId];
  }
}