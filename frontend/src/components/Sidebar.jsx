import React from "react";
import { FaUsers, FaComments, FaVideo, FaPlus, FaCog } from "react-icons/fa";

export default function Sidebar({ setActiveView }) {
  const handleLogout = () => {
    localStorage.removeItem("username");
    window.location.href = "/";
  };

  return (
    <div className="sidebar">
      {/* Logo inicial */}
      <div className="server-logo">V</div>

      {/* Usuarios */}
      <button
        className="sidebar-icon"
        onClick={() => setActiveView("users")}
        title="Usuarios"
      >
        <FaUsers />
      </button>

      {/* Salas */}
      <button
        className="sidebar-icon"
        onClick={() => setActiveView("rooms")}
        title="Salas"
      >
        <FaComments />
      </button>

      {/* Videollamada */}
      <button
        className="sidebar-icon"
        onClick={() => setActiveView("videollamada")}
        title="Videollamada"
      >
        <FaVideo />
      </button>

      {/* Crear sala */}
      <button
        className="sidebar-icon"
        onClick={() => setActiveView("create")}
        title="Crear sala"
      >
        <FaPlus />
      </button>

      {/* Configuración / Cerrar sesión */}
      <div className="sidebar-bottom">
        <button
          className="sidebar-icon"
          onClick={handleLogout}
          title="Cerrar Sesión"
        >
          <FaCog />
        </button>
      </div>
    </div>
  );
}
