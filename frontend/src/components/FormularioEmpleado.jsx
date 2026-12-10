import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import CampoTexto from "./CampoTexto";
import { Aviso } from "./ui/alert";
import { Button } from "./ui/button";
import { nombreCompleto } from "../lib/formato";
import {
  crearEmpleado,
  actualizarEmpleado,
} from "../services/empleadosService";
// Usa Zod para pedir un usuario, una especialidad, un código válido y al menos un servicio.
const schema = z.object({
  usuarioId: z.coerce
    .number()
    .int()
    .positive("Seleccioná un usuario empleado."),
  especialidadId: z.coerce
    .number()
    .int()
    .positive("Seleccioná una especialidad."),
  codigoEmpleado: z
    .string()
    .trim()
    .min(3, "Mínimo 3 caracteres.")
    .max(30, "Máximo 30 caracteres.")
    .regex(/^[A-Za-z0-9_-]+$/, "Solo letras, números, guiones o guion bajo."),
  descripcion: z.string().max(500, "Máximo 500 caracteres.").optional(),
  servicioIds: z
    .array(z.coerce.number())
    .min(1, "Seleccioná al menos un servicio."),
});
// Prepara el formulario de empleado y guarda el mensaje general de error.
export default function FormularioEmpleado({
  original,
  usuarios,
  especialidades,
  servicios,
  empleados,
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
    defaultValues: {
      usuarioId: "",
      especialidadId: "",
      codigoEmpleado: "",
      descripcion: "",
      servicioIds: [],
    },
  });
  // Carga los datos al editar, marca los servicios asignados y limpia el error.
  useEffect(() => {
    reset({
      usuarioId: original?.usuarioId || "",
      especialidadId: original?.especialidadId || "",
      codigoEmpleado: original?.codigoEmpleado || "",
      descripcion: original?.descripcion || "",
      servicioIds: original?.servicios?.map((s) => String(s.id)) || [],
    });
    setError("");
  }, [original, reset]);
  // Filtra los usuarios activos con rol Empleado y deja el usuario actual al editar.
  const disponibles = usuarios.filter(
    (u) =>
      u.activo &&
      u.rol?.nombre === "Empleado" &&
      (original?.usuarioId === u.id ||
        !empleados.some((e) => e.usuarioId === u.id)),
  );
  // Revisa que el usuario y el código sean únicos antes de guardar en el API.
  async function guardar(datos) {
    setError("");
    if (
      empleados.some(
        (e) =>
          e.id !== original?.id &&
          e.codigoEmpleado.toLowerCase() ===
            datos.codigoEmpleado.trim().toLowerCase(),
      )
    ) {
      setError("Ya existe un empleado con este código.");
      return;
    }
    if (
      empleados.some(
        (e) => e.id !== original?.id && e.usuarioId === Number(datos.usuarioId),
      )
    ) {
      setError("Ese usuario ya tiene un empleado asignado.");
      return;
    }
    /* Prepara los IDs como números y guarda los servicios seleccionados. */ try {
      const payload = {
        usuarioId: Number(datos.usuarioId),
        especialidadId: Number(datos.especialidadId),
        codigoEmpleado: datos.codigoEmpleado.trim(),
        descripcion: datos.descripcion?.trim() || null,
        servicioIds: datos.servicioIds.map(Number),
      };
      /* Actualiza el registro si existe o crea uno nuevo. */ if (original)
        await actualizarEmpleado(original.id, payload);
      else await crearEmpleado(payload);
      await alGuardar();
    } /* Muestra el error que devolvió el API. */ catch (e) {
      setError(e.message);
    }
  }
  // Muestra los usuarios disponibles y las especialidades activas en los selectores.
  return (
    <form noValidate onSubmit={handleSubmit(guardar)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="usuario-empleado"
            className="mb-1 block text-sm font-semibold"
          >
            Usuario con rol Empleado *
          </label>
          <select
            id="usuario-empleado"
            className="form-input"
            aria-invalid={Boolean(errors.usuarioId)}
            {...register("usuarioId")}
          >
            <option value="">Seleccioná el usuario</option>
            {disponibles.map((u) => (
              <option key={u.id} value={u.id}>
                {nombreCompleto(u)}
              </option>
            ))}
          </select>
          {errors.usuarioId && (
            <p className="field-error" role="alert">
              {errors.usuarioId.message}
            </p>
          )}
          {!disponibles.length && (
            <p className="muted mt-1 text-sm">
              No hay usuarios con rol Empleado disponibles. Los usuarios
              empleados se cargan en los datos iniciales, no se crean desde el
              frontend.
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="especialidad-empleado"
            className="mb-1 block text-sm font-semibold"
          >
            Especialidad *
          </label>
          <select
            id="especialidad-empleado"
            className="form-input"
            aria-invalid={Boolean(errors.especialidadId)}
            {...register("especialidadId")}
          >
            <option value="">Seleccioná la especialidad</option>
            {especialidades
              .filter((e) => e.activo)
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
          </select>
          {errors.especialidadId && (
            <p className="field-error" role="alert">
              {errors.especialidadId.message}
            </p>
          )}
        </div>
      </div>
      <CampoTexto
        id="codigo-empleado"
        etiqueta="Código del empleado"
        maxLength={30}
        ayuda="Solo letras, números, guiones y guion bajo."
        registro={register("codigoEmpleado")}
        error={errors.codigoEmpleado}
      />
      <div>
        <label
          htmlFor="descripcion-empleado"
          className="mb-1 block text-sm font-semibold"
        >
          Descripción (opcional)
        </label>
        <textarea
          id="descripcion-empleado"
          rows={3}
          maxLength={500}
          className="form-input"
          {...register("descripcion")}
        />
      </div>
      {/* Lista los servicios activos y conserva los servicios ya asignados al editar. */}
      <fieldset className="rounded-lg border border-[color:var(--studio-rose)] p-4">
        <legend className="px-2 font-semibold">
          Servicios que puede atender *
        </legend>
        <p className="muted mb-3 text-sm">
          Elegí los servicios asignados a este empleado.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {servicios
            .filter(
              (s) =>
                s.activo || original?.servicios?.some((x) => x.id === s.id),
            )
            .map((s) => (
              <label key={s.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  value={s.id}
                  {...register("servicioIds")}
                  className="accent-[color:var(--studio-primary)]"
                />
                {s.nombre}
              </label>
            ))}
        </div>
        {errors.servicioIds && (
          <p role="alert" className="field-error">
            {errors.servicioIds.message}
          </p>
        )}
      </fieldset>
      {/* Muestra el error y deshabilita los botones durante el guardado. */}
      <Aviso mensaje={error} />
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={alCancelar}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting
            ? "Guardando..."
            : original
              ? "Guardar cambios"
              : "Crear empleado"}
        </Button>
      </div>
    </form>
  );
}
