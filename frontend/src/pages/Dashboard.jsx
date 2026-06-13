import { useState, useEffect, useRef } from "react";
import Sidebar from "../components/Sidebar";
import RoomsPanel from "../components/RoomsPanel";
import ChatPanel from "../components/ChatPanel";
import UsersPanel from "../components/UsersPanel";
import socket from "../services/socket";

console.log("SOCKET CARGADO:", socket);

socket.on("connect", () => {
  console.log("✅ SOCKET CONECTADO:", socket.id);
});

socket.on("connect_error", (err) => {
  console.log("❌ SOCKET ERROR:", err.message);
});

socket.on("disconnect", () => {
  console.log("❌ SOCKET DESCONECTADO");
});


function Dashboard() {
  const username =
    localStorage.getItem("username") ||
    `Usuario_${Math.floor(Math.random() * 1000)}`;

  const [rooms, setRooms] = useState([
    {
      id: "general",
      name: "general",
    },
  ]);

  const [selectedRoom, setSelectedRoom] = useState({
    id: "general",
    name: "general",
  });

  const [roomName, setRoomName] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [users, setUsers] = useState([]);
  const [typingUser, setTypingUser] = useState("");
  const [activeView, setActiveView] = useState("rooms");
const remoteVideoRef =  useRef(null); useEffect(() => {

  console.log(
    "📨 MENSAJES ACTUALES",
    messages
  );

}, [messages]);
  // ==========================
  // VIDEOLLAMADA
  // ==========================
  const [callActive, setCallActive] = useState(false);

  const localVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
 

  // ==========================
  // SOCKETS (SOLO UNA VEZ)
  // ==========================
  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    socket.emit("join-user", username);

    // ==========================
    // USUARIOS
    // ==========================
    socket.on("update-users-list", (usersList) => {
      console.log("👥 Usuarios:", usersList);
      setUsers(usersList);
    });

    // ==========================
    // SALAS
    // ==========================
    socket.on("rooms-updated", (roomsData) => {
      console.log("📂 SALAS RECIBIDAS:", roomsData);
      setRooms(roomsData);
    });

    // ==========================
    // HISTORIAL
    // ==========================
    socket.on("room-history", (history) => {
      console.log("📜 Historial:", history);
      setMessages(history);
    });

    // ==========================
    // MENSAJES
    // ==========================
    socket.on("receive-message", (data) => {
      console.log("💬 MENSAJE:", data);

      setMessages((prev) => [
        ...prev,
        data,
      ]);
    });

    // ==========================
    // AUDIO
    // ==========================
    socket.on("voice-note", (data) => {
      console.log("🎙 AUDIO:", data);

      setMessages((prev) => [
        ...prev,
        data,
      ]);
    });
socket.on(
  "offer",
  async (offer) => {

    const peer =
      new RTCPeerConnection({

        iceServers: [

          {
            urls:
              "stun:stun.l.google.com:19302"
          }

        ]

      });

    peerConnectionRef.current =
      peer;

    const stream =
      await navigator
      .mediaDevices
      .getUserMedia({

        video: true,
        audio: true

      });

    localStreamRef.current =
      stream;

    if (
      localVideoRef.current
    ) {

      localVideoRef.current
        .srcObject =
        stream;

    }

    stream
      .getTracks()
      .forEach(track => {

        peer.addTrack(
          track,
          stream
        );

      });

    peer.ontrack =
      (event) => {

        if (
          remoteVideoRef.current
        ) {

          remoteVideoRef.current
            .srcObject =
            event.streams[0];

        }

      };

    await peer
      .setRemoteDescription(
        offer
      );

    const answer =
      await peer
      .createAnswer();

    await peer
      .setLocalDescription(
        answer
      );

    socket.emit(
      "answer",
      {

        roomId:
          selectedRoom.id,

        answer

      }
    );

  }
);

socket.on(
  "answer",
  async (answer) => {

    if (
      peerConnectionRef.current
    ) {

      await peerConnectionRef
      .current
      .setRemoteDescription(
        answer
      );

    }

  }
);

socket.on(
  "ice-candidate",
  async (candidate) => {

    if (
      peerConnectionRef.current
    ) {

      await peerConnectionRef
      .current
      .addIceCandidate(
        candidate
      );

    }

  }
);
    // ==========================
    // TYPING
    // ==========================
    socket.on("user-typing", (user) => {
      setTypingUser(user);

      setTimeout(() => {
        setTypingUser("");
      }, 2000);
    });

    return () => {
      socket.off("update-users-list");
      socket.off("rooms-updated");
      socket.off("room-history");
      socket.off("receive-message");
      socket.off("voice-note");
      socket.off("user-typing");
    };
  }, []);

  // ==========================
  // CAMBIO DE SALA
  // ==========================
  useEffect(() => {
    if (!selectedRoom) return;

    socket.emit("join-room", {
      roomId: selectedRoom.id,
      username,
    });
  }, [selectedRoom]);

  // ==========================
  // ENTRAR A UNA SALA
  // ==========================
  const joinRoom = (room) => {
    setSelectedRoom(room);
  };

  // ==========================
  // CREAR SALA
  // ==========================
  const createRoom = () => {
    if (!roomName.trim()) return;

    socket.emit("create-room", roomName);

    setRoomName("");
  };

  // ==========================
  // ENVIAR MENSAJE
  // ==========================
  const sendMessage = () => {
    if (!selectedRoom || !message.trim()) return;

    socket.emit("send-message", {
      roomId: selectedRoom.id,
      username,
      message,
    });

    setMessage("");
  };

  // ==========================
  // VIDEOLLAMADA
  // ==========================
  const startVideoCall =
  async () => {

    try {

      const stream =
        await navigator
        .mediaDevices
        .getUserMedia({

          video: true,
          audio: true

        });

      localStreamRef.current =
        stream;

      localVideoRef.current
        .srcObject =
        stream;

      socket.emit(
        "join-call-room",
        {
          roomId:
            selectedRoom.id
        }
      );

      const peer =
        new RTCPeerConnection({

          iceServers: [

            {
              urls:
                "stun:stun.l.google.com:19302"
            }

          ]

        });

      peerConnectionRef.current =
        peer;

      stream.getTracks().forEach(track => {

          peer.addTrack(track,stream);

        });

      peer.onicecandidate =
        (event) => {

          if (
            event.candidate
          ) {

            socket.emit(
              "ice-candidate",
              {

                roomId:
                  selectedRoom.id,

                candidate:
                  event.candidate

              }
            );

          }

        };

     peer.ontrack = (event) => {

  console.log(
    "📹 Stream remoto recibido"
  );

  console.log(
    "🎤 Tracks remotos:",
    event.streams[0].getAudioTracks()
  );

  if (remoteVideoRef.current) {

    remoteVideoRef.current.srcObject =
      event.streams[0];

  }

};

      const offer =
        await peer
        .createOffer();

      await peer
        .setLocalDescription(
          offer
        );

      socket.emit(
        "offer",
        {

          roomId:
            selectedRoom.id,

          offer

        }
      );

      setCallActive(
        true
      );

    }

    catch (error) {

      console.error(
        error
      );

    }

  };

  const endVideoCall = () => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    if (localStreamRef.current) {
      localStreamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      localStreamRef.current = null;
    }

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    setCallActive(false);
  };

  return (
    <div className="dashboard">

      <Sidebar
        setActiveView={setActiveView}
      />

      {(activeView === "rooms" ||
        activeView === "create") && (
        <RoomsPanel
  rooms={rooms}
  selectedRoom={selectedRoom}
  joinRoom={joinRoom}
  roomName={roomName}
  setRoomName={setRoomName}
  createRoom={createRoom}
  username={username}
/>
      )}

      {activeView === "users" && (
        <UsersPanel
          users={users}
        />
      )}

      {activeView === "videollamada" && (
  <div className="video-call-panel">

    <h3>
      📹 Videollamada
    </h3>

    <div className="video-container">

      <video
        ref={localVideoRef}
        autoPlay
        playsInline
        className="video-box"
      />

      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        className="video-box"
      />

    </div>

    <div className="video-controls">

      {!callActive ? (

        <button
          className="btn-call"
          onClick={startVideoCall}
        >
          Iniciar videollamada
        </button>

      ) : (

        <button
          className="btn-call end"
          onClick={endVideoCall}
        >
          Cortar videollamada
        </button>

      )}

    </div>

  </div>
)}

      <ChatPanel
        selectedRoom={selectedRoom}
        messages={messages}
        message={message}
        setMessage={setMessage}
        sendMessage={sendMessage}
        typingUser={typingUser}
        socket={socket}
        username={username}
      />

    </div>
  );
}

export default Dashboard;