import { mostrarEstado } from "../lib/formato";
// Muestra el estado como una etiqueta de color.
export default function EstadoBadge({ nombre, activo }) {
  // Usa el nombre del estado o muestra si el registro está activo.
  const texto = nombre || (activo ? "Activo" : "Inactivo");
  // Escoge el color según el estado de la cita o del registro.
  const estilo = nombre
    ? mostrarEstado(nombre)
    : activo
      ? "bg-green-100 text-green-800"
      : "bg-red-100 text-red-800";
  return <span className={`pill ${estilo}`}>{texto}</span>;
}
