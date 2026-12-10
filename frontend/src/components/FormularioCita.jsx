import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  getClientesCita,
  getEstadosCita,
  getAgendaEmpleado,
  consultarDisponibilidad,
  crearCita,
  actualizarCita,
} from "../services/citasService";
import { getServiciosActivos } from "../services/serviciosService";
import { getAdicionalesActivos } from "../services/adicionalesService";
import { getEmpleados } from "../services/empleadosService";
import { useAuth } from "../auth/useAuth";
import {
  fechaHoy,
  horaFin,
  nombreCompleto,
  dinero,
  empleadoNombre,
} from "../lib/formato";
import { horariosLibres } from "../lib/agenda";
import AgendaEmpleado from "./AgendaEmpleado";
import CampoSelect from "./CampoSelect";
import CampoTexto from "./CampoTexto";
import { Button } from "./ui/button";
import { Aviso } from "./ui/alert";

// Prepara el formulario para crear o editar una cita.
export default function FormularioCita({
  original = null,
  alGuardar,
  alCancelar,
}) {
  // Lee el usuario actual para limitar las opciones del empleado.
  const { usuario } = useAuth();
  const esEmpleado = usuario?.rol?.nombre === "Empleado";
  // Guarda los catálogos que se usan para completar la cita.
  const [clientes, setClientes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [adicionales, setAdicionales] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [estados, setEstados] = useState([]);
  // Controla la carga del formulario, la agenda y la consulta de disponibilidad.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [agenda, setAgenda] = useState(null);
  const [errorAgenda, setErrorAgenda] = useState("");
  const [loadingAgenda, setLoadingAgenda] = useState(false);
  const [intentoAgenda, setIntentoAgenda] = useState(0);
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [consultando, setConsultando] = useState(false);

  // Configura React Hook Form para validar al tocar un campo y enfocar el primer error.
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    shouldFocusError: true,
    defaultValues: {
      clienteId: original?.clienteId ? String(original.clienteId) : "",
      servicioId: original?.servicioId ? String(original.servicioId) : "",
      empleadoId: original?.empleadoId ? String(original.empleadoId) : "",
      fecha: original?.fecha?.slice(0, 10) || "",
      horaInicio: original?.horaInicio?.slice(0, 5) || "",
      adicionalIds: original?.adicionales?.map((a) => String(a.id)) || [],
      observaciones: original?.observaciones || "",
    },
  });

  // Observa los campos que cambian la agenda, los horarios o el precio.
  const servicioId = watch("servicioId");
  const empleadoId = watch("empleadoId");
  const fecha = watch("fecha");
  const horaInicio = watch("horaInicio");
  const adicionalIds = watch("adicionalIds") || [];
  // Busca el registro del empleado y filtra sus servicios activos asignados.
  const miEmpleado = empleados.find((e) => e.usuarioId === usuario?.id);
  const serviciosPermitidos = esEmpleado
    ? servicios.filter((s) =>
        miEmpleado?.servicios?.some(
          (asignado) => asignado.id === s.id && asignado.activo !== false,
        ),
      )
    : servicios;

  // Obtiene el precio base y la duración del servicio elegido.
  const servicio = serviciosPermitidos.find((s) => s.id === Number(servicioId));
  const duracion = Number(servicio?.duracionMinutos || 0);
  const precioServicio = Number(servicio?.precioBase || 0);
  // Busca los adicionales marcados y suma sus precios al del servicio.
  const extra = adicionales.filter((a) =>
    adicionalIds.map(Number).includes(a.id),
  );
  const costoAdicionales = extra.reduce(
    (total, a) => total + Number(a.precio),
    0,
  );
  const costoTotal =
    Math.round((precioServicio + costoAdicionales) * 100) / 100;
  // Calcula la hora final sumando la duración del servicio a la hora de inicio.
  const final = horaFin(horaInicio, duracion);

  // Filtra los empleados activos que atienden el servicio y limita al empleado conectado si aplica.
  const disponibles = empleados.filter(
    (e) =>
      e.activo &&
      e.usuario?.activo &&
      e.servicios?.some((s) => s.id === Number(servicioId) && s.activo) &&
      (!esEmpleado || e.usuarioId === usuario?.id),
  );

  // Calcula las horas libres sin contar la cita que se está editando.
  const horasLibres = horariosLibres(agenda, duracion, original?.id);
  const horaOriginal = original?.horaInicio?.slice(0, 5) || "";
  // Revisa si se conserva el servicio, el empleado y la fecha de la cita original.
  const conservaAsignacion = Boolean(
    original &&
    String(original.servicioId) === String(servicioId) &&
    String(original.empleadoId) === String(empleadoId) &&
    String(original.fecha).slice(0, 10) === fecha,
  );

  // La hora original se mantiene visible mientras se consulta la agenda.
  // El API vuelve a validar la disponibilidad antes de guardar.
  const horasMostradas = [
    ...new Set([
      ...horasLibres,
      ...(conservaAsignacion && horaOriginal ? [horaOriginal] : []),
    ]),
  ].sort();
  // Busca el estado Pendiente para las citas nuevas.
  const pendiente = estados.find((e) => e.nombre === "Pendiente");

  // Pide en paralelo los catálogos del formulario.
  useEffect(() => {
    let vigente = true;
    Promise.all([
      getClientesCita(),
      getServiciosActivos(),
      getAdicionalesActivos(),
      getEmpleados(),
      getEstadosCita(),
    ])
      .then(([c, s, a, e, ec]) => {
        if (!vigente) return;
        // Guarda las listas y conserva solo los usuarios activos con rol de cliente.
        setClientes(
          (c.data || []).filter((x) => x.activo && x.rol?.nombre === "Cliente"),
        );
        setServicios(s.data || []);
        setAdicionales(a.data || []);
        setEmpleados(e.data || []);
        setEstados(ec.data || []);
        // Muestra el error o termina la carga cuando se resuelve la consulta.
      })
      .catch((err) => {
        if (vigente) setError(err.message);
      })
      .finally(() => {
        if (vigente) setLoading(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  // Al editar, cargamos los valores guardados, sin obligar a elegirlos otra vez.
  useEffect(() => {
    // Espera a tener los catálogos y usa el ID del empleado conectado en una cita nueva si corresponde.
    if (loading) return;
    reset({
      clienteId: original?.clienteId ? String(original.clienteId) : "",
      servicioId: original?.servicioId ? String(original.servicioId) : "",
      empleadoId: original?.empleadoId
        ? String(original.empleadoId)
        : esEmpleado && miEmpleado
          ? String(miEmpleado.id)
          : "",
      fecha: original?.fecha?.slice(0, 10) || "",
      horaInicio: original?.horaInicio?.slice(0, 5) || "",
      adicionalIds: original?.adicionales?.map((a) => String(a.id)) || [],
      observaciones: original?.observaciones || "",
    });
  }, [loading, original, esEmpleado, miEmpleado, reset]);

  // Solo esta consulta controla el indicador de carga de la agenda.
  useEffect(() => {
    let vigente = true;
    let temporizador;
    setAgenda(null);
    setErrorAgenda("");

    // Espera a que se elijan empleado y fecha antes de consultar.
    if (!empleadoId || !fecha) {
      setLoadingAgenda(false);
      return () => {
        vigente = false;
      };
    }

    setLoadingAgenda(true);
    // Muestra un aviso si pasan 12 segundos sin respuesta.
    temporizador = setTimeout(() => {
      if (vigente) {
        setLoadingAgenda(false);
        setErrorAgenda(
          "La agenda está tardando demasiado. Revisá que el API esté funcionando y presioná Reintentar.",
        );
      }
    }, 12000);

    // Pide la agenda y actualiza la pantalla si la consulta sigue vigente.
    getAgendaEmpleado(empleadoId, fecha)
      .then((r) => {
        if (!vigente) return;
        setAgenda(r.data);
        setErrorAgenda("");
      })
      .catch((err) => {
        if (vigente) setErrorAgenda(err.message);
      })
      .finally(() => {
        if (vigente) {
          clearTimeout(temporizador);
          setLoadingAgenda(false);
        }
      });

    // Cancela el temporizador e ignora respuestas anteriores si cambia la selección.
    return () => {
      vigente = false;
      clearTimeout(temporizador);
    };
  }, [empleadoId, fecha, intentoAgenda]);

  // Reinicia el empleado, la hora y la disponibilidad cuando cambia el servicio.
  function cambiarServicio() {
    setValue(
      "empleadoId",
      esEmpleado && miEmpleado ? String(miEmpleado.id) : "",
    );
    setValue("horaInicio", "");
    setDisponibilidad(null);
  }

  // Limpia la hora y la disponibilidad si cambia el empleado o la fecha.
  function cambiarAgenda() {
    setValue("horaInicio", "");
    setDisponibilidad(null);
    // No activamos la carga aquí: el useEffect anterior se encarga de ello.
  }

  // Prepara la consulta con la hora final y omite la cita original al editar.
  function datosDisponibilidad(datos) {
    return {
      empleadoId: Number(datos.empleadoId),
      servicioId: Number(datos.servicioId),
      fecha: datos.fecha,
      horaInicio: datos.horaInicio,
      horaFin: horaFin(datos.horaInicio, duracion),
      ...(original ? { citaIdExcluir: original.id } : {}),
    };
  }

  // Valida los campos obligatorios antes de consultar el horario al API.
  async function comprobar() {
    setError("");
    setDisponibilidad(null);
    const valido = await trigger([
      "clienteId",
      "servicioId",
      "empleadoId",
      "fecha",
      "horaInicio",
    ]);
    if (!valido) return;
    if (!final) {
      setError("La hora final es inválida.");
      return;
    }
    setConsultando(true);
    // Guarda el resultado de disponibilidad o muestra el motivo o el error de la consulta.
    try {
      const r = await consultarDisponibilidad(
        datosDisponibilidad({ empleadoId, servicioId, fecha, horaInicio }),
      );
      setDisponibilidad(r.data);
      if (!r.data?.disponible)
        setError(r.data?.motivo || "Horario no disponible.");
    } catch (err) {
      setError(err.message);
    } finally {
      setConsultando(false);
    }
  }

  // Vuelve a comprobar el horario antes de crear o actualizar la cita.
  async function guardar(datos) {
    setError("");
    setDisponibilidad(null);
    // Exige el estado Pendiente para crear una cita.
    if (!original && !pendiente) {
      setError("No está disponible el estado Pendiente.");
      return;
    }
    if (!final) {
      setError("La hora final es inválida.");
      return;
    }
    // Comprueba que la hora elegida esté en la lista del formulario.
    if (!horasMostradas.includes(datos.horaInicio)) {
      setError(
        "Seleccioná una hora disponible para la duración completa del servicio.",
      );
      return;
    }
    const entrada = datosDisponibilidad(datos);
    try {
      // El API verifica horarios, restricciones y conflictos, excluyendo esta cita al editar.
      const r = await consultarDisponibilidad(entrada);
      setDisponibilidad(r.data);
      if (!r.data?.disponible) {
        setError(r.data?.motivo || "El horario no está disponible.");
        return;
      }
      // Arma los datos de la cita con los precios, la duración y los adicionales.
      const comunes = {
        clienteId: Number(datos.clienteId),
        servicioId: Number(datos.servicioId),
        empleadoId: Number(datos.empleadoId),
        fecha: datos.fecha,
        horaInicio: datos.horaInicio,
        horaFin: entrada.horaFin,
        duracionMinutos: duracion,
        precioServicio,
        costoAdicionales,
        costoTotal,
        observaciones: datos.observaciones?.trim() || null,
        adicionalIds: (datos.adicionalIds || []).map(Number),
      };
      // Actualiza una cita existente o crea una nueva en estado Pendiente.
      if (original) await actualizarCita(original.id, comunes);
      else
        await crearCita({
          ...comunes,
          estadoCitaId: pendiente.id,
          creadoPorUsuarioId: usuario.id,
        });
      await alGuardar();
      // Guarda el mensaje si falla la consulta o el guardado.
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p role="status">Cargando datos del formulario...</p>;

  return (
    <form noValidate onSubmit={handleSubmit(guardar)} className="space-y-5">
      <p className="muted text-sm">
        Los campos marcados con * son obligatorios. Los horarios muestran
        opciones que permiten completar el servicio.
      </p>
      <Aviso mensaje={error} />
      <div className="grid gap-4 md:grid-cols-2">
        {/* Pide un cliente activo y muestra el error si la selección no es válida. */}
        <CampoSelect
          id="cita-cliente"
          etiqueta="Cliente"
          opciones={clientes.map((c) => ({
            id: c.id,
            nombre: nombreCompleto(c),
          }))}
          registro={register("clienteId", {
            required: "Seleccioná un cliente.",
            validate: (v) =>
              clientes.some((c) => c.id === Number(v)) ||
              "El cliente debe estar activo.",
          })}
          error={errors.clienteId}
        />
        {/* Muestra los servicios permitidos y limpia el horario al cambiar el servicio. */}
        <CampoSelect
          id="cita-servicio"
          etiqueta="Servicio principal"
          opciones={serviciosPermitidos}
          registro={register("servicioId", {
            required: "Seleccioná un servicio.",
            onChange: cambiarServicio,
            validate: (v) =>
              serviciosPermitidos.some((s) => s.id === Number(v)) ||
              (esEmpleado
                ? "Este servicio no está asignado a tu perfil."
                : "Seleccioná un servicio activo."),
          })}
          error={errors.servicioId}
        />
      </div>

      {/* Recorre los adicionales activos y permite marcarlos con casillas. */}
      <fieldset className="rounded-lg border border-[color:var(--studio-rose) ] p-4">
        <legend className="px-2 font-semibold">
          Servicios adicionales (opcionales)
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {adicionales.map((a) => (
            <label className="flex items-center gap-2 text-sm" key={a.id}>
              <input
                type="checkbox"
                value={a.id}
                className="accent-[color:var(--studio-primary) ]"
                {...register("adicionalIds")}
              />
              {a.nombre} · {dinero(a.precio)}
            </label>
          ))}
        </div>
        {adicionales.length === 0 && (
          <p className="muted text-sm">No hay adicionales activos.</p>
        )}
      </fieldset>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Pide un empleado activo que realice el servicio. */}
        <CampoSelect
          id="cita-empleado"
          etiqueta="Empleado"
          opciones={disponibles.map((e) => ({
            id: e.id,
            nombre: empleadoNombre(e),
          }))}
          registro={register("empleadoId", {
            required: "Seleccioná un empleado.",
            onChange: cambiarAgenda,
            validate: (v) =>
              disponibles.some((e) => e.id === Number(v)) ||
              "Este empleado no está activo o no realiza el servicio.",
          })}
          error={errors.empleadoId}
        />
        {/* Comprueba que la fecha no sea anterior a hoy. */}
        <CampoTexto
          id="cita-fecha"
          etiqueta="Fecha"
          tipo="date"
          min={fechaHoy()}
          registro={register("fecha", {
            required: "Seleccioná la fecha.",
            onChange: cambiarAgenda,
            validate: (v) =>
              v >= fechaHoy() || "No se permiten fechas pasadas.",
          })}
          error={errors.fecha}
        />
        <div>
          <label
            htmlFor="cita-hora"
            className="mb-1 block text-sm font-semibold"
          >
            Hora de inicio *
          </label>
          <select
            id="cita-hora"
            className="form-input"
            disabled={!empleadoId || !fecha || loadingAgenda || !duracion}
            aria-invalid={Boolean(errors.horaInicio)}
            {...register("horaInicio", {
              required: "Seleccioná una hora disponible.",
              validate: (v) =>
                horasMostradas.includes(v) ||
                "Este horario no está disponible.",
            })}
          >
            <option value="">Seleccioná horario</option>
            {/* Muestra el inicio y la hora final para cada opción. */}
            {horasMostradas.map((h) => (
              <option key={h} value={h}>
                {h} - {horaFin(h, duracion)}
              </option>
            ))}
          </select>
          {errors.horaInicio && (
            <p className="field-error" role="alert">
              {errors.horaInicio.message}
            </p>
          )}
        </div>
      </div>

      {esEmpleado && serviciosPermitidos.length === 0 && (
        <Aviso
          tipo="info"
          mensaje="No tenés servicios activos asignados. Consultá con el administrador."
        />
      )}

      {servicioId && disponibles.length === 0 && (
        <Aviso
          tipo="info"
          mensaje="No hay empleados activos asignados a este servicio. Revisá el módulo Empleados y los datos iniciales."
        />
      )}

      {/* Actualiza el resumen con el costo, la duración y la hora final de la cita. */}
      <div
        className="rounded-lg bg-[color:var(--studio-background) ] p-4 text-sm"
        aria-live="polite"
      >
        <h3 className="mb-2 font-bold">Resumen de la cita</h3>
        <p>
          <strong>Servicio:</strong> {servicio?.nombre || "Sin seleccionar"}
        </p>
        <p>
          <strong>Adicionales:</strong>{" "}
          {extra.map((a) => a.nombre).join(", ") || "Ninguno"}
        </p>
        <p>
          <strong>Precio del servicio:</strong> {dinero(precioServicio)}
        </p>
        <p>
          <strong>Costo de adicionales:</strong> {dinero(costoAdicionales)}
        </p>
        <p>
          <strong>Total:</strong> {dinero(costoTotal)}
        </p>
        <p>
          <strong>Duración:</strong> {duracion} minutos
        </p>
        <p>
          <strong>Hora final:</strong> {final || "Pendiente de elegir horario"}
        </p>
      </div>

      {/* Muestra la agenda y permite elegir la hora o reintentar si falla la consulta. */}
      <fieldset className="rounded-lg border border-[color:var(--studio-rose) ] p-4">
        <legend className="px-2 font-semibold">
          Agenda y disponibilidad del empleado
        </legend>
        <AgendaEmpleado
          agenda={agenda}
          cargando={loadingAgenda}
          error={errorAgenda}
          duracion={duracion}
          seleccionado={horaInicio}
          alElegir={(h) => {
            // Guarda y valida la hora elegida en la agenda.
            setValue("horaInicio", h, { shouldValidate: true });
            setDisponibilidad(null);
          }}
          citaIdExcluir={original?.id}
        />
        {errorAgenda && empleadoId && fecha && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setIntentoAgenda((n) => n + 1)}
          >
            Reintentar consulta
          </Button>
        )}
      </fieldset>

      <div>
        <label
          htmlFor="cita-observaciones"
          className="mb-1 block text-sm font-semibold"
        >
          Observaciones (opcional)
        </label>
        <textarea
          id="cita-observaciones"
          rows={3}
          maxLength={500}
          className="form-input"
          {...register("observaciones", {
            validate: (v) =>
              !v?.trim() || v.trim().length >= 3 || "Mínimo 3 caracteres.",
          })}
        />
        {errors.observaciones && (
          <p className="field-error" role="alert">
            {errors.observaciones.message}
          </p>
        )}
      </div>
      {/* Muestra el resultado positivo y los botones de consulta y guardado. */}
      {disponibilidad?.disponible && (
        <Aviso
          tipo="exito"
          mensaje="El horario seleccionado está disponible."
        />
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={alCancelar}
          disabled={isSubmitting || consultando}
        >
          Cancelar
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={comprobar}
          disabled={consultando || isSubmitting}
        >
          {consultando ? "Consultando..." : "Consultar disponibilidad"}
        </Button>
        <Button type="submit" disabled={isSubmitting || consultando}>
          {isSubmitting
            ? "Guardando..."
            : original
              ? "Guardar cambios"
              : "Crear cita"}
        </Button>
      </div>
    </form>
  );
}
