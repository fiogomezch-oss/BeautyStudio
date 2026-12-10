import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./useAuth";

// Protege las rutas según los roles permitidos.
export function RoleRoute({ allowedRoles, children }) {
  // Toma del contexto la función que compara el rol con los permitidos.
  const { hasRole } = useAuth();

  // Redirige al usuario si no tiene el rol requerido.
  if (!hasRole(allowedRoles)) {
    return <Navigate to="/sin-permiso" replace />;
  }

  // Muestra el contenido si tiene permiso.
  return children || <Outlet />;
}
