import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import CampoTexto from "./CampoTexto";
import ImagenServicio from "./ImagenServicio";
import { Button } from "./ui/button";
import { Aviso } from "./ui/alert";
import {
  crearServicio,
  actualizarServicio,
  subirImagenServicio,
} from "../services/serviciosService";
// Usa Zod para revisar el nombre, la descripción, el precio, la duración y la especialidad.
const schema = z.object({
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres.").max(120),
  descripcion: z.string().trim().min(10, "Mínimo 10 caracteres.").max(500),
  precioBase: z.coerce.number().positive("El precio debe ser mayor a cero."),
  duracionMinutos: z.coerce
    .number()
    .int("Ingresá minutos enteros.")
    .min(15, "Mínimo 15 minutos.")
    .max(480, "Máximo 480 minutos."),
  especialidadId: z.coerce
    .number()
    .int()
    .positive("Seleccioná una especialidad."),
});
// Prepara el formulario para crear o editar un servicio.
export default function FormularioServicio({
  original,
  especialidades,
  existentes = [],
  alGuardar,
  alCancelar,
}) {
  // Guarda el archivo, su vista previa y los mensajes de error.
  const [archivo, setArchivo] = useState(null);
  const [vista, setVista] = useState("");
  const [errorArchivo, setErrorArchivo] = useState("");
  const [error, setError] = useState("");
  // Pide una imagen cuando el servicio todavía no tiene una.
  const requiereImagen = !original?.imagen;
  // Conecta React Hook Form con Zod y define los datos iniciales.
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      precioBase: "",
      duracionMinutos: 45,
      especialidadId: "",
    },
  });
  // Carga los datos del servicio y limpia la selección de archivo y los errores.
  useEffect(() => {
    reset({
      nombre: original?.nombre || "",
      descripcion: original?.descripcion || "",
      precioBase: original?.precioBase || "",
      duracionMinutos: original?.duracionMinutos || 45,
      especialidadId: original?.especialidadId || "",
    });
    setArchivo(null);
    setError("");
    setErrorArchivo("");
  }, [original, reset]);
  // Muestra una vista previa temporal y libera su enlace cuando cambia el archivo.
  useEffect(() => {
    if (!archivo) {
      setVista("");
      return;
    }
    const url = URL.createObjectURL(archivo);
    setVista(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);
  // Comprueba el tipo y la extensión de la imagen y limita el tamaño a 2 MB.
  function elegir(e) {
    const f = e.target.files?.[0];
    setArchivo(null);
    setErrorArchivo("");
    if (!f) return;
    const tipo = ["image/jpeg", "image/png", "image/webp"].includes(f.type);
    const extension = /\.(jpg|jpeg|png|webp)$/i.test(f.name);
    /* Pide que coincidan el tipo y la extensión de la imagen. */ if (
      !tipo ||
      !extension
    ) {
      setErrorArchivo("Solo se permiten imágenes JPG, PNG o WEBP.");
      return;
    }
    /* Rechaza imágenes que superen los 2 MB. */ if (f.size > 2 * 1024 * 1024) {
      setErrorArchivo("La imagen no puede superar los 2 MB.");
      return;
    }
    setArchivo(f);
  }
  // Revisa el nombre y la imagen antes de guardar el servicio.
  async function guardar(datos) {
    setError("");
    if (
      existentes.some(
        (x) =>
          x.id !== original?.id &&
          x.nombre.toLowerCase().trim() === datos.nombre.toLowerCase().trim(),
      )
    ) {
      setError("Ya existe un servicio con ese nombre.");
      return;
    }
    if (requiereImagen && !archivo) {
      setErrorArchivo("Seleccioná una imagen para el servicio.");
      return;
    }
    /* Conserva la imagen actual o sube la que se acaba de elegir. */ try {
      let imagen = original?.imagen || null;
      if (archivo)
        imagen = await subirImagenServicio(
          archivo,
          original?.imagen || undefined,
        );
      /* Prepara los valores numéricos y el nombre de la imagen. */ const payload =
        {
          ...datos,
          precioBase: Number(datos.precioBase),
          duracionMinutos: Number(datos.duracionMinutos),
          especialidadId: Number(datos.especialidadId),
          imagen,
        };
      /* Edita el servicio existente o registra uno nuevo. */ if (original)
        await actualizarServicio(original.id, payload);
      else await crearServicio(payload);
      await alGuardar();
    } /* Muestra el error si falla la subida o el guardado. */ catch (e) {
      setError(e.message);
    }
  }
  // Muestra los campos del servicio y ofrece solo especialidades activas.
  return (
    <form noValidate onSubmit={handleSubmit(guardar)} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <CampoTexto
          id="nombre-servicio"
          etiqueta="Nombre del servicio"
          maxLength={120}
          registro={register("nombre")}
          error={errors.nombre}
        />
        <div>
          <label
            htmlFor="especialidad-servicio"
            className="mb-1 block text-sm font-semibold"
          >
            Especialidad *
          </label>
          <select
            id="especialidad-servicio"
            className="form-input"
            aria-invalid={Boolean(errors.especialidadId)}
            {...register("especialidadId")}
          >
            <option value="">Seleccioná una especialidad</option>
            {especialidades
              .filter((e) => e.activo)
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
          </select>
          {errors.especialidadId && (
            <p role="alert" className="field-error">
              {errors.especialidadId.message}
            </p>
          )}
        </div>
      </div>
      <div>
        <label
          htmlFor="descripcion-servicio"
          className="mb-1 block text-sm font-semibold"
        >
          Descripción *
        </label>
        <textarea
          id="descripcion-servicio"
          rows="3"
          maxLength="500"
          className="form-input"
          aria-invalid={Boolean(errors.descripcion)}
          {...register("descripcion")}
        />
        {errors.descripcion && (
          <p role="alert" className="field-error">
            {errors.descripcion.message}
          </p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoTexto
          id="precio-servicio"
          etiqueta="Precio base (₡)"
          tipo="number"
          min="1"
          registro={register("precioBase")}
          error={errors.precioBase}
        />
        <CampoTexto
          id="duracion-servicio"
          etiqueta="Duración (minutos)"
          tipo="number"
          min="15"
          max="480"
          registro={register("duracionMinutos")}
          error={errors.duracionMinutos}
        />
      </div>
      {/* Muestra la imagen nueva o la actual, junto con los errores del archivo. */}
      <div>
        <label
          htmlFor="imagen-servicio"
          className="mb-1 block text-sm font-semibold"
        >
          Imagen del servicio {requiereImagen && "*"}
        </label>
        <input
          className="form-input"
          type="file"
          id="imagen-servicio"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={elegir}
        />
        <p className="muted mt-1 text-xs">JPG, PNG o WEBP. Máximo 2 MB.</p>
        {errorArchivo && (
          <p role="alert" className="field-error">
            {errorArchivo}
          </p>
        )}
        {(vista || original?.imagen) && (
          <div className="mt-3 w-36">
            {vista ? (
              <img
                className="h-28 w-full rounded-lg object-cover"
                src={vista}
                alt="Vista previa de imagen seleccionada"
              />
            ) : (
              <ImagenServicio nombre={original.imagen} className="h-28" />
            )}
          </div>
        )}
      </div>
      {/* Muestra el error general y bloquea los botones mientras se guarda. */}
      <Aviso mensaje={error} />
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={alCancelar}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Guardando..."
            : original
              ? "Guardar cambios"
              : "Crear servicio"}
        </Button>
      </div>
    </form>
  );
}
