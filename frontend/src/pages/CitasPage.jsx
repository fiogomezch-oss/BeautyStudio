import { useNavigate, useParams } from "react-router-dom";
import EstadoBadge from "../components/EstadoBadge";
import { useCallback, useEffect, useState } from "react";
import { Eye, Pencil, Plus, RefreshCw } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import {
  getCitas,
  getCitasCliente,
  getCitasEmpleado,
  getCitaPorId,
  cancelarCita,
  cambiarEstadoCita,
  getEstadosCita,
  getAgendaEmpleado,
} from "../services/citasService";
import { getEmpleados } from "../services/empleadosService";
import {
  nombreCompleto,
  empleadoNombre,
  fechaCorta,
  horaCorta,
  dinero,
  estadoCita,
  fechaHoy,
  aMinutos,
  aHora,
  intervaloSeCruza,
} from "../lib/formato";
import FormularioCita from "../components/FormularioCita";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Aviso } from "../components/ui/alert";
// Consulta todas las citas para un administrador o solo las del cliente o empleado conectado.
async function listaPorRol(usuario) {
  const rol = usuario.rol?.nombre;
  if (rol === "Administrador") return (await getCitas()).data || [];
  if (rol === "Cliente") return (await getCitasCliente(usuario.id)).data || [];
  if (rol === "Empleado") {
    // Busca el registro del empleado por su usuario si el perfil no trae el ID.
    let id = usuario.empleado?.id;
    if (!id) {
      const r = await getEmpleados();
      id = r.data?.find((e) => e.usuarioId === usuario.id)?.id;
    }
    if (!id)
      throw new Error("Tu cuenta no tiene un registro de empleado asociado.");
    return (await getCitasEmpleado(id)).data || [];
  }
  return [];
}
// Muestra al empleado su propia agenda en la página de citas.
function MiAgendaEmpleado({ usuario, revision }) {
  // Guarda la fecha, la agenda y los avisos de la consulta.
  const [fechaAgenda, setFechaAgenda] = useState(fechaHoy());
  const [idEmpleado, setIdEmpleado] = useState(usuario?.empleado?.id || null);
  const [agenda, setAgenda] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorAgenda, setErrorAgenda] = useState("");
  const [recargar, setRecargar] = useState(0);

  // La agenda pertenece exclusivamente al empleado autenticado.
  useEffect(() => {
    let vigente = true;
    if (usuario?.empleado?.id) {
      setIdEmpleado(usuario.empleado.id);
      return () => {
        vigente = false;
      };
    }

    // Busca el empleado asociado al usuario cuando falta el ID en el perfil.
    getEmpleados()
      .then((r) => {
        if (!vigente) return;
        const propio = (r.data || []).find(
          (e) => String(e.usuarioId) === String(usuario?.id),
        );
        if (propio) setIdEmpleado(propio.id);
        else setErrorAgenda("Tu cuenta no tiene un empleado asociado.");
      })
      .catch((e) => {
        if (vigente) setErrorAgenda(e.message);
      })
      .finally(() => {
        if (vigente && !usuario?.empleado?.id) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [usuario?.id, usuario?.empleado?.id]);

  // Consulta la agenda cuando cambia el empleado, la fecha o se pide actualizarla.
  useEffect(() => {
    if (!idEmpleado) return;
    let vigente = true;
    getAgendaEmpleado(idEmpleado, fechaAgenda)
      .then((r) => {
        if (!vigente) return;
        setAgenda(r.data);
        setErrorAgenda("");
      })
      .catch((e) => {
        if (vigente) {
          setAgenda(null);
          setErrorAgenda(e.message);
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [idEmpleado, fechaAgenda, revision, recargar]);

  // Separa cada horario de atención en franjas de hasta 30 minutos.
  const bloques = [];
  for (const horario of agenda?.horarios || []) {
    const inicio = aMinutos(horario.horaInicio);
    const fin = aMinutos(horario.horaFin);
    if (inicio === null || fin === null || fin <= inicio) continue;

    for (let minuto = inicio; minuto < fin; minuto += 30) {
      const termina = Math.min(minuto + 30, fin);
      // Comprueba si una cita o restricción se cruza con esta franja.
      const cruza = (x) => {
        const desde = aMinutos(x.horaInicio);
        const hasta = aMinutos(x.horaFin);
        return (
          desde !== null &&
          hasta !== null &&
          intervaloSeCruza(minuto, termina, desde, hasta)
        );
      };
      // Busca el primer bloqueo activo y la primera cita que se cruza con la franja.
      const restriccion = (agenda.restricciones || []).find(
        (r) => r.activo !== false && (r.todoElDia || cruza(r)),
      );
      const cita = (agenda.citas || []).find(cruza);
      // Guarda el estado de la franja y da prioridad a la restricción.
      bloques.push({
        inicio: aHora(minuto),
        fin: aHora(termina),
        tipo: restriccion ? "restringido" : cita ? "ocupado" : "libre",
        detalle: restriccion?.motivo || cita?.servicio?.nombre || "",
      });
    }
  }

  // Cuenta las franjas que no están ocupadas ni restringidas.
  const cantidadLibres = bloques.filter((b) => b.tipo === "libre").length;

  return (
    <section
      className="rounded-xl border border-[color:var(--studio-rose)] bg-white p-4 sm:p-5"
      aria-labelledby="titulo-mi-agenda"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 id="titulo-mi-agenda" className="text-xl font-bold">
            Mi agenda
          </h3>
          <p className="muted text-sm">
            Consultá tus horarios libres, citas y restricciones por fecha.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label
              htmlFor="fecha-mi-agenda"
              className="mb-1 block text-sm font-semibold"
            >
              Fecha
            </label>
            <input
              id="fecha-mi-agenda"
              type="date"
              className="form-input"
              value={fechaAgenda}
              onChange={(e) => {
                setFechaAgenda(e.target.value);
                setAgenda(null);
                setErrorAgenda("");
                setCargando(true);
              }}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setAgenda(null);
              setCargando(true);
              setRecargar((n) => n + 1);
            }}
            disabled={!idEmpleado || !fechaAgenda}
          >
            <RefreshCw size={15} /> Actualizar agenda
          </Button>
        </div>
      </div>

      <div className="mt-4" aria-live="polite">
        {/* Muestra la carga, el error o el resultado de la agenda. */}
        {errorAgenda && <Aviso mensaje={errorAgenda} />}
        {cargando && <p role="status">Consultando mi agenda...</p>}
        {!cargando && !errorAgenda && agenda && (
          <>
            <p className="mb-3 text-sm">
              <strong>Horario del establecimiento:</strong>{" "}
              {(agenda.horarios || []).length
                ? agenda.horarios
                    .map(
                      (h) =>
                        `${horaCorta(h.horaInicio)} - ${horaCorta(h.horaFin)}`,
                    )
                    .join(", ")
                : "Cerrado este día."}
            </p>
            {bloques.length > 0 ? (
              <>
                <p className="mb-3 text-sm">
                  <strong>{cantidadLibres}</strong> franjas de 30 minutos
                  libres. Las citas se validan según la duración completa del
                  servicio.
                </p>
                <div className="grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                  {/* Pinta una tarjeta por franja según su estado. */}
                  {bloques.map((b) => (
                    <div
                      key={`${b.inicio}-${b.fin}`}
                      className={`rounded-lg p-3 text-sm ${
                        b.tipo === "libre"
                          ? "bg-green-50 text-green-900"
                          : b.tipo === "ocupado"
                            ? "bg-blue-50 text-blue-900"
                            : "bg-red-50 text-red-900"
                      }`}
                    >
                      <p className="font-semibold">
                        {b.inicio} - {b.fin}
                      </p>
                      <p>
                        {b.tipo === "libre"
                          ? "Disponible"
                          : b.tipo === "ocupado"
                            ? `Ocupado${b.detalle ? ` · ${b.detalle}` : ""}`
                            : `Restringido${b.detalle ? ` · ${b.detalle}` : ""}`}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="muted text-sm">
                No hay horario de atención para esta fecha.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

// Organiza el listado, el detalle y las acciones disponibles según el rol.
export function CitasPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  // Lee el rol y habilita la creación para administradores y empleados.
  const rol = usuario?.rol?.nombre;
  const admin = rol === "Administrador",
    empleado = rol === "Empleado",
    cliente = rol === "Cliente";
  const puedeCrear = admin || empleado;
  // Guarda las citas, el orden, los avisos y las ventanas de la página.
  const [citas, setCitas] = useState([]),
    [estados, setEstados] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [mensaje, setMensaje] = useState(""),
    [form, setForm] = useState({ abierto: false, original: null }),
    [resultadoDetalle, setResultadoDetalle] = useState(null),
    [cancelando, setCancelando] = useState(null),
    [motivo, setMotivo] = useState(""),
    [procesando, setProcesando] = useState(false),
    [nuevoEstado, setNuevoEstado] = useState(""),
    [orden, setOrden] = useState("asc"),
    [revisionAgenda, setRevisionAgenda] = useState(0);
  const [errorEstado, setErrorEstado] = useState("");
  const [errorCancelacion, setErrorCancelacion] = useState("");
  // Carga en paralelo las citas del usuario y los estados disponibles.
  const cargar = useCallback(async () => {
    try {
      const [r, s] = await Promise.all([
        listaPorRol(usuario),
        getEstadosCita(),
      ]);
      // Guarda el resultado y avisa a la agenda del empleado que debe actualizarse.
      setCitas(r);
      setEstados(s.data || []);
      setError("");
      setRevisionAgenda((n) => n + 1);
    // Muestra el error de la consulta y termina la carga.
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [usuario]);
  // Actualiza el listado cuando cambia la función de carga vinculada al usuario.
  useEffect(() => {
    cargar();
  }, [cargar]);
  // Limpia la selección anterior y abre la ruta del detalle.
  function abrirDetalle(cita) {
    setResultadoDetalle(null);
    setNuevoEstado("");
    setErrorEstado("");
    navigate(`/citas/${cita.id}`);
  }

  // Limpia el detalle y vuelve al listado al cerrar la ventana.
  function cerrarDetalle(abierto) {
    if (abierto) return;
    setResultadoDetalle(null);
    setNuevoEstado("");
    setErrorEstado("");
    navigate("/citas", { replace: true });
  }

  // Cierra el formulario, muestra el aviso y vuelve a cargar las citas.
  async function listo(mensaje) {
    setForm({ abierto: false, original: null });
    setResultadoDetalle(null);
    setMensaje(mensaje);
    await cargar();
  }

  // Abre la edición si el usuario puede modificar esa cita.
  function editar(cita) {
    if (!permiteEditar(cita)) return;
    setForm({ abierto: true, original: cita });
  }

  // Prepara la ventana de cancelación y limpia el motivo anterior.
  function iniciarCancelacion(cita) {
    if (!permiteCancelar(cita)) return;
    setCancelando(cita);
    setMotivo("");
    setError("");
    setErrorCancelacion("");
  }

  // Quita los espacios de los extremos y revisa el largo del motivo.
  const motivoLimpio = motivo.trim();
  const motivoValido = motivoLimpio.length >= 5 && motivoLimpio.length <= 255;

  // Comprueba los permisos y el motivo antes de cancelar.
  async function cancelar() {
    if (!cancelando || procesando) return;
    if (!permiteCancelar(cancelando)) {
      setErrorCancelacion(
        "No tenés permiso para cancelar esta cita o su estado no lo permite.",
      );
      return;
    }
    if (!motivoValido) {
      setErrorCancelacion("El motivo debe tener entre 5 y 255 caracteres.");
      return;
    }
    setErrorCancelacion("");
    setProcesando(true);
    // Envía la cancelación al API y actualiza el listado si funciona.
    try {
      await cancelarCita(cancelando.id, motivoLimpio);
      setCancelando(null);
      setMotivo("");
      setMensaje("Cita cancelada correctamente.");
      await cargar();
    // Muestra el error en la ventana de cancelación.
    } catch (e) {
      setErrorCancelacion(e.message);
    } finally {
      setProcesando(false);
    }
  }

  // Comprueba los permisos antes de cambiar el estado.
  async function cambiarEstado() {
    if (!detalle || procesando) return;
    if (!permiteCambiarEstado(detalle)) {
      setErrorEstado("No tenés permiso para cambiar el estado de esta cita.");
      return;
    }
    // Verifica que el estado elegido esté en la lista permitida.
    const estadoId = Number(nuevoEstado);
    if (!estadosDisponibles.some((estado) => estado.id === estadoId)) {
      setErrorEstado("Seleccioná un estado permitido.");
      return;
    }
    setErrorEstado("");
    setProcesando(true);
    // Envía el nuevo estado, cierra el detalle y actualiza la lista.
    try {
      await cambiarEstadoCita(detalle.id, estadoId);
      cerrarDetalle(false);
      setMensaje("Estado de la cita actualizado.");
      await cargar();
    // Muestra el fallo del API junto al cambio de estado.
    } catch (e) {
      setErrorEstado(e.message);
    } finally {
      setProcesando(false);
    }
  }
  // Ordena una copia de las citas por fecha y hora.
  const ordenadas = [...citas].sort((a, b) => {
    const ta = `${a.fecha} ${a.horaInicio}`,
      tb = `${b.fecha} ${b.horaInicio}`;
    return orden === "asc" ? ta.localeCompare(tb) : tb.localeCompare(ta);
  });
  // Comprueba si la cita está asignada al empleado que inició sesión.
  const citaAsignada = useCallback(
    (cita) => {
      return (
        empleado &&
        (cita.empleado?.usuarioId === usuario.id ||
          (usuario.empleado?.id != null &&
            cita.empleadoId === usuario.empleado.id))
      );
    },
    [empleado, usuario],
  );
  // Permite ver la cita al administrador, al empleado asignado o al cliente dueño de la cita.
  const permiteVer = useCallback(
    (cita) => {
      return Boolean(
        cita &&
        (admin ||
          citaAsignada(cita) ||
          (cliente && cita.clienteId === usuario.id)),
      );
    },
    [admin, citaAsignada, cliente, usuario],
  );
  // Permite editar a administración o al empleado asignado si el estado lo permite.
  function permiteEditar(c) {
    return (
      estadoCita(c) !== "Cancelada" &&
      Boolean(c.estadoCita?.permiteEdicion) &&
      (admin || citaAsignada(c))
    );
  }
  // Comprueba si el estado permite cancelar y, para el cliente, exige una cita propia y pendiente.
  function permiteCancelar(cita) {
    const estado = estadoCita(cita);
    if (estado === "Cancelada") return false;
    const clientePuedeCancelar =
      cliente && cita.clienteId === usuario.id && estado === "Pendiente";
    return (
      Boolean(cita.estadoCita?.permiteCancelacionCliente) &&
      (admin || citaAsignada(cita) || clientePuedeCancelar)
    );
  }
  // Permite cambiar el estado a administración o al empleado asignado si la cita sigue sin cancelar.
  function permiteCambiarEstado(cita) {
    return estadoCita(cita) !== "Cancelada" && (admin || citaAsignada(cita));
  }

  // Comprueba el ID de la URL y busca una cita que el usuario pueda ver.
  const detalleId = Number(id);
  const idValido =
    /^\d+$/.test(id || "") && Number.isSafeInteger(detalleId) && detalleId > 0;
  const citaPermitida =
    !loading &&
    idValido &&
    citas.some((cita) => cita.id === detalleId && permiteVer(cita));
  // Usa el resultado solo si corresponde al ID de la URL actual.
  const resultado = resultadoDetalle?.rutaId === id ? resultadoDetalle : null;
  const detalle = citaPermitida ? resultado?.datos : null;
  let errorDetalle = resultado?.error;
  if (id && !idValido)
    errorDetalle = "El ID debe ser un número entero positivo.";
  else if (id && !loading && !citaPermitida) {
    errorDetalle =
      error ||
      (admin
        ? "No se encontró la cita."
        : "La cita no pertenece a tu listado.");
  }

  // Consulta el detalle de una cita permitida y vuelve a comprobar el acceso al recibirla.
  useEffect(() => {
    if (!citaPermitida) return;
    let vigente = true;
    getCitaPorId(detalleId)
      .then(({ data }) => {
        if (!vigente) return;
        if (!data) {
          setResultadoDetalle({ rutaId: id, error: "No se encontró la cita." });
          return;
        }
        if (!permiteVer(data)) {
          setResultadoDetalle({
            rutaId: id,
            error: "La cita no pertenece a tu listado.",
          });
          return;
        }
        setResultadoDetalle({ rutaId: id, datos: data });
      })
      .catch((e) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            error: e.status === 404 ? "No se encontró la cita." : e.message,
          });
      });
    // Descarta la respuesta si ya se cerró o se cambió el detalle.
    return () => {
      vigente = false;
    };
  }, [id, detalleId, citaPermitida, permiteVer]);

  // Prepara las opciones de estado sin incluir el estado actual ni Cancelada.
  const puedeCambiarEstado = detalle && permiteCambiarEstado(detalle);
  const estadosDisponibles = puedeCambiarEstado
    ? estados.filter(
        (estado) =>
          estado.id !== detalle.estadoCitaId && estado.nombre !== "Cancelada",
      )
    : [];
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-heading">Gestión de citas</h2>
          <p className="muted">
            {rol === "Cliente"
              ? "Consultá y administrá tus propias citas."
              : "Consultá y administrá las citas del establecimiento."}
          </p>
        </div>
        {puedeCrear && (
          <Button onClick={() => setForm({ abierto: true, original: null })}>
            <Plus size={16} />
            Crear cita
          </Button>
        )}
      </div>
      <Aviso mensaje={error} />
      <Aviso mensaje={mensaje} tipo="exito" />
      {/* Muestra la agenda personal solo al empleado. */}
      {empleado && (
        <MiAgendaEmpleado usuario={usuario} revision={revisionAgenda} />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-bold">
          {rol === "Cliente" ? "Mis citas" : "Listado de citas"}
        </h3>
        <div className="flex items-center gap-3">
          <label className="text-sm" htmlFor="orden-citas">
            Ordenar:
          </label>
          <select
            id="orden-citas"
            className="form-input w-auto"
            value={orden}
            onChange={(e) => setOrden(e.target.value)}
          >
            <option value="asc">Fecha ascendente</option>
            <option value="desc">Fecha descendente</option>
          </select>
          <Button variant="outline" onClick={cargar}>
            <RefreshCw size={15} />
            Actualizar
          </Button>
        </div>
      </div>
      {/* Muestra una tarjeta por cita y habilita sus botones según los permisos. */}
      {loading ? (
        <p role="status">Cargando citas...</p>
      ) : ordenadas.length === 0 ? (
        <Card>
          <CardContent className="text-center muted">
            No hay citas registradas.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ordenadas.map((c) => (
            <Card key={c.id}>
              <CardContent className="flex h-full flex-col gap-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="font-bold">
                    {c.servicio?.nombre || "Servicio"}
                  </h4>
                  <EstadoBadge nombre={estadoCita(c)} />
                </div>
                <p className="text-sm">
                  <strong>Cliente:</strong> {nombreCompleto(c.cliente)}
                </p>
                <p className="text-sm">
                  <strong>Empleado:</strong> {empleadoNombre(c.empleado)}
                </p>
                <p className="text-sm">
                  <strong>Fecha:</strong> {fechaCorta(c.fecha)}
                </p>
                <p className="text-sm">
                  <strong>Horario:</strong> {horaCorta(c.horaInicio)} -{" "}
                  {horaCorta(c.horaFin)}
                </p>
                <p className="mt-auto font-semibold">{dinero(c.costoTotal)}</p>
                <div className="flex flex-wrap gap-2 pt-3">
                  {permiteVer(c) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => abrirDetalle(c)}
                    >
                      <Eye size={15} />
                      Detalle
                    </Button>
                  )}
                  {permiteEditar(c) && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => editar(c)}
                    >
                      <Pencil size={15} />
                      Editar
                    </Button>
                  )}
                  {permiteCancelar(c) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => iniciarCancelacion(c)}
                    >
                      Cancelar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {/* Abre el formulario de creación o edición en la misma ventana. */}
      <Dialog
        open={form.abierto}
        onOpenChange={(v) => setForm((x) => ({ ...x, abierto: v }))}
      >
        <DialogContent className="w-[min(98vw,960px)]">
          <DialogTitle className="mb-4 pr-8 text-xl font-bold">
            {form.original ? "Editar cita" : "Crear cita"}
          </DialogTitle>
          <FormularioCita
            original={form.original}
            alGuardar={() =>
              listo(
                form.original
                  ? "Cita modificada correctamente."
                  : "Cita registrada correctamente.",
              )
            }
            alCancelar={() => setForm({ abierto: false, original: null })}
          />
        </DialogContent>
      </Dialog>
      {/* Muestra el detalle de la cita indicada en la URL. */}
      <Dialog open={Boolean(id)} onOpenChange={cerrarDetalle}>
        <DialogContent>
          <DialogTitle className="mb-4 pr-8 text-xl font-bold">
            Detalle de la cita
          </DialogTitle>
          {errorDetalle ? (
            <Aviso mensaje={errorDetalle} />
          ) : !detalle ? (
            <p role="status">Cargando...</p>
          ) : (
            <div className="space-y-2 text-sm">
              <p>
                <strong>Cliente:</strong> {nombreCompleto(detalle.cliente)}
              </p>
              <p>
                <strong>Empleado:</strong> {empleadoNombre(detalle.empleado)}
              </p>
              <p>
                <strong>Servicio:</strong> {detalle.servicio?.nombre}
              </p>
              <p>
                <strong>Estado:</strong>{" "}
                <EstadoBadge nombre={estadoCita(detalle)} />
              </p>
              <p>
                <strong>Fecha:</strong> {fechaCorta(detalle.fecha)}
              </p>
              <p>
                <strong>Horario:</strong> {horaCorta(detalle.horaInicio)} -{" "}
                {horaCorta(detalle.horaFin)}
              </p>
              <p>
                <strong>Duración:</strong> {detalle.duracionMinutos} minutos
              </p>
              <p>
                <strong>Precio base:</strong> {dinero(detalle.precioServicio)}
              </p>
              <p>
                <strong>Costo adicionales:</strong>{" "}
                {dinero(detalle.costoAdicionales)}
              </p>
              <p>
                <strong>Total:</strong> {dinero(detalle.costoTotal)}
              </p>
              <p>
                <strong>Adicionales:</strong>{" "}
                {detalle.adicionales?.map((a) => a.nombre).join(", ") ||
                  "Ninguno"}
              </p>
              {detalle.observaciones && (
                <p>
                  <strong>Observaciones:</strong> {detalle.observaciones}
                </p>
              )}
              {detalle.motivoCancelacion && (
                <p>
                  <strong>Motivo cancelación:</strong>{" "}
                  {detalle.motivoCancelacion}
                </p>
              )}
              {/* Ofrece el cambio de estado a quienes tienen permiso. */}
              {puedeCambiarEstado && (
                <div className="rounded-lg bg-[color:var(--studio-rose-pale)] p-3">
                  <label
                    htmlFor="estado-cita-nuevo"
                    className="mb-1 block font-semibold"
                  >
                    Cambiar estado de cita
                  </label>
                  <div className="flex gap-2">
                    <select
                      id="estado-cita-nuevo"
                      className="form-input"
                      value={nuevoEstado}
                      onChange={(e) => {
                        setNuevoEstado(e.target.value);
                        setErrorEstado("");
                      }}
                    >
                      <option value="">Seleccioná nuevo estado</option>
                      {estadosDisponibles.map((estado) => (
                        <option value={estado.id} key={estado.id}>
                          {estado.nombre}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      disabled={!nuevoEstado || procesando}
                      onClick={cambiarEstado}
                    >
                      {procesando ? "Guardando..." : "Cambiar"}
                    </Button>
                  </div>
                  <p className="mt-2 text-xs muted">
                    La cancelación utiliza su propia acción con motivo
                    obligatorio; el API valida las transiciones permitidas.
                  </p>
                  <Aviso mensaje={errorEstado} className="mt-2" />
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Pide el motivo y permite confirmar la cancelación. */}
      <Dialog
        open={Boolean(cancelando)}
        onOpenChange={(v) => {
          if (!v) setCancelando(null);
        }}
      >
        <DialogContent>
          <DialogTitle className="mb-3 pr-8 text-xl font-bold">
            Cancelar cita
          </DialogTitle>
          <p className="mb-3 text-sm">
            Indicá el motivo de cancelación de la cita de{" "}
            {nombreCompleto(cancelando?.cliente)}.
          </p>
          <label
            htmlFor="motivo-cancelacion"
            className="mb-1 block text-sm font-semibold"
          >
            Motivo *
          </label>
          <textarea
            id="motivo-cancelacion"
            rows={3}
            maxLength={255}
            className="form-input"
            value={motivo}
            aria-describedby="motivo-cancelacion-ayuda"
            onChange={(e) => {
              setMotivo(e.target.value);
              setErrorCancelacion("");
            }}
          />
          <p id="motivo-cancelacion-ayuda" className="mt-1 text-xs muted">
            De 5 a 255 caracteres.
          </p>
          <Aviso mensaje={errorCancelacion} className="mt-2" />
          <div className="mt-4 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setCancelando(null)}
              disabled={procesando}
            >
              Volver
            </Button>
            <Button
              variant="destructive"
              onClick={cancelar}
              disabled={procesando || !motivoValido}
            >
              {procesando ? "Cancelando..." : "Confirmar cancelación"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
