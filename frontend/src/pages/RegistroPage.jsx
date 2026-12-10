import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import { useAuth } from "../auth/useAuth";
import { Button } from "../components/ui/button";
import { Aviso } from "../components/ui/alert";
import CampoTexto from "../components/CampoTexto";

// Reglas para validar el nombre y los apellidos.
const nombreReglas = {
  required: "Este campo es obligatorio.",
  minLength: { value: 2, message: "Mínimo 2 caracteres." },
  maxLength: { value: 100, message: "Máximo 100 caracteres." },
};

// Define las reglas y el envío del registro de clientes.
export function RegistroPage() {
  // Verifica si el usuario ya inició sesión.
  const { isAuthenticated } = useAuth();
  // Permite navegar a otra página.
  const navigate = useNavigate();
  // Guarda los mensajes de error.
  const [error, setError] = useState("");
  // Prepara React Hook Form para validar cada campo después de tocarlo.
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onTouched" });

  // Guarda los datos del nuevo cliente.
  async function guardar(datos) {
    setError("");
    try {
      // Envía los datos del cliente al API.
      await registerUser({
        nombre: datos.nombre.trim(),
        primerApellido: datos.primerApellido.trim(),
        segundoApellido: datos.segundoApellido?.trim() || null,
        correo: datos.correo.trim().toLowerCase(),
        telefono: datos.telefono?.trim() || null,
        password: datos.password,
      });
      // Limpia los campos del formulario.
      reset();
      // Envía al usuario al inicio de sesión.
      navigate("/login", {
        replace: true,
        state: {
          message:
            "Tu cuenta de cliente se creó correctamente. Ya podés iniciar sesión.",
        },
      });
      // Captura el error si no se pudo registrar.
    } catch (e) {
      setError(e.message);
    }
  }

  // Si ya inició sesión, lo envía al perfil.
  if (isAuthenticated) return <Navigate to="/perfil" replace />;
  // Muestra el formulario de registro
  return (
  <section className="mx-auto max-w-2xl">
    <h2 className="section-heading text-center">Registro de clientes</h2>
    <p className="muted mb-5 text-center">
      Este registro crea únicamente cuentas con rol Cliente.
    </p>
    <form
      noValidate
      onSubmit={handleSubmit(guardar)}
      className="space-y-4 rounded-xl bg-white p-6 shadow-sm"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Nombre y primer apellido obligatorios. */}
        <CampoTexto
          id="nombre"
          etiqueta="Nombre"
          registro={register("nombre", nombreReglas)}
          error={errors.nombre}
        />
        <CampoTexto
          id="primerApellido"
          etiqueta="Primer apellido"
          registro={register("primerApellido", nombreReglas)}
          error={errors.primerApellido}
        />

        {/* Segundo apellido opcional. */}
        <CampoTexto
          id="segundoApellido"
          etiqueta="Segundo apellido"
          obligatorio={false}
          registro={register("segundoApellido", {
            validate: (v) =>
              !v || v.trim().length >= 2 || "Mínimo 2 caracteres.",
          })}
          error={errors.segundoApellido}
        />

        {/* Comprueba el formato del teléfono si se ingresó uno. */}
        <CampoTexto
          id="telefono"
          etiqueta="Teléfono"
          obligatorio={false}
          tipo="tel"
          registro={register("telefono", {
            validate: (v) =>
              !v ||
              /^[0-9+()\s-]{8,25}$/.test(v.trim()) ||
              "Teléfono inválido (8 a 25 caracteres).",
          })}
          error={errors.telefono}
        />
      </div>
      {/* Exige un correo con formato válido y comprueba su largo. */}
      <CampoTexto
        id="correo-registro"
        etiqueta="Correo electrónico"
        tipo="email"
        autoComplete="email"
        registro={register("correo", {
          required: "Ingresá tu correo.",
          maxLength: { value: 150, message: "Máximo 150 caracteres." },
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: "Ingresá un correo válido.",
          },
        })}
        error={errors.correo}
      />
      {/* Pide una contraseña que cumpla las reglas y compara la confirmación con el valor escrito. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoTexto
          id="password-registro"
          etiqueta="Contraseña"
          tipo="password"
          autoComplete="new-password"
          ayuda="Al menos 8 caracteres, una mayúscula, una minúscula y un número."
          registro={register("password", {
            required: "Ingresá una contraseña.",
            minLength: { value: 8, message: "Mínimo 8 caracteres." },
            maxLength: { value: 100, message: "Máximo 100 caracteres." },
            pattern: {
              value: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/,
              message: "Incluí mayúscula, minúscula y número.",
            },
          })}
          error={errors.password}
        />
        <CampoTexto
          id="confirmar-password"
          etiqueta="Confirmar contraseña"
          tipo="password"
          autoComplete="new-password"
          registro={register("confirmar", {
            required: "Confirmá la contraseña.",
            validate: (v) =>
              v === watch("password") || "Las contraseñas no coinciden.",
          })}
          error={errors.confirmar}
        />
      </div>
      {/* Muestra los errores del registro. */}
      <Aviso mensaje={error} />
      {/* Evita registrar varias veces al mismo tiempo. */}
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Registrando..." : "Crear cuenta"}
      </Button>
      <p className="text-center text-sm">
        {/* Enlace para volver al inicio de sesión. */}
        <Link to="/login" className="font-semibold underline">
          Volver a iniciar sesión
        </Link>
      </p>
    </form>
  </section>
  );
}
