import { useNavigate, useParams } from "react-router-dom";
import EstadoBadge from "../components/EstadoBadge";
import { useEffect, useState } from "react";
import { Plus, Eye, Pencil } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import {
  getEmpleados,
  getEmpleadoPorId,
  estadoEmpleado,
} from "../services/empleadosService";
import { getServicios } from "../services/serviciosService";
import { getEspecialidades } from "../services/especialidadesService";
import { getUsuariosEmpleado } from "../services/citasService";
import { nombreCompleto, fechaCorta, empleadoNombre } from "../lib/formato";
import FormularioEmpleado from "../components/FormularioEmpleado";
import ConfirmarAccion from "../components/ConfirmarAccion";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Aviso } from "../components/ui/alert";
// Muestra el personal y permite administrarlo según el rol.
export function EmpleadosPage() {
  // Lee el ID de la URL y consulta el rol que habilita los cambios.
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const admin = usuario?.rol?.nombre === "Administrador";
  // Guarda los empleados y los catálogos que necesita el formulario.
  const [empleados, setEmpleados] = useState([]),
    [usuarios, setUsuarios] = useState([]),
    [servicios, setServicios] = useState([]),
    [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [mensaje, setMensaje] = useState("");
  // Controla los formularios, el detalle y los cambios de estado.
  const [form, setForm] = useState({ abierto: false, original: null }),
    [resultadoDetalle, setResultadoDetalle] = useState(null),
    [confirmar, setConfirmar] = useState(null),
    [procesando, setProcesando] = useState(false);
  // Pide al API los empleados, servicios, especialidades y usuarios en paralelo.
  async function cargar() {
    try {
      const [em, s, es, u] = await Promise.all([
        getEmpleados(),
        getServicios(),
        getEspecialidades(),
        getUsuariosEmpleado(),
      ]);
      setEmpleados(em.data || []);
      setServicios(s.data || []);
      setEspecialidades(es.data || []);
      setUsuarios(u.data || []);
      setError("");
    // Guarda el mensaje si falla una consulta y termina la carga.
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  const [errorConfirmacion, setErrorConfirmacion] = useState(null);
  // Carga las listas al abrir la página.
  useEffect(() => {
    cargar();
  }, []);
  // Comprueba que el ID sea un entero positivo antes de buscar el detalle.
  const detalleId = Number(id);
  const idValido =
    /^\d+$/.test(id || "") && Number.isSafeInteger(detalleId) && detalleId > 0;
  const resultado = resultadoDetalle?.rutaId === id ? resultadoDetalle : null;
  const detalle = resultado?.datos;
  const errorDetalle =
    id && !idValido
      ? "El ID debe ser un número entero positivo."
      : resultado?.error;

  // Pide los datos del empleado e ignora la respuesta si cambió el ID.
  useEffect(() => {
    if (!idValido) return;
    let vigente = true;
    getEmpleadoPorId(detalleId)
      .then(({ data }) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            datos: data,
            error: data ? "" : "No se encontró el empleado.",
          });
      })
      .catch((e) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            error: e.status === 404 ? "No se encontró el empleado." : e.message,
          });
      });
    return () => {
      vigente = false;
    };
  }, [id, detalleId, idValido]);

  // Limpia el detalle y regresa al listado al cerrar la ventana.
  function cerrarDetalle(abierto) {
    if (abierto) return;
    setResultadoDetalle(null);
    navigate("/empleados", { replace: true });
  }
  // Activa o desactiva al empleado y actualiza la lista.
  async function cambiar() {
    if (!confirmar || procesando) return;
    setErrorConfirmacion(null);
    setProcesando(true);
    try {
      await estadoEmpleado(confirmar.id, !confirmar.activo);
      setConfirmar(null);
      setMensaje("Estado de empleado actualizado.");
      await cargar();
    // Muestra el fallo de desactivación en la confirmación y el de activación en la página.
    } catch (e) {
      if (confirmar.activo) setErrorConfirmacion(e);
      else setError(e.message);
    } finally {
      setProcesando(false);
    }
  }
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-heading">Equipo de Beauty Studio</h2>
          <p className="muted">
            Profesionales, especialidades y servicios asignados.
          </p>
        </div>
        {/* Muestra el botón de creación solo al administrador. */}
        {admin && (
          <Button onClick={() => setForm({ abierto: true, original: null })}>
            <Plus size={16} />
            Crear empleado
          </Button>
        )}
      </div>
      <Aviso mensaje={error} />
      <Aviso mensaje={mensaje} tipo="exito" />
      {/* Recorre los empleados y muestra sus datos y acciones. */}
      {loading ? (
        <p role="status">Cargando empleados...</p>
      ) : empleados.length === 0 ? (
        <p className="rounded-lg bg-white p-5">
          No hay empleados registrados. Para crearlos, deben existir usuarios
          con rol Empleado en los datos iniciales.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {[...empleados]
            .sort((a, b) =>
              empleadoNombre(a).localeCompare(empleadoNombre(b), "es"),
            )
            .map((e) => (
              <Card key={e.id}>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold">{empleadoNombre(e)}</h3>
                    <EstadoBadge activo={e.activo && e.usuario?.activo} />
                  </div>
                  <p className="muted text-sm">
                    {e.especialidad?.nombre || "Sin especialidad"} ·{" "}
                    {e.codigoEmpleado}
                  </p>
                  <p className="text-sm">
                    {e.descripcion || "Sin descripción adicional."}
                  </p>
                  <div>
                    <h4 className="font-semibold text-sm">
                      Servicios asignados
                    </h4>
                    <p className="text-sm">
                      {e.servicios?.map((s) => s.nombre).join(", ") ||
                        "Ninguno"}
                    </p>
                  </div>
                  <p className="text-sm">
                    <strong>Citas asignadas:</strong>{" "}
                    {e._count?.citas ?? "Sin dato"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/empleados/${e.id}`)}
                    >
                      <Eye size={15} />
                      Detalle
                    </Button>
                    {admin && (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            setForm({ abierto: true, original: e })
                          }
                        >
                          <Pencil size={15} />
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setErrorConfirmacion(null);
                            setConfirmar(e);
                          }}
                        >
                          {e.activo ? "Desactivar" : "Activar"}
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      )}
      {/* Abre el formulario para crear o editar un empleado. */}
      <Dialog
        open={form.abierto}
        onOpenChange={(v) => setForm((x) => ({ ...x, abierto: v }))}
      >
        <DialogContent>
          <DialogTitle className="mb-4 pr-8 text-xl font-bold">
            {form.original ? "Editar empleado" : "Nuevo empleado"}
          </DialogTitle>
          <FormularioEmpleado
            original={form.original}
            usuarios={usuarios}
            servicios={servicios}
            empleados={empleados}
            especialidades={especialidades}
            alGuardar={async () => {
              setForm({ abierto: false, original: null });
              setMensaje("Empleado guardado correctamente.");
              await cargar();
            }}
            alCancelar={() => setForm({ abierto: false, original: null })}
          />
        </DialogContent>
      </Dialog>
      {/* Muestra el detalle asociado con el ID de la URL. */}
      <Dialog open={Boolean(id)} onOpenChange={cerrarDetalle}>
        <DialogContent>
          <DialogTitle className="mb-3 pr-8 text-xl font-bold">
            Detalle del empleado
          </DialogTitle>
          {errorDetalle ? (
            <Aviso mensaje={errorDetalle} />
          ) : !detalle ? (
            <p role="status">Cargando...</p>
          ) : (
            <div className="space-y-3 text-sm">
              <p>
                <strong>Nombre:</strong> {nombreCompleto(detalle.usuario)}
              </p>
              <p>
                <strong>Código:</strong> {detalle.codigoEmpleado}
              </p>
              <p>
                <strong>Especialidad:</strong>{" "}
                {detalle.especialidad?.nombre || "—"}
              </p>
              <p>
                <strong>Estado:</strong>{" "}
                {detalle.activo ? "Activo" : "Inactivo"}
              </p>
              <p>
                <strong>Correo:</strong> {detalle.usuario?.correo}
              </p>
              <p>
                <strong>Servicios:</strong>{" "}
                {detalle.servicios?.map((s) => s.nombre).join(", ") ||
                  "Sin asignar"}
              </p>
              <p>
                <strong>Citas:</strong> {detalle.citas?.length ?? 0}
              </p>
              <div>
                <h4 className="font-bold">Restricciones del empleado</h4>
                {/* Recorre y muestra las restricciones registradas para el empleado. */}
                {detalle.restricciones?.length ? (
                  <ul className="list-inside list-disc">
                    {detalle.restricciones.map((r) => (
                      <li key={r.id}>
                        {fechaCorta(r.fecha)}: {r.motivo}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No tiene restricciones registradas.</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Pide confirmar el cambio de estado y muestra el error si corresponde. */}
      {confirmar && (
        <ConfirmarAccion
          abierto
          alCambiar={(v) => {
            if (!v && (!confirmar.activo || !procesando)) setConfirmar(null);
          }}
          titulo={confirmar.activo ? "Desactivar empleado" : "Activar empleado"}
          descripcion={
            "¿Querés " +
            (confirmar.activo ? "desactivar" : "activar") +
            " a " +
            empleadoNombre(confirmar) +
            "?"
          }
          confirmar={cambiar}
          procesando={procesando}
          destructivo={confirmar.activo}
          registroId={confirmar.id}
          consultarDetalle={confirmar.activo ? getEmpleadoPorId : undefined}
          error={errorConfirmacion?.message}
          bloqueado={errorConfirmacion?.status === 409}
        />
      )}
    </section>
  );
}
