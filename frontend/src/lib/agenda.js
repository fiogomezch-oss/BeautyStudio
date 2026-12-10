import { fechaHoy, aHora, aMinutos, intervaloSeCruza } from "./formato.js";

// Calcula las horas de inicio libres según la duración completa del servicio.
export function horariosLibres(agenda, duracion, citaIdExcluir) {

  // Devuelve una lista vacía si falta el horario o la duración.
  if (!agenda?.horarios || !duracion) return [];

  const disponibles = [];

  // Obtiene la hora actual en minutos.
  const ahora = new Date();
  const horaActual = ahora.getHours() * 60 + ahora.getMinutes();

  // Recorre los horarios de atención y pasa a minutos la apertura y el cierre.
  for (const h of agenda.horarios) {
    const inicio = aMinutos(h.horaInicio),
      fin = aMinutos(h.horaFin);
    if (inicio === null || fin === null) continue;
    // Prueba inicios cada 15 minutos mientras la cita pueda terminar antes del cierre.
    for (let t = Math.ceil(inicio / 15) * 15; t + duracion <= fin; t += 15) {
      // Descarta las horas que ya pasaron o coinciden con la hora actual si la agenda es de hoy.
      if (agenda.fecha === fechaHoy() && t <= horaActual) continue;
      // Busca citas traslapadas y omite la que se está editando.
      const ocupado = (agenda.citas || []).some(
        (c) =>
          c.id !== citaIdExcluir &&
          intervaloSeCruza(
            t,
            t + duracion,
            aMinutos(c.horaInicio),
            aMinutos(c.horaFin),
          ),
      );

      // Revisa las restricciones activas de todo el día o de parte del horario.
      const restringido = (agenda.restricciones || []).some(
        (r) =>
          r.activo !== false &&
          (r.todoElDia ||
            intervaloSeCruza(
              t,
              t + duracion,
              aMinutos(r.horaInicio),
              aMinutos(r.horaFin),
            )),
      );
      // Agrega la hora si no coincide con una cita o restricción.
      if (!ocupado && !restringido) disponibles.push(aHora(t));
    }
  }
  // Ordena las horas libres y quita las repetidas.
  return [...new Set(disponibles)].sort();
}
