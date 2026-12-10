import { Table, TableHeader, TableBody } from "../components/ui/table";
import { useEffect, useState } from "react";
import { getAgendaDiaria, getCitaPorId } from "../services/citasService";
import {
  fechaHoy,
  fechaCorta,
  horaCorta,
  aMinutos,
  aHora,
  intervaloSeCruza,
  nombreCompleto,
  empleadoNombre,
  estadoCita,
} from "../lib/formato";
import { Aviso } from "../components/ui/alert";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Button } from "../components/ui/button";
// Convierte las horas a minutos y revisa si la cita o el bloqueo cruza la franja.
function intersecta(hora, fin, inicioB, finB) {
  const a = aMinutos(inicioB),
    b = aMinutos(finB);
  return a !== null && b !== null && intervaloSeCruza(hora, fin, a, b);
}
// Define qué se muestra en una celda para un empleado y una franja.
function estadoEnCelda(empleado, restricciones, horarios, inicio, fin) {
  // Junta las restricciones activas del salón y del empleado.
  const bloqueos = [...restricciones, ...(empleado.restricciones || [])].filter(
    (x) => x.activo !== false,
  );
  // Busca primero si una restricción bloquea toda o parte de la franja.
  const restriccion = bloqueos.find(
    (x) => x.todoElDia || intersecta(inicio, fin, x.horaInicio, x.horaFin),
  );
  if (restriccion) return { tipo: "restringido", motivo: restriccion.motivo };
  // Reúne todas las citas del empleado que se cruzan con la franja.
  const citas = (empleado.citas || []).filter((cita) =>
    intersecta(inicio, fin, cita.horaInicio, cita.horaFin),
  );
  if (citas.length) return { tipo: "cita", citas };
  // Marca la franja como libre si cabe en un horario de atención.
  if (
    horarios.some(
      (x) => aMinutos(x.horaInicio) <= inicio && aMinutos(x.horaFin) >= fin,
    )
  )
    return { tipo: "libre" };
  return { tipo: "cerrado" };
}
// Muestra la agenda del establecimiento para el día elegido.
export function AgendaDiariaPage() {
  // Guarda la fecha, la agenda, el estado de carga y el detalle abierto.
  const [fecha, setFecha] = useState(fechaHoy()),
    [agenda, setAgenda] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [detalle, setDetalle] = useState(null);
  // Consulta la agenda al cambiar la fecha y descarta respuestas de fechas anteriores.
  useEffect(() => {
    let activo = true;
    getAgendaDiaria(fecha)
      .then((r) => {
        if (activo) {
          setAgenda(r.data);
          setError("");
        }
      })
      .catch((e) => {
        if (activo) setError(e.message);
      })
      .finally(() => {
        if (activo) setLoading(false);
      });
    return () => {
      activo = false;
    };
  }, [fecha]);
  const horarios = agenda?.horarios || [],
    empleados = agenda?.empleados || [];
  // Busca la primera apertura y el último cierre del día.
  const inicio = horarios.length
      ? Math.min(...horarios.map((h) => aMinutos(h.horaInicio)))
      : 0,
    fin = horarios.length
      ? Math.max(...horarios.map((h) => aMinutos(h.horaFin)))
      : 0;
  // Divide el día en filas de 30 minutos sin sobrepasar la hora de cierre.
  const franjas = [];
  for (let t = inicio; t < fin; t += 30)
    franjas.push({ inicio: t, fin: Math.min(t + 30, fin) });
  // Obtiene el detalle de una cita al seleccionarla y muestra el error si falla.
  async function ver(id) {
    try {
      setDetalle({ cargando: true });
      const r = await getCitaPorId(id);
      setDetalle(r.data);
    } catch (e) {
      setDetalle(null);
      setError(e.message);
    }
  }
  return (
    <section className="space-y-5">
      <div>
        <h2 className="section-heading">Agenda diaria del establecimiento</h2>
        <p className="muted">
          Vista general por fecha de los empleados activos, citas y
          restricciones.
        </p>
      </div>
      <div className="max-w-xs">
        <label
          htmlFor="agenda-fecha"
          className="mb-1 block text-sm font-semibold"
        >
          Seleccioná la fecha
        </label>
        <input
          id="agenda-fecha"
          className="form-input"
          type="date"
          value={fecha}
          onChange={(e) => {
            setFecha(e.target.value);
            setLoading(true);
            setAgenda(null);
          }}
        />
      </div>
      <Aviso mensaje={error} />
      {/* Muestra avisos si no hay horarios o empleados para armar la tabla. */}
      {loading ? (
        <p role="status">Cargando agenda diaria...</p>
      ) : (
        <>
          {!horarios.length && (
            <Aviso
              tipo="info"
              mensaje="El establecimiento no tiene horario de atención activo para esta fecha."
            />
          )}
          {!empleados.length && (
            <Aviso
              tipo="info"
              mensaje="No hay empleados activos para mostrar."
            />
          )}
          {horarios.length > 0 && empleados.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-[color:var(--studio-surface-border)] bg-white">
              <Table className="min-w-[760px] border-collapse">
                {/* Crea una columna para cada empleado. */}
                <TableHeader>
                  <tr>
                    <th className="border-r border-[color:var(--studio-surface-border)] p-3 text-left">
                      Hora
                    </th>
                    {empleados.map((e) => (
                      <th
                        className="border-r border-[color:var(--studio-surface-border)] p-3 text-left"
                        key={e.id}
                      >
                        {empleadoNombre(e)}
                      </th>
                    ))}
                  </tr>
                </TableHeader>
                {/* Recorre las franjas y calcula el estado de cada celda. */}
                <TableBody>
                  {franjas.map((f) => (
                    <tr
                      key={f.inicio}
                      className="border-t border-[color:var(--studio-surface-border)]"
                    >
                      <th className="whitespace-nowrap border-r border-[color:var(--studio-surface-border)] p-3 text-left font-semibold">
                        {aHora(f.inicio)} - {aHora(f.fin)}
                      </th>
                      {empleados.map((e) => {
                        // Consulta los bloqueos, las citas y el horario de este empleado en esta franja.
                        const st = estadoEnCelda(
                          e,
                          agenda.restriccionesGenerales || [],
                          horarios,
                          f.inicio,
                          f.fin,
                        );
                        return (
                          <td
                            key={e.id}
                            className="border-r border-[color:var(--studio-surface-border)] p-1"
                          >
                            <div
                              className={`min-h-14 rounded-md p-2 ${st.tipo === "cita" ? "bg-blue-100 text-blue-900" : st.tipo === "restringido" ? "bg-red-100 text-red-900" : st.tipo === "libre" ? "bg-green-50 text-green-900" : "bg-gray-100 text-gray-600"}`}
                            >
                              {/* Muestra todas las citas que caen en la franja o el estado de ese espacio. */}
                              {st.tipo === "cita" ? (
                                <div className="space-y-2">
                                  {st.citas.map((cita) => (
                                    <button
                                      key={cita.id}
                                      className="w-full text-left underline"
                                      onClick={() => ver(cita.id)}
                                      aria-label={`Ver cita de ${nombreCompleto(cita.cliente)}`}
                                    >
                                      <strong>
                                        {cita.servicio?.nombre || "Cita"}
                                      </strong>
                                      <p>{nombreCompleto(cita.cliente)}</p>
                                      <p>
                                        {horaCorta(cita.horaInicio)} -{" "}
                                        {horaCorta(cita.horaFin)} ·{" "}
                                        {estadoCita(cita)}
                                      </p>
                                    </button>
                                  ))}
                                </div>
                              ) : st.tipo === "restringido" ? (
                                <>
                                  Restringido
                                  <p className="text-xs">{st.motivo}</p>
                                </>
                              ) : st.tipo === "libre" ? (
                                "Disponible"
                              ) : (
                                "Cerrado"
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}
      {/* Abre una ventana con los datos de la cita seleccionada. */}
      <Dialog
        open={Boolean(detalle)}
        onOpenChange={(v) => {
          if (!v) setDetalle(null);
        }}
      >
        <DialogContent>
          <DialogTitle className="mb-4 text-xl font-bold">
            Detalle de cita
          </DialogTitle>
          {detalle?.cargando ? (
            <p>Cargando...</p>
          ) : (
            detalle && (
              <div className="space-y-2">
                <p>
                  <strong>Cliente:</strong> {nombreCompleto(detalle.cliente)}
                </p>
                <p>
                  <strong>Servicio:</strong> {detalle.servicio?.nombre}
                </p>
                <p>
                  <strong>Empleado:</strong> {empleadoNombre(detalle.empleado)}
                </p>
                <p>
                  <strong>Fecha:</strong> {fechaCorta(detalle.fecha)}
                </p>
                <p>
                  <strong>Horario:</strong> {horaCorta(detalle.horaInicio)} -{" "}
                  {horaCorta(detalle.horaFin)}
                </p>
                <p>
                  <strong>Estado:</strong> {estadoCita(detalle)}
                </p>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setDetalle(null)}
                >
                  Cerrar
                </Button>
              </div>
            )
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
