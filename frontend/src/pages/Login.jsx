import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaMicrophone } from "react-icons/fa";

function Login() {
  const [username, setUsername] = useState("");
  const navigate = useNavigate();

  const handleLogin = () => {
    if (!username.trim()) return;
    localStorage.setItem("username", username);
    navigate("/dashboard");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <FaMicrophone className="login-icon" />
        <h1 className="login-title">Voxera</h1>
        <input
          type="text"
          placeholder="Nombre de usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="login-input"
        />
        <button onClick={handleLogin} className="login-btn">
          Entrar
        </button>
      </div>
    </div>
  );
}

export default Login;
