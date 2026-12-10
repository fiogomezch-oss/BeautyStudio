import { solicitar } from "../lib/api";

// Envía las credenciales al API y obtiene el token.
export async function loginUser(credentials) {
  const response = await solicitar("/usuarios/login", {
    metodo: "POST",
    datos: credentials,
    token: false,
  });

  // Busca el token dentro de los datos de la respuesta del API.
  const jwt = response?.data?.token;

  // Muestra un error si el API responde sin token.
  if (!jwt) {
    throw new Error("El API no devolvió el token de inicio de sesión.");
  }

  return jwt;
}

// Registra un nuevo cliente mediante el API.
export async function registerUser(userData) {
  // Envía el registro sin incluir un token de sesión.
  return solicitar("/usuarios/registro", {
    metodo: "POST",
    datos: userData,
    token: false,
  });
}

// Consulta los datos del usuario utilizando el token.
export async function getProfile(token) {
  const response = await solicitar("/usuarios/perfil", {
    token,
  });

  // Devuelve solo los datos del perfil que usa la aplicación.
  return response?.data;
}

// Define nombres alternativos para las funciones de autenticación.
export const registrarCliente = registerUser;

// Recibe el correo y la contraseña por separado para iniciar sesión.
export const loginUsuario = async (correo, password) =>
  loginUser({ correo, password });

// Obtiene el token guardado y consulta el perfil.
export async function obtenerPerfilUsuario() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Iniciá sesión para continuar.");
  }

  return getProfile(token);
}

// Elimina el token del almacenamiento local.
export function cerrarSesion() {
  localStorage.removeItem("token");
}
