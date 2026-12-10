import { useContext } from "react";
import { AuthContext } from "./AuthContext";

// Hook personalizado para acceder a la información de autenticación.
export function useAuth() {
  // Lee con useContext el valor que comparte AuthProvider.
  const context = useContext(AuthContext);

  // Verifica que se esté utilizando dentro de AuthProvider.
  if (!context) {
    throw new Error("useAuth debe utilizarse dentro de un AuthProvider.");
  }

  return context;
}
