import { horaCorta, empleadoNombre, estadoCita } from "../lib/formato";
import { horariosLibres } from "../lib/agenda";
/** Slots de 15 minutos; verificamos el intervalo completo del servicio. */
// Muestra las horas seleccionables, las citas ocupadas y las restricciones del empleado.
export default function AgendaEmpleado({
  agenda,
  cargando,
  error,
  duracion,
  seleccionado,
  alElegir,
  citaIdExcluir,
}) {
  // Enseña la carga, el error o lo que falta elegir antes de mostrar la agenda.
  if (cargando) return <p role="status">Consultando agenda del empleado...</p>;
  if (error)
    return (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    );
  if (!agenda)
    return (
      <p className="muted text-sm">
        Seleccioná servicio, empleado y fecha para consultar la agenda.
      </p>
    );

  // Calcula las horas libres sin contar la cita que se está editando.
  const libres = horariosLibres(agenda, duracion, citaIdExcluir);
  return (
    <div className="space-y-4">
      <p className="font-semibold">
        {empleadoNombre(agenda.empleado)} · {agenda.fecha}
      </p>
      {/* Muestra un botón por cada hora libre y marca la seleccionada. */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg bg-green-50 p-3">
          <h4 className="mb-2 text-sm font-bold text-green-900">
            Horarios libres
          </h4>
          <p className="mb-2 text-xs text-green-900">
            {libres.length} opciones de inicio que permiten el servicio
            completo.
          </p>
          <div className="flex max-h-32 flex-wrap gap-1 overflow-auto">
            {libres.map((h) => (
              <button
                type="button"
                key={h}
                aria-pressed={h === seleccionado}
                onClick={() => alElegir(h)}
                className={`rounded-md border px-2 py-1 text-xs ${h === seleccionado ? "border-[color:var(--studio-primary)] bg-[color:var(--studio-primary)] text-white" : "border-green-400 bg-white text-green-900"}`}
              >
                {h}
              </button>
            ))}
          </div>
          {!libres.length && (
            <p className="text-xs text-green-900">
              No hay inicios disponibles para esta duración.
            </p>
          )}
        </div>
        {/* Lista las citas ocupadas, sin incluir la que se está editando. */}
        <div className="rounded-lg bg-blue-50 p-3">
          <h4 className="mb-2 text-sm font-bold text-blue-900">
            Citas ocupadas
          </h4>
          {(agenda.citas || []).filter((c) => c.id !== citaIdExcluir).length ? (
            (agenda.citas || [])
              .filter((c) => c.id !== citaIdExcluir)
              .map((c) => (
                <p className="mb-2 text-xs text-blue-900" key={c.id}>
                  {horaCorta(c.horaInicio)} - {horaCorta(c.horaFin)} ·{" "}
                  {c.servicio?.nombre} ({estadoCita(c)})
                </p>
              ))
          ) : (
            <p className="text-xs text-blue-900">No hay citas ocupadas.</p>
          )}
        </div>
        {/* Muestra el motivo y las horas de cada restricción. */}
        <div className="rounded-lg bg-red-50 p-3">
          <h4 className="mb-2 text-sm font-bold text-red-900">Restricciones</h4>
          {(agenda.restricciones || []).length ? (
            (agenda.restricciones || []).map((r) => (
              <p className="mb-2 text-xs text-red-900" key={r.id}>
                {r.todoElDia
                  ? "Todo el día"
                  : `${horaCorta(r.horaInicio)} - ${horaCorta(r.horaFin)}`}{" "}
                · {r.motivo}
              </p>
            ))
          ) : (
            <p className="text-xs text-red-900">Sin restricciones.</p>
          )}
        </div>
      </div>
      {/* Resume las horas de atención para esa fecha. */}
      <div className="rounded-lg bg-[color:var(--studio-background)] p-3 text-sm">
        <strong>Horario del establecimiento:</strong>{" "}
        {(agenda.horarios || []).length
          ? agenda.horarios
              .map(
                (h) => `${horaCorta(h.horaInicio)} - ${horaCorta(h.horaFin)}`,
              )
              .join(", ")
          : "No hay horario de atención activo para esa fecha."}
      </div>
    </div>
  );
}
