import { createContext } from "react";

// El valor inicial es nulo hasta que el proveedor comparte la sesión.
// Crea el contexto donde se comparte la información de autenticación.
export const AuthContext = createContext(null);
