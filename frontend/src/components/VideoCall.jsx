import { useState, useRef } from "react";
import socket from "../services/socket";

function VideoCall({ selectedRoom }) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);

  const [callActive, setCallActive] = useState(false);

  const startVideoCall = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStreamRef.current = stream;
    localVideoRef.current.srcObject = stream;

    const peer = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });
    peerConnectionRef.current = peer;

    stream.getTracks().forEach(track => peer.addTrack(track, stream));

    peer.ontrack = event => {
      remoteVideoRef.current.srcObject = event.streams[0];
    };

    peer.onicecandidate = event => {
      if (event.candidate) {
        socket.emit("ice-candidate", { roomId: selectedRoom.id, candidate: event.candidate });
      }
    };

    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);

    socket.emit("offer", { roomId: selectedRoom.id, offer });
    setCallActive(true);
  };

  const endVideoCall = () => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    setCallActive(false);
  };

  return (
    <div className="video-container">
      <video ref={localVideoRef} autoPlay muted playsInline />
      <video ref={remoteVideoRef} autoPlay playsInline />

      {!callActive ? (
        <button onClick={startVideoCall}>📹 Iniciar videollamada</button>
      ) : (
        <button onClick={endVideoCall}>✖️ Cortar videollamada</button>
      )}
    </div>
  );
}

export default VideoCall;
