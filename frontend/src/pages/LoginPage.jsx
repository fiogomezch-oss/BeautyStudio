import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../auth/useAuth";
import { Button } from "../components/ui/button";
import { Aviso } from "../components/ui/alert";
import CampoTexto from "../components/CampoTexto";

// Muestra la pantalla para iniciar sesión.
export function LoginPage() {
  // Obtiene la autenticación, controla la navegación y almacena los errores.
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");

  // Configura el formulario, sus validaciones y el estado de envío.
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  // Redirige a citas si el usuario ya inició sesión.
  if (isAuthenticated) {
    return <Navigate to="/citas" replace />;
  }

  // Envía las credenciales, inicia sesión y redirige al usuario.
  async function enviar(datos) {
    setError("");

    try {
      // Envía el correo sin espacios y en minúsculas junto con la contraseña.
      await login({
        correo: datos.correo.trim().toLowerCase(),
        password: datos.password,
      });

      // Vuelve a la página que se quería abrir o al listado de citas.
      const previousRoute = location.state?.from?.pathname;
      navigate(previousRoute || "/citas", { replace: true });
    } catch (err) {
      // Guarda el mensaje de error si falla el inicio de sesión.
      setError(err.message);
    }
  }

  // Renderiza el formulario de inicio de sesión.
  return (
    <section className="mx-auto max-w-lg">
      <h2 className="section-heading text-center">Iniciar sesión</h2>
      <p className="muted mb-5 text-center">
        Accedé a tu cuenta de Beauty Studio.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit(enviar)}
        className="space-y-5 rounded-xl bg-white p-6 shadow-sm"
      >
        {/* Muestra el aviso de registro si llegó desde esa pantalla. */}
        {location.state?.message && (
          <Aviso mensaje={location.state.message} tipo="exito" />
        )}

        {/* Campo de correo obligatorio con validación de formato. */}
        <CampoTexto
          id="correo"
          etiqueta="Correo electrónico"
          tipo="email"
          autoComplete="email"
          registro={register("correo", {
            required: "Ingresá tu correo.",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "El correo no es válido.",
            },
          })}
          error={errors.correo}
        />

        {/* Campo de contraseña obligatorio. */}
        <CampoTexto
          id="password"
          etiqueta="Contraseña"
          tipo="password"
          autoComplete="current-password"
          registro={register("password", {
            required: "Ingresá tu contraseña.",
          })}
          error={errors.password}
        />

        <Aviso mensaje={error} />

        {/* Deshabilita el botón mientras se procesa el inicio de sesión. */}
        <Button disabled={isSubmitting} type="submit" className="w-full">
          {isSubmitting ? "Ingresando..." : "Iniciar sesión"}
        </Button>

        <p className="text-center text-sm">
          ¿No tenés cuenta?{" "}
          <Link to="/registro" className="font-bold underline">
            Registrate como cliente
          </Link>
        </p>
      </form>
    </section>
  );
}
