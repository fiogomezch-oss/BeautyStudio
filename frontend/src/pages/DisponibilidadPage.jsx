import { useEffect, useMemo, useState } from "react";
import { getServiciosActivos } from "../services/serviciosService";
import { getEmpleadosActivos } from "../services/empleadosService";
import { getAgendaEmpleado } from "../services/citasService";
import { horariosLibres } from "../lib/agenda";
import { fechaHoy, horaCorta, empleadoNombre, dinero } from "../lib/formato";
import { Card, CardContent } from "../components/ui/card";
import { Aviso } from "../components/ui/alert";

// Permite consultar horas libres para un servicio, un empleado y una fecha.
export function DisponibilidadPage() {
  // Guarda los catálogos, la selección, la agenda y los estados de las consultas.
  const [servicios, setServicios] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [servicioId, setServicioId] = useState("");
  const [empleadoId, setEmpleadoId] = useState("");
  const [fecha, setFecha] = useState(fechaHoy());
  const [agenda, setAgenda] = useState(null);
  const [loadingServicios, setLoadingServicios] = useState(true);
  const [loadingEmpleados, setLoadingEmpleados] = useState(false);
  const [loadingAgenda, setLoadingAgenda] = useState(false);
  const [error, setError] = useState("");

  // Busca en las listas los datos del servicio y del empleado elegidos.
  const servicio = servicios.find((item) => item.id === Number(servicioId));
  const empleado = empleados.find((item) => item.id === Number(empleadoId));
  // Vuelve a calcular las horas libres si cambia la agenda o el servicio.
  const horariosDisponibles = useMemo(
    () => horariosLibres(agenda, Number(servicio?.duracionMinutos || 0)),
    [agenda, servicio],
  );

  // Pide los servicios activos al abrir la página.
  useEffect(() => {
    let vigente = true;

    getServiciosActivos()
      .then((response) => {
        if (vigente) {
          setServicios(response.data || []);
        }
      })
      .catch((err) => {
        if (vigente) setError(err.message);
      })
      .finally(() => {
        if (vigente) setLoadingServicios(false);
      });

    // Evita guardar el resultado si la página se cerró.
    return () => {
      vigente = false;
    };
  }, []);

  // Al cambiar de servicio, limpia la selección y pide los empleados que lo atienden.
  useEffect(() => {
    let vigente = true;

    setEmpleados([]);
    setEmpleadoId("");
    setAgenda(null);
    setError("");

    if (!servicioId) {
      setLoadingEmpleados(false);
      return () => {
        vigente = false;
      };
    }

    setLoadingEmpleados(true);

    getEmpleadosActivos(servicioId)
      .then((response) => {
        if (vigente) setEmpleados(response.data || []);
      })
      .catch((err) => {
        if (vigente) setError(err.message);
      })
      .finally(() => {
        if (vigente) setLoadingEmpleados(false);
      });

    return () => {
      vigente = false;
    };
  }, [servicioId]);

  // Pide la agenda al cambiar el empleado o la fecha.
  useEffect(() => {
    let vigente = true;

    setAgenda(null);
    setError("");

    if (!empleadoId || !fecha) {
      setLoadingAgenda(false);
      return () => {
        vigente = false;
      };
    }

    setLoadingAgenda(true);

    // Guarda la agenda si la consulta sigue vigente y muestra el error si falla.
    getAgendaEmpleado(empleadoId, fecha)
      .then((response) => {
        if (vigente) setAgenda(response.data);
      })
      .catch((err) => {
        if (vigente) setError(err.message);
      })
      .finally(() => {
        if (vigente) setLoadingAgenda(false);
      });

    return () => {
      vigente = false;
    };
  }, [empleadoId, fecha]);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="section-heading">Consultar disponibilidad</h2>
        <p className="muted">
          Revisá los horarios disponibles para un servicio y una fecha. Esta
          consulta no crea una cita.
        </p>
      </div>

      <Aviso mensaje={error} />

      {/* Agrupa los campos de servicio, profesional y fecha. */}
      <Card>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="disponibilidad-servicio"
              className="mb-1 block text-sm font-semibold"
            >
              Servicio *
            </label>
            <select
              id="disponibilidad-servicio"
              className="form-input"
              value={servicioId}
              onChange={(event) => setServicioId(event.target.value)}
              disabled={loadingServicios}
            >
              <option value="">
                {loadingServicios
                  ? "Cargando servicios..."
                  : "Seleccioná un servicio"}
              </option>
              {/* Muestra una opción por servicio activo. */}
              {servicios.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="disponibilidad-empleado"
              className="mb-1 block text-sm font-semibold"
            >
              Profesional para consultar *
            </label>
            <select
              id="disponibilidad-empleado"
              className="form-input"
              value={empleadoId}
              onChange={(event) => setEmpleadoId(event.target.value)}
              disabled={!servicioId || loadingEmpleados}
            >
              <option value="">
                {!servicioId
                  ? "Primero seleccioná un servicio"
                  : loadingEmpleados
                    ? "Buscando profesionales..."
                    : "Seleccioná un profesional"}
              </option>
              {/* Muestra una opción por profesional disponible para el servicio. */}
              {empleados.map((item) => (
                <option key={item.id} value={item.id}>
                  {empleadoNombre(item)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="disponibilidad-fecha"
              className="mb-1 block text-sm font-semibold"
            >
              Fecha *
            </label>
            <input
              id="disponibilidad-fecha"
              className="form-input"
              type="date"
              min={fechaHoy()}
              value={fecha}
              onChange={(event) => setFecha(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Muestra la duración y el precio del servicio elegido. */}
      {servicio && (
        <div className="rounded-lg bg-[color:var(--studio-background)] p-4 text-sm">
          <p>
            <strong>Servicio:</strong> {servicio.nombre}
          </p>
          <p>
            <strong>Duración:</strong> {servicio.duracionMinutos} minutos
          </p>
          <p>
            <strong>Precio:</strong> {dinero(servicio.precioBase)}
          </p>
        </div>
      )}

      {servicioId && !loadingEmpleados && empleados.length === 0 && (
        <Aviso
          tipo="info"
          mensaje="No hay profesionales activos asignados a este servicio."
        />
      )}

      {loadingAgenda && (
        <p role="status">Consultando horarios disponibles...</p>
      )}

      {/* Presenta el horario de atención y las opciones de inicio cuando llega la agenda. */}
      {!loadingAgenda && agenda && (
        <Card>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-lg font-bold">
                {empleado ? empleadoNombre(empleado) : "Disponibilidad"}
              </h3>
              <p className="muted text-sm">{agenda.fecha || fecha}</p>
            </div>

            <div className="rounded-lg bg-[color:var(--studio-background)] p-3 text-sm">
              <strong>Horario del establecimiento:</strong>{" "}
              {(agenda.horarios || []).length
                ? agenda.horarios
                    .map(
                      (horario) =>
                        `${horaCorta(horario.horaInicio)} - ${horaCorta(horario.horaFin)}`,
                    )
                    .join(", ")
                : "No hay horario de atención para esta fecha."}
            </div>

            <div>
              <h4 className="mb-2 font-semibold">Horarios disponibles</h4>
              {horariosDisponibles.length ? (
                <>
                  <p className="mb-3 text-sm text-gray-600">
                    Se muestran inicios que permiten completar los{" "}
                    {servicio?.duracionMinutos} minutos del servicio.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {/* Muestra cada hora de inicio que permite completar el servicio. */}
                    {horariosDisponibles.map((hora) => (
                      <span
                        key={hora}
                        className="rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm font-semibold text-green-900"
                      >
                        {hora}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <p className="rounded-lg bg-[color:var(--studio-background)] p-3 text-sm">
                  No hay horarios disponibles para este servicio en la fecha
                  seleccionada.
                </p>
              )}
            </div>

            <p className="text-xs text-gray-600">
              La disponibilidad toma en cuenta los horarios de atención, las
              restricciones y las citas que ocupan el horario.
            </p>
          </CardContent>
        </Card>
      )}

      {!loadingAgenda && !agenda && !error && servicioId && empleadoId && (
        <p className="muted text-sm">
          No se pudo mostrar la agenda para los datos seleccionados.
        </p>
      )}
    </section>
  );
}
