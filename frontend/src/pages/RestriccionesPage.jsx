import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  getRestricciones,
  getRestriccionPorId,
} from "../services/restriccionesService";
import { fechaCorta, horaCorta, empleadoNombre } from "../lib/formato";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Aviso } from "../components/ui/alert";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
// Devuelve si el bloqueo dura todo el día o qué horas cubre.
function textoHorario(r) {
  return r.todoElDia
    ? "Todo el día"
    : `${horaCorta(r.horaInicio)} - ${horaCorta(r.horaFin)}`;
}
// Indica si la restricción aplica a un empleado o a todo el salón.
function aplica(r) {
  return r.empleadoId
    ? `Empleado: ${empleadoNombre(r.empleado)}`
    : "Todo el establecimiento";
}
// Muestra los cierres y bloqueos que se usan al consultar la agenda.
export function RestriccionesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Guarda las restricciones y el resultado del detalle.
  const [items, setItems] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [resultadoDetalle, setResultadoDetalle] = useState(null);
  // Pide la lista al API y guarda el error si falla la consulta.
  useEffect(() => {
    getRestricciones()
      .then((r) => setItems(r.data || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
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

  // Busca la restricción por ID e ignora la respuesta si cambió la ruta.
  useEffect(() => {
    if (!idValido) return;
    let vigente = true;
    getRestriccionPorId(detalleId)
      .then(({ data }) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            datos: data,
            error: data ? "" : "No se encontró la restricción.",
          });
      })
      .catch((e) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            error:
              e.status === 404 ? "No se encontró la restricción." : e.message,
          });
      });
    return () => {
      vigente = false;
    };
  }, [id, detalleId, idValido]);

  // Limpia el detalle y vuelve a la lista al cerrar la ventana.
  function cerrarDetalle(abierto) {
    if (abierto) return;
    setResultadoDetalle(null);
    navigate("/restricciones", { replace: true });
  }
  return (
    <section className="space-y-5">
      <div>
        <h2 className="section-heading">Restricciones de horario</h2>
        <p className="muted">
          Cierres y bloqueos que impiden agendar citas en los horarios
          afectados.
        </p>
      </div>
      <Aviso mensaje={error} />
      {/* Ordena las restricciones de la más reciente a la más antigua y muestra una tarjeta por cada una. */}
      {loading ? (
        <p role="status">Cargando restricciones...</p>
      ) : items.length === 0 ? (
        <p className="rounded-lg bg-white p-5">
          Todavía no hay restricciones registradas.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {[...items]
            .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
            .map((r) => (
              <Card key={r.id}>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">
                      {r.tipoRestriccion?.nombre || "Restricción"}
                    </h3>
                    <span
                      className={`pill ${r.activo ? "bg-red-100 text-red-800" : "bg-gray-100 text-gray-700"}`}
                    >
                      {r.activo ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                  <p>
                    <strong>Fecha:</strong> {fechaCorta(r.fecha)}
                  </p>
                  <p>
                    <strong>Horario:</strong> {textoHorario(r)}
                  </p>
                  <p>
                    <strong>Aplica a:</strong> {aplica(r)}
                  </p>
                  <p>
                    <strong>Motivo:</strong> {r.motivo}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/restricciones/${r.id}`)}
                  >
                    Ver detalle
                  </Button>
                </CardContent>
              </Card>
            ))}
        </div>
      )}
      {/* Muestra el detalle de la restricción indicada en la URL. */}
      <Dialog open={Boolean(id)} onOpenChange={cerrarDetalle}>
        <DialogContent>
          <DialogTitle className="mb-3 text-xl font-bold">
            Detalle de la restricción
          </DialogTitle>
          {errorDetalle ? (
            <Aviso mensaje={errorDetalle} />
          ) : !detalle ? (
            <p role="status">Cargando...</p>
          ) : (
            <div className="space-y-2">
              <p>
                <strong>Tipo:</strong> {detalle.tipoRestriccion?.nombre}
              </p>
              <p>
                <strong>Fecha:</strong> {fechaCorta(detalle.fecha)}
              </p>
              <p>
                <strong>Horario:</strong> {textoHorario(detalle)}
              </p>
              <p>
                <strong>Alcance:</strong> {aplica(detalle)}
              </p>
              <p>
                <strong>Motivo:</strong> {detalle.motivo}
              </p>
              <p>
                <strong>Estado:</strong>{" "}
                {detalle.activo ? "Activa" : "Inactiva"}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
