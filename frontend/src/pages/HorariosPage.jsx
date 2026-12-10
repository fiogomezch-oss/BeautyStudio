import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getHorarios, getHorarioPorId } from "../services/horariosService";
import { getDiasSemana } from "../services/diasSemanaService";
import { horaCorta } from "../lib/formato";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Aviso } from "../components/ui/alert";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
// Muestra los horarios de atención agrupados por día.
export function HorariosPage() {
  // Lee el ID de la URL para el detalle y guarda los datos de la consulta.
  const { id } = useParams();
  const navigate = useNavigate();
  const [dias, setDias] = useState([]),
    [horarios, setHorarios] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [resultadoDetalle, setResultadoDetalle] = useState(null);
  // Pide en paralelo los días de la semana y los horarios de atención.
  useEffect(() => {
    Promise.all([getDiasSemana(), getHorarios()])
      .then(([d, h]) => {
        setDias(d.data || []);
        setHorarios(h.data || []);
      })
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

  // Pide el horario por ID y descarta respuestas de una ruta anterior.
  useEffect(() => {
    if (!idValido) return;
    let vigente = true;
    getHorarioPorId(detalleId)
      .then(({ data }) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            datos: data,
            error: data ? "" : "No se encontró el horario.",
          });
      })
      .catch((e) => {
        if (vigente)
          setResultadoDetalle({
            rutaId: id,
            error: e.status === 404 ? "No se encontró el horario." : e.message,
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
    navigate("/horarios", { replace: true });
  }
  return (
    <section className="space-y-5">
      <div>
        <h2 className="section-heading">Horarios de atención</h2>
        <p className="muted">
          Horario general del establecimiento. Se consulta directamente desde el
          API.
        </p>
      </div>
      <Aviso mensaje={error} />
      {/* Muestra la carga, la lista vacía o los días ordenados. */}
      {loading ? (
        <p role="status">Cargando horarios...</p>
      ) : dias.length === 0 ? (
        <p>No hay días configurados.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...dias]
            .sort((a, b) => a.numeroOrden - b.numeroOrden)
            .map((d) => (
              <Card key={d.id}>
                <CardContent>
                  <h3 className="mb-3 text-lg font-bold">{d.nombre}</h3>
                  {/* Filtra los horarios para mostrar solo los del día de la tarjeta. */}
                  {horarios.filter((h) => h.diaSemanaId === d.id).length ===
                  0 ? (
                    <p className="muted">Sin horarios configurados.</p>
                  ) : (
                    horarios
                      .filter((h) => h.diaSemanaId === d.id)
                      .map((h) => (
                        <div
                          key={h.id}
                          className="mb-2 rounded-lg bg-[color:var(--studio-background)] p-3 text-sm"
                        >
                          <p className="font-semibold">
                            {horaCorta(h.horaInicio)} - {horaCorta(h.horaFin)}
                          </p>
                          <span
                            className={`pill my-2 ${h.activo ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                          >
                            {h.activo ? "Activo" : "Inactivo"}
                          </span>
                          <div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => navigate(`/horarios/${h.id}`)}
                            >
                              Ver detalle
                            </Button>
                          </div>
                        </div>
                      ))
                  )}
                </CardContent>
              </Card>
            ))}
        </div>
      )}
      {/* Muestra el detalle del horario indicado en la URL. */}
      <Dialog open={Boolean(id)} onOpenChange={cerrarDetalle}>
        <DialogContent>
          <DialogTitle className="mb-3 text-xl font-bold">
            Detalle del horario
          </DialogTitle>
          {errorDetalle ? (
            <Aviso mensaje={errorDetalle} />
          ) : !detalle ? (
            <p role="status">Cargando...</p>
          ) : (
            <div className="space-y-2">
              <p>
                <strong>Día:</strong> {detalle.diaSemana?.nombre || "—"}
              </p>
              <p>
                <strong>Inicio:</strong> {horaCorta(detalle.horaInicio)}
              </p>
              <p>
                <strong>Fin:</strong> {horaCorta(detalle.horaFin)}
              </p>
              <p>
                <strong>Estado:</strong>{" "}
                {detalle.activo ? "Activo" : "Inactivo"}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
