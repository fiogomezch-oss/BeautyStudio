// Junta el nombre y los apellidos disponibles.
export function nombreCompleto(usuario) {
  return (
        [usuario?.nombre, 
        usuario?.primerApellido, 
        usuario?.segundoApellido
    ].filter(Boolean)
      .join(" ") || "Sin nombre"
  );
}

// Muestra un monto en colones.
export function dinero(valor) {
  return new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    maximumFractionDigits: 0,
  }).format(Number(valor || 0));
}

// Cambia la fecha al formato día, mes y año.
export function fechaCorta(valor) {
  if (!valor) return "—";
  const fecha = String(valor).slice(0, 10).split("-");
  return fecha.length === 3
    ? `${fecha[2]}/${fecha[1]}/${fecha[0]}`
    : String(valor);
}

// Muestra solo la hora y los minutos.
export function horaCorta(valor) {
  return valor ? String(valor).slice(0, 5) : "—";
}

// Devuelve la fecha local de hoy como año, mes y día.
export function fechaHoy() {
  const h = new Date();
  return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, "0")}-${String(h.getDate()).padStart(2, "0")}`;
}

// Pasa una hora a la cantidad de minutos desde medianoche.
export function aMinutos(hora) {
  const [h, m] = String(hora ?? "")
    .split(":")
    .map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
}

// Convierte los minutos del día en una hora con formato HH:mm.
export function aHora(minutos) {
  if (minutos === null || minutos < 0 || minutos >= 1440) return "";
  return `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
}

// Suma la duración a la hora inicial para obtener la hora final.
export function horaFin(hora, duracion) {
  const m = aMinutos(hora);
  return m === null ? "" : aHora(m + Number(duracion || 0));
}

// Escoge el color de la etiqueta según el estado de la cita.
export function mostrarEstado(nombre) {
  const n = (nombre || "").toLowerCase();
  if (n.includes("pendiente")) return "bg-amber-100 text-amber-900";
  if (n.includes("confirm")) return "bg-blue-100 text-blue-900";
  if (n.includes("finaliz")) return "bg-green-100 text-green-900";
  if (n.includes("cancel")) return "bg-red-100 text-red-900";
  return "bg-violet-100 text-violet-900";
}

// Lee el nombre del estado con los formatos de cita que usa la aplicación.
export function estadoCita(cita) {
  return cita?.estadoCita?.nombre || cita?.estado?.nombre || "Sin estado";
}

// Arma el texto con la hora inicial y final de una cita.
export function citaHora(cita) {
  return `${horaCorta(cita?.horaInicio)} - ${horaCorta(cita?.horaFin)}`;
}

// Obtiene el nombre completo del empleado a partir de su perfil.
export function empleadoNombre(empleado) {
  return nombreCompleto(empleado?.usuario || empleado);
}

// Comprueba si dos rangos se cruzan sin contar los extremos que solo se tocan.
export function intervaloSeCruza(a, b, c, d) {
  return a < d && b > c;
}
