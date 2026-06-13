// frontend/src/main.jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css"; // Tu archivo de estilos principal
import App from "./App.jsx"; // 💡 Debe apuntar directo al archivo en la raíz

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);