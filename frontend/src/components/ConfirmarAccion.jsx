import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Aviso } from "./ui/alert";

// Muestra una ventana para confirmar un cambio.
export default function ConfirmarAccion({
  abierto,
  alCambiar,
  titulo = "Confirmar acción",
  descripcion,
  confirmar,
  procesando,
  destructivo = false,
  registroId,
  consultarDetalle,
  error,
  bloqueado = false,
}) {
  // Guarda el resultado de la revisión y el número de intentos.
  const [validacion, setValidacion] = useState(null);
  const [intento, setIntento] = useState(0);

  // Revisa las citas cuando se abre la ventana y se proporciona una consulta de detalle.
  useEffect(() => {
    if (!abierto || !consultarDetalle) return;
    let vigente = true;

    // Pide el detalle del registro al API antes de la desactivación.
    async function validarDesactivacion() {
      try {
        const respuesta = await consultarDetalle(registroId);
        const citas = respuesta?.data?.citas;
        // Detiene la revisión si faltan las citas o alguno de sus estados.
        if (
          !citas ||
          citas.filter((cita) => !cita?.estadoCita?.nombre).length > 0
        ) {
          throw new Error(
            "El detalle no incluye los estados de todas las citas.",
          );
        }
        // Filtra las citas pendientes y confirmadas que impiden desactivar.
        const citasBloqueantes = citas.filter(
          (cita) =>
            cita.estadoCita.nombre === "Pendiente" ||
            cita.estadoCita.nombre === "Confirmada",
        );
        if (vigente) {
          setValidacion({
            mensaje:
              citasBloqueantes.length > 0
                ? "No se puede desactivar porque tiene citas pendientes o confirmadas."
                : "",
            reintentar: false,
          });
        }
        // Muestra un aviso y permite reintentar si falla la consulta.
      } catch {
        if (vigente) {
          setValidacion({
            mensaje:
              "No se pudieron verificar las citas. Volvé a consultar antes de confirmar.",
            reintentar: true,
          });
        }
      }
    }

    validarDesactivacion();
    // Ignora el resultado si la ventana se cerró o cambió el registro.
    return () => {
      vigente = false;
    };
  }, [abierto, consultarDetalle, registroId, intento]);

  // Limpia el resultado y activa una nueva consulta.
  function volverAConsultar() {
    setValidacion(null);
    setIntento(intento + 1);
  }

  // Bloquea la confirmación durante la consulta, el guardado o cuando hay un impedimento.
  const validando = Boolean(consultarDetalle && !validacion);
  const deshabilitado =
    procesando || validando || bloqueado || Boolean(validacion?.mensaje);

    //muestra la ventana
  return (
    <Dialog open={abierto} onOpenChange={alCambiar}>
      <DialogContent>
        <DialogTitle className="pr-8 text-xl font-bold text-[color:var(--studio-primary)]">
          {titulo}
        </DialogTitle>
        <DialogDescription className="my-4 text-sm text-[color:var(--studio-text)]">
          {descripcion}
        </DialogDescription>
        {validando && (
          <p role="status" className="mb-4 text-sm">
            Verificando citas...
          </p>
        )}
        <Aviso mensaje={validacion?.mensaje || error} className="mb-4" />
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => alCambiar(false)}
            disabled={procesando}
          >
            Volver
          </Button>
          {/* Ofrece repetir la consulta si la verificación falló. */}
          {validacion?.reintentar && (
            <Button type="button" variant="outline" onClick={volverAConsultar}>
              Volver a consultar
            </Button>
          )}
          {/* Ejecuta el cambio al confirmar si el botón está habilitado. */}
          <Button
            type="button"
            variant={destructivo ? "destructive" : "default"}
            onClick={confirmar}
            disabled={deshabilitado}
          >
            {procesando ? "Procesando..." : "Confirmar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
