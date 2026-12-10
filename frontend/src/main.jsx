import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import App from "./App.jsx";
import "./index.css";

// Monta la aplicación en el elemento root y activa las comprobaciones de React en desarrollo.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* Habilita la navegación según la dirección del navegador. */}
    <BrowserRouter>
      {/* Comparte la sesión con todas las páginas. */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
