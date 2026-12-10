import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth";
import { Aviso } from "../components/ui/alert";
import { Button } from "../components/ui/button";

// Protege las rutas que requieren una sesión iniciada.
export function ProtectedRoute({ children }) {
  // Obtiene la ruta actual y la información de autenticación.
  const location = useLocation();
  const { isAuthenticated, loading, token, restoreError, retryProfile } = useAuth();

  // Muestra un mensaje mientras se verifica la sesión.
  if (loading) {
    return (
      <p className="py-8 text-center" role="status">
        Verificando sesión...
      </p>
    );
  }

  // Comprueba si el usuario está autenticado.
  if (!isAuthenticated) {
    // Permite reintentar la verificación si ocurrió un error de conexión.
    if (token && restoreError) {
      return (
        <div className="mx-auto max-w-lg space-y-3 py-8">
          <Aviso mensaje={restoreError} />
          <Button type="button" onClick={retryProfile}>Reintentar</Button>
        </div>
      );
    }

    // Redirige al inicio de sesión si el usuario no está autenticado.
    // Guarda la ruta actual para volver a ella después de iniciar sesión.
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Permite acceder al contenido de la ruta protegida.
  return children || <Outlet />;
}
