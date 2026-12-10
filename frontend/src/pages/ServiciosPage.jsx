import { useNavigate, useParams } from "react-router-dom";
import EstadoBadge from "../components/EstadoBadge";
import { useEffect, useState } from "react";
import { Plus, Pencil, Eye } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import {
  getServicios,
  getServicioPorId,
  estadoServicio,
} from "../services/serviciosService";
import { getEspecialidades } from "../services/especialidadesService";
import FormularioServicio from "../components/FormularioServicio";
import ImagenServicio from "../components/ImagenServicio";
import ConfirmarAccion from "../components/ConfirmarAccion";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Aviso } from "../components/ui/alert";
import { dinero } from "../lib/formato";
// Muestra el catálogo de servicios y sus acciones según el rol.
export function ServiciosPage() {
  // Lee el ID de la URL y comprueba si el usuario es administrador.
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const admin = usuario?.rol?.nombre === "Administrador";
  // Guarda los servicios, las especialidades y los avisos de la página.
  const [servicios, setServicios] = useState([]),
    [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [mensaje, setMensaje] = useState("");
  // Controla el formulario, el detalle y los cambios de estado.
  const [form, setForm] = useState({ abierto: false, original: null }),
    [resultadoDetalle, setResultadoDetalle] = useState(null),
    [confirmar, setConfirmar] = useState(null),
    [procesando, setProcesando] = useState(false);
  // Pide los servicios y las especialidades en paralelo.
  async function actualizar() {
    try {
      const [s, e] = await Promise.all([getServicios(), getEspecialidades()]);
      setServicios(s.data || []);
      setEspecialidades(e.data || []);
      setError("");
    // Muestra el error de la consulta y termina la carga.
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  const [errorConfirmacion, setErrorConfirmacion] = useState(null);
  // Carga el catálogo al entrar a la página.
  useEffect(() => {
    actualizar();
  }, []);
  // Comprueba que el ID de la URL sea un entero positivo.
  const detalleId = Number(id);
  const idValido =
    /^\d+$/.test(id || "") && Number.isSafeInteger(detalleId) && detalleId > 0;
  const resultado = resultadoDetalle?.rutaId === id ? resultadoDetalle : null;
  const detalle = resultado?.datos;
  const errorDetalle =
    id && !idValido
      ? "El ID debe ser un número entero positivo."
      : resultado?.error;

  // Pide el detalle del servicio y descarta la respuesta si cambió la ruta.
  useEffect(() => {
    if (!idValido) return;
    let vigente = true;
    getServicioPorId(detalleId)
      .then(({ data }) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            datos: data,
            error: data ? "" : "No se encontró el servicio.",
          });
      })
      .catch((e) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            error: e.status === 404 ? "No se encontró el servicio." : e.message,
          });
      });
    return () => {
      vigente = false;
    };
  }, [id, detalleId, idValido]);

  // Limpia el detalle y vuelve al catálogo al cerrar la ventana.
  function cerrarDetalle(abierto) {
    if (abierto) return;
    setResultadoDetalle(null);
    navigate("/servicios", { replace: true });
  }
  // Activa o desactiva el servicio y recarga la lista si el API acepta el cambio.
  async function cambiar() {
    if (!confirmar || procesando) return;
    setErrorConfirmacion(null);
    setProcesando(true);
    try {
      await estadoServicio(confirmar.id, !confirmar.activo);
      setConfirmar(null);
      setMensaje("El estado del servicio se actualizó correctamente.");
      await actualizar();
    // Muestra el fallo de desactivación en la confirmación y el de activación en la página.
    } catch (e) {
      if (confirmar.activo) setErrorConfirmacion(e);
      else setError(e.message);
    } finally {
      setProcesando(false);
    }
  }
  // Ordena una copia del catálogo por nombre.
  const ordenados = [...servicios].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es"),
  );
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-heading">Nuestros servicios</h2>
          <p className="muted">Tratamientos de uñas, pestañas y cejas.</p>
        </div>
        {/* Limita la creación de servicios al administrador. */}
        {admin && (
          <Button onClick={() => setForm({ abierto: true, original: null })}>
            <Plus size={16} />
            Crear servicio
          </Button>
        )}
      </div>
      <Aviso mensaje={error} />
      <Aviso mensaje={mensaje} tipo="exito" />
      {/* Recorre el catálogo y muestra una tarjeta con imagen, precio y duración por servicio. */}
      {loading ? (
        <p role="status">Cargando servicios...</p>
      ) : ordenados.length === 0 ? (
        <p className="rounded-lg bg-white p-5">No hay servicios registrados.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ordenados.map((s) => (
            <Card key={s.id} className="flex flex-col overflow-hidden">
              <ImagenServicio
                nombre={s.imagen}
                alt={`Imagen de ${s.nombre}`}
                className="h-44 rounded-none"
              />
              <CardContent className="flex flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-lg font-bold">{s.nombre}</h3>
                  <EstadoBadge activo={s.activo} />
                </div>
                <p className="muted text-sm">
                  {s.especialidad?.nombre || "Sin especialidad"}
                </p>
                <p className="line-clamp-2 text-sm">{s.descripcion}</p>
                <p className="mt-auto font-bold">
                  {dinero(s.precioBase)} · {s.duracionMinutos} min
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/servicios/${s.id}`)}
                  >
                    <Eye size={15} />
                    Detalle
                  </Button>
                  {admin && (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setForm({ abierto: true, original: s })}
                      >
                        <Pencil size={15} />
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setErrorConfirmacion(null);
                          setConfirmar(s);
                        }}
                      >
                        {s.activo ? "Desactivar" : "Activar"}
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {/* Abre la ventana para crear o editar un servicio. */}
      <Dialog
        open={form.abierto}
        onOpenChange={(v) => setForm((x) => ({ ...x, abierto: v }))}
      >
        <DialogContent>
          <DialogTitle className="mb-4 pr-8 text-xl font-bold">
            {form.original ? "Editar servicio" : "Nuevo servicio"}
          </DialogTitle>
          <FormularioServicio
            original={form.original}
            especialidades={especialidades}
            existentes={servicios}
            alGuardar={async () => {
              setForm({ abierto: false, original: null });
              setMensaje("Servicio guardado correctamente.");
              await actualizar();
            }}
            alCancelar={() => setForm({ abierto: false, original: null })}
          />
        </DialogContent>
      </Dialog>
      {/* Muestra el detalle del servicio indicado en la URL. */}
      <Dialog open={Boolean(id)} onOpenChange={cerrarDetalle}>
        <DialogContent>
          <DialogTitle className="mb-3 pr-8 text-xl font-bold">
            Detalle del servicio
          </DialogTitle>
          {errorDetalle ? (
            <Aviso mensaje={errorDetalle} />
          ) : !detalle ? (
            <p role="status">Cargando...</p>
          ) : (
            <div className="space-y-3">
              <ImagenServicio
                nombre={detalle.imagen}
                alt={detalle.nombre}
                className="h-52"
              />
              <h3 className="text-lg font-semibold">{detalle.nombre}</h3>
              <p>{detalle.descripcion}</p>
              <p>
                <strong>Precio:</strong> {dinero(detalle.precioBase)}
              </p>
              <p>
                <strong>Duración:</strong> {detalle.duracionMinutos} minutos
              </p>
              <p>
                <strong>Especialidad:</strong>{" "}
                {detalle.especialidad?.nombre || "—"}
              </p>
              <p>
                <strong>Estado:</strong>{" "}
                {detalle.activo ? "Activo" : "Inactivo"}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Pide confirmar el cambio de estado antes de enviarlo. */}
      {confirmar && (
        <ConfirmarAccion
          abierto
          alCambiar={(v) => {
            if (!v && (!confirmar.activo || !procesando)) setConfirmar(null);
          }}
          titulo={confirmar.activo ? "Desactivar servicio" : "Activar servicio"}
          descripcion={
            "¿Querés " +
            (confirmar.activo ? "desactivar" : "activar") +
            " " +
            confirmar.nombre +
            "?"
          }
          confirmar={cambiar}
          procesando={procesando}
          destructivo={confirmar.activo}
          registroId={confirmar.id}
          consultarDetalle={confirmar.activo ? getServicioPorId : undefined}
          error={errorConfirmacion?.message}
          bloqueado={errorConfirmacion?.status === 409}
        />
      )}
    </section>
  );
}
