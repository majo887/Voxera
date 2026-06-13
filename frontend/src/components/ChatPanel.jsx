import { useRef, useState, useEffect } from "react";
import { FaMicrophone, FaMicrophoneSlash, FaPaperPlane } from "react-icons/fa";

export default function ChatPanel({
  selectedRoom,
  messages,
  message,
  setMessage,
  sendMessage,
  typingUser,
  socket,
  username
}) {
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // ==========================
  // INICIAR GRABACIÓN
  // ==========================
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = reader.result;
          if (selectedRoom) {
            socket.emit(
  "send-audio",
  {
    roomId: selectedRoom.id,
    username,
    audio: base64Audio
  }
);
          }
        };
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      console.error(err);
      alert("Permite acceso al micrófono");
    }
  };

  // ==========================
  // DETENER GRABACIÓN
  // ==========================
  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  // ==========================
  // RECEPCIÓN DE NOTAS DE VOZ
  // ==========================
 socket.on(
  "voice-note",
  (data) => {

    console.log(
      "🎙 AUDIO RECIBIDO",
      data
    );

    setMessages(
      prev => [
        ...prev,
        data
      ]
    );

  }
);

  return (
    <div className="chat-panel">
      {/* HEADER */}
      <div className="chat-header">
        <div className="channel-title">
          <span>#</span>
          <span>{selectedRoom?.name || "general"}</span>
        </div>
      </div>

      {/* MENSAJES */}
      <div className="messages">
        {messages.length === 0 && (
          <div className="empty-chat">
            <h2>Bienvenido a #{selectedRoom?.name}</h2>
            <p>Este es el comienzo del canal.</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div key={index} className="message-row">
            <div className="message-avatar">
              {msg.username?.charAt(0).toUpperCase()}
            </div>
            <div className="message-content">
              <span className="msg-user">{msg.username}</span>
              {msg.isAudio ? (
                <div className="audio-message">
                  <audio controls src={msg.audio} className="audio-player-pastel" />
                </div>
              ) : (
                <p className="msg-text">{msg.message}</p>
              )}
            </div>
          </div>
        ))}

        {typingUser && (
          <div className="typing-indicator">✍️ {typingUser} está escribiendo...</div>
        )}
      </div>

      {/* INPUT */}
      <div className="input-area">
        <div className="input-wrapper">
          <input
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (selectedRoom) {
                socket.emit("typing", { roomId: selectedRoom.id, username });
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                sendMessage();
              }
            }}
            placeholder={`Enviar mensaje a #${selectedRoom?.name || "general"}`}
          />

          {/* BOTÓN MICRÓFONO */}
          <button
            className={recording ? "record-btn active" : "record-btn"}
            onClick={recording ? stopRecording : startRecording}
          >
            {recording ? <FaMicrophoneSlash /> : <FaMicrophone />}
          </button>

          {/* BOTÓN ENVIAR */}
          <button className="send-btn" onClick={sendMessage}>
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </div>
  );
}
