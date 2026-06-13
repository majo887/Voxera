import React from "react";
import { FaMicrophone, FaMicrophoneSlash, FaVideo } from "react-icons/fa";

export default function RoomsPanel({
  rooms,
  selectedRoom,
  joinRoom,
  roomName,
  setRoomName,
  createRoom,
  joinVoiceChannel,
  voiceConnected,
  micEnabled,
  toggleMic,
  username,
  messages = []   // 👈 valor por defecto
}) {
  return (
    <div className="rooms-panel">
      <div className="server-name">Voxera Community</div>

      {/* Lista de salas */}
      <h3>CANALES DE TEXTO</h3>
      <div className="rooms-list">
        {rooms.map((room) => (
          <div
            key={room.id}
            className={`room ${selectedRoom?.id === room.id ? "active" : ""}`}
            onClick={() => joinRoom(room)}
          >
            <div className="room-name">
              <span>#</span>
              {room.name}
            </div>
          </div>
        ))}
      </div>

      {/* Crear nueva sala */}
      <div className="create-room">
        <input
          className="small-input"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          placeholder="Nueva sala..."
        />
        <button className="pink-btn" onClick={createRoom}>Crear</button>
      </div>

      {/* Controles de usuario */}
      <div className="user-settings">
        <div className="user-info">
          <span className="dot online"></span>
          <span className="username-tag">{username}</span>
        </div>

        <div className="action-icons">
          <button onClick={joinVoiceChannel} title="Conectar Voz" className="icon-btn">
            <FaMicrophone />
          </button>

          {voiceConnected && (
            <button
              onClick={toggleMic}
              className={`icon-btn ${!micEnabled ? "disabled" : ""}`}
              title={micEnabled ? "Micrófono activo" : "Micrófono apagado"}
            >
              {micEnabled ? <FaMicrophone /> : <FaMicrophoneSlash />}
            </button>
          )}

          <button onClick={joinVoiceChannel} title="Iniciar Videollamada" className="icon-btn">
            <FaVideo />
          </button>
        </div>
      </div>

    

      {/* Área de videollamada */}
      <div className="video-call-area">
        {/* Aquí se renderizan los streams remotos */}
      </div>
    </div>
  );
}