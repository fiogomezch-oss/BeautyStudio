import { useNavigate, useParams } from "react-router-dom";
import EstadoBadge from "../components/EstadoBadge";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus } from "lucide-react";
import { useAuth } from "../auth/useAuth";

import {
  getAdicionales,
  getAdicionalPorId,
  estadoAdicional,
} from "../services/adicionalesService";

import FormularioAdicional from "../components/FormularioAdicional";
import ConfirmarAccion from "../components/ConfirmarAccion";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Aviso } from "../components/ui/alert";
import { dinero } from "../lib/formato";

// Muestra el catálogo de adicionales y permite administrarlo según el rol.
export function AdicionalesPage() {
  // Lee el identificador de la URL para abrir el detalle.
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const admin = usuario?.rol?.nombre === "Administrador";
  
  // Guarda el catálogo, los avisos y el estado de carga.
  const [items, setItems] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [mensaje, setMensaje] = useState("");
  
    // Controla qué ventanas están abiertas y si hay un cambio en curso.
  const [form, setForm] = useState({ abierto: false, original: null }),
    [resultadoDetalle, setResultadoDetalle] = useState(null),
    [confirmar, setConfirmar] = useState(null),
    [procesando, setProcesando] = useState(false);
 
    // Pide los adicionales al API y guarda un mensaje si falla.
  async function cargar() {
    try {
      const r = await getAdicionales();
      setItems(r.data || []);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
 
  // Carga el catálogo al abrir la página.
  useEffect(() => {
    cargar();
  }, []);
  
  // Comprueba que el ID de la URL sea un entero positivo.
  const detalleId = Number(id);
  const idValido =
    /^\d+$/.test(id || "") && Number.isSafeInteger(detalleId) && detalleId > 0;
 
  // Usa el detalle solo si corresponde a la URL actual.
  const resultado = resultadoDetalle?.rutaId === id ? resultadoDetalle : null;
  const detalle = resultado?.datos;
  const errorDetalle =
    id && !idValido
      ? "El ID debe ser un número entero positivo."
      : resultado?.error;

  // Pide el detalle al API al cambiar el ID e ignora respuestas de rutas anteriores.
  useEffect(() => {
    if (!idValido) return;
    let vigente = true;
    getAdicionalPorId(detalleId)
      .then(({ data }) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            datos: data,
            error: data ? "" : "No se encontró el adicional.",
          });
      })
      .catch((e) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            error:
              e.status === 404 ? "No se encontró el adicional." : e.message,
          });
      });
    return () => {
      vigente = false;
    };
  }, [id, detalleId, idValido]);

  // Limpia el detalle y vuelve al listado al cerrar la ventana.
  function cerrarDetalle(abierto) {
    if (abierto) return;
    setResultadoDetalle(null);
    navigate("/adicionales", { replace: true });
  }
  // Cambia el estado del adicional y vuelve a cargar la lista.
  async function cambiar() {
    setProcesando(true);
    try {
      await estadoAdicional(confirmar.id, !confirmar.activo);
      setConfirmar(null);
      setMensaje("Estado actualizado correctamente.");
      await cargar();
    } catch (e) {
      setError(e.message);
    } finally {
      setProcesando(false);
    }
  }
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="section-heading">Servicios adicionales</h2>
          <p className="muted">
            Complementos opcionales que suman al costo, sin cambiar la duración.
          </p>
        </div>
        {/* Muestra el botón de creación solo al administrador. */}
        {admin && (
          <Button onClick={() => setForm({ abierto: true, original: null })}>
            <Plus size={16} />
            Crear adicional
          </Button>
        )}
      </div>
      <Aviso mensaje={error} />
      <Aviso mensaje={mensaje} tipo="exito" />
      {/* Recorre el catálogo y muestra una tarjeta por adicional. */}
      {loading ? (
        <p role="status">Cargando adicionales...</p>
      ) : items.length === 0 ? (
        <p className="rounded-lg bg-white p-5">
          No hay adicionales registrados.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...items]
            .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
            .map((s) => (
              <Card key={s.id}>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-lg">{s.nombre}</h3>
                    <EstadoBadge activo={s.activo} />
                  </div>
                  <p className="text-sm">{s.descripcion}</p>
                  <p className="font-bold">{dinero(s.precio)}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/adicionales/${s.id}`)}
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
                            setForm({ abierto: true, original: s })
                          }
                        >
                          <Pencil size={15} />
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setConfirmar(s)}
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
      {/* Abre el formulario para crear o editar un adicional. */}
      <Dialog
        open={form.abierto}
        onOpenChange={(v) => setForm((x) => ({ ...x, abierto: v }))}
      >
        <DialogContent>
          <DialogTitle className="mb-4 pr-8 text-xl font-bold">
            {form.original ? "Editar adicional" : "Nuevo adicional"}
          </DialogTitle>
          <FormularioAdicional
            original={form.original}
            existentes={items}
            alGuardar={async () => {
              setForm({ abierto: false, original: null });
              setMensaje("Adicional guardado correctamente.");
              await cargar();
            }}
            alCancelar={() => setForm({ abierto: false, original: null })}
          />
        </DialogContent>
      </Dialog>
      {/* Muestra los datos o el error de la consulta por ID. */}
      <Dialog open={Boolean(id)} onOpenChange={cerrarDetalle}>
        <DialogContent>
          <DialogTitle className="mb-4 pr-8 text-xl font-bold">
            Detalle del adicional
          </DialogTitle>
          {errorDetalle ? (
            <Aviso mensaje={errorDetalle} />
          ) : !detalle ? (
            <p role="status">Cargando...</p>
          ) : (
            <div className="space-y-3">
              <h3 className="font-bold">{detalle.nombre}</h3>
              <p>{detalle.descripcion}</p>
              <p>
                <strong>Precio:</strong> {dinero(detalle.precio)}
              </p>
              <p>
                <strong>Estado:</strong>{" "}
                {detalle.activo ? "Activo" : "Inactivo"}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Pide confirmar si se quiere activar o desactivar un adicional. */}
      <ConfirmarAccion
        abierto={Boolean(confirmar)}
        alCambiar={(v) => {
          if (!v) setConfirmar(null);
        }}
        titulo={
          confirmar?.activo ? "Desactivar adicional" : "Activar adicional"
        }
        descripcion={`¿Querés ${confirmar?.activo ? "desactivar" : "activar"} ${confirmar?.nombre || "este adicional"}?`}
        confirmar={cambiar}
        procesando={procesando}
        destructivo={confirmar?.activo}
      />
    </section>
  );
}
