import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import CampoTexto from "./CampoTexto";
import { Button } from "./ui/button";
import { Aviso } from "./ui/alert";
import {
  crearAdicional,
  actualizarAdicional,
} from "../services/adicionalesService";

// Usa Zod para validar el nombre, la descripción y el precio.
const schema = z.object({
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres.").max(120),
  descripcion: z.string().trim().min(10, "Mínimo 10 caracteres.").max(500),
  precio: z.coerce
    .number()
    .min(0, "El precio no puede ser negativo.")
    .max(99999999.99),
});

// Prepara React Hook Form y guarda el error general del formulario.
export default function FormularioAdicional({
  original,
  existentes = [],
  alGuardar,
  alCancelar,
}) {
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { nombre: "", descripcion: "", precio: 0 },
  });

  // Carga los datos al editar o limpia los campos y el error al cambiar de registro.
  useEffect(() => {
    reset({
      nombre: original?.nombre || "",
      descripcion: original?.descripcion || "",
      precio: original?.precio ?? 0,
    });
    setError("");
  }, [original, reset]);

  // Evita nombres repetidos y guarda el adicional en el API.
  async function guardar(datos) {
    setError("");
    if (
      existentes.some(
        (x) =>
          x.id !== original?.id &&
          x.nombre.toLowerCase().trim() === datos.nombre.toLowerCase().trim(),
      )
    ) {
      setError("Ya existe un adicional con ese nombre.");
      return;
    }
    /* Crea o actualiza el adicional y muestra el error si falla la petición. */ try {
      if (original) await actualizarAdicional(original.id, datos);
      else await crearAdicional(datos);
      await alGuardar();
    } catch (e) {
      setError(e.message);
    }
  }

  // Muestra los campos registrados y sus errores y deshabilita los botones mientras guarda.
  return (
    <form noValidate onSubmit={handleSubmit(guardar)} className="space-y-4">
      {/* Campos que valida React Hook Form. */}
      <CampoTexto
        id="nombre-adicional"
        etiqueta="Nombre"
        maxLength={120}
        registro={register("nombre")}
        error={errors.nombre}
      />
      <div>
        <label
          htmlFor="descripcion-adicional"
          className="mb-1 block text-sm font-semibold"
        >
          Descripción *
        </label>
        <textarea
          id="descripcion-adicional"
          rows={3}
          maxLength={500}
          className="form-input"
          aria-invalid={Boolean(errors.descripcion)}
          {...register("descripcion")}
        />
        {errors.descripcion && (
          <p className="field-error" role="alert">
            {errors.descripcion.message}
          </p>
        )}
      </div>
      <CampoTexto
        id="precio-adicional"
        etiqueta="Precio (₡)"
        tipo="number"
        min="0"
        registro={register("precio")}
        error={errors.precio}
      />
      <Aviso mensaje={error} />
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          type="button"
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
              : "Crear adicional"}
        </Button>
      </div>
    </form>
  );
}
