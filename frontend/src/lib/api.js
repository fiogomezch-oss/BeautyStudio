// Dirección del API.
// Usa la dirección del entorno y deja el servidor local como opción por defecto.
const BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Elimina la barra final de la dirección.
export const API_URL = BASE.replace(/\/$/, "");

// Función general para hacer peticiones al API.
export async function solicitar(
  ruta,
  { metodo = "GET", datos, token = true, archivo = false } = {},
) {

  // Indica que esperamos una respuesta JSON.
  const headers = { Accept: "application/json" };
  
  // Obtiene el token de autenticación.
  // Toma un token recibido o busca el que está guardado si hace falta.
  const jwt =
    typeof token === "string"
      ? token
      : token
        ? localStorage.getItem("token")
        : null;

  // Agrega el token a la petición.
  if (jwt) headers.Authorization = `Bearer ${jwt}`;
  // Indica que se enviarán datos en JSON.
  if (datos !== undefined && !archivo)
    headers["Content-Type"] = "application/json";

  // Guarda la respuesta del API.
  let respuesta;

  // Intenta realizar la petición con fetch.
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      // Prepara el cuerpo solo si hay datos y envía el archivo tal como llega.
      ...(datos !== undefined
        ? { body: archivo ? datos : JSON.stringify(datos) }
        : {}),
    });

  // Muestra un aviso de conexión si la petición no llega al API.
  } catch {
    throw new Error(
      "No se pudo conectar al API. Comprobá que esté funcionando en el puerto 3000.",
    );
  }

  //consulta el tipo de contenido que nos devolvió el API
  const tipo = respuesta.headers.get("content-type") || "";
  
  // Convierte la respuesta a JSON si corresponde.
  const json = tipo.includes("application/json")
    ? await respuesta.json().catch(() => null)
    : null;

  // Comprueba si la petición falló.
  if (!respuesta.ok) {
    // Limpia el token si la sesión ya no es válida.
    if (respuesta.status === 401 && jwt) {
      localStorage.removeItem("token");
      // Avisa que la sesión expiró.
      window.dispatchEvent(new Event("beautystudio:sesion-expirada"));
    }

    // Obtiene los errores de validación del API.
    const validaciones = json?.validationErrors;

    	// Une los mensajes de error.
    const detalle = Array.isArray(validaciones)
      ? validaciones
          // Toma el mensaje de cada error y quita los que están vacíos.
          .map((x) => x.message || x.mensaje)
          .filter(Boolean)
          .join(". ")
      : "";

    // Prepara el mensaje de error.
    const error = new Error(
      detalle || json?.message || `La operación falló (${respuesta.status}).`,
    );

    // Guarda el código del error.
    error.status = respuesta.status;
    // Envía el error al código que hizo la petición.
    throw error;
  }
  // Devuelve los datos recibidos.
  return json;
}

// Consulta información.
export const get = (ruta) => solicitar(ruta);
	// Envía datos al API.
export const post = (ruta, datos) => solicitar(ruta, { metodo: "POST", datos });
// Actualiza un registro.
export const put = (ruta, datos) => solicitar(ruta, { metodo: "PUT", datos });
// Actualiza una parte del registro.
export const patch = (ruta, datos) =>
  solicitar(ruta, { metodo: "PATCH", datos });
