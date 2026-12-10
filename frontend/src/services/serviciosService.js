import { API_URL, get, patch, post, put, solicitar } from "../lib/api";

// Consulta la lista completa de servicios.
export const getServicios = () => get("/servicios");

// Consulta solo los servicios activos.
export const getServiciosActivos = () => get("/servicios/activos");

// Busca un servicio por su identificador.
export const getServicioPorId = (id) => get(`/servicios/${id}`);

// Envía los datos de un servicio nuevo.
export const crearServicio = (datos) => post("/servicios", datos);

// Guarda los cambios de un servicio.
export const actualizarServicio = (id, datos) => put(`/servicios/${id}`, datos);

// Envía el cambio para activar o desactivar un servicio.
export const estadoServicio = (id, activo) =>
  patch(`/servicios/${id}/estado`, { activo });

// Construye el enlace de descarga si hay un nombre de imagen.
export const urlImagenServicio = (nombre) =>
  nombre ? `${API_URL}/images/download/${encodeURIComponent(nombre)}` : null;

// Sube la imagen y devuelve el nombre con que quedó guardada.
export async function subirImagenServicio(archivo, anterior) {
  
    // Prepara el formulario con la imagen y el nombre anterior si existe.
  const form = new FormData();
  form.append("image", archivo);
  if (anterior) form.append("previousFileName", anterior);
 
  // Envía el archivo al API y comprueba que regrese el nombre.
  const resultado = await solicitar("/images/upload", {
    metodo: "POST",
    datos: form,
    archivo: true,
  });
  if (!resultado?.fileName)
    throw new Error("El API no devolvió el nombre de la imagen.");
  return resultado.fileName;
}
