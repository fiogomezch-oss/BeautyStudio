import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { RoleRoute } from "./auth/RoleRoute";
import { MainLayout } from "./layouts/MainLayout";
import { InicioPage } from "./pages/InicioPage";
import { ServiciosPage } from "./pages/ServiciosPage";
import { AdicionalesPage } from "./pages/AdicionalesPage";
import { EmpleadosPage } from "./pages/EmpleadosPage";
import { HorariosPage } from "./pages/HorariosPage";
import { RestriccionesPage } from "./pages/RestriccionesPage";
import { LoginPage } from "./pages/LoginPage";
import { RegistroPage } from "./pages/RegistroPage";
import { PerfilPage } from "./pages/PerfilPage";
import { CitasPage } from "./pages/CitasPage";
import { AgendaDiariaPage } from "./pages/AgendaDiariaPage";
import { DisponibilidadPage } from "./pages/DisponibilidadPage";
import { UnauthorizedPage } from "./pages/UnauthorizedPage";

// Muestra un aviso si la dirección no existe.
function NoEncontrada() {
  return (
    <section className="rounded-xl bg-white p-8 text-center">
      <h2 className="section-heading">Página no encontrada</h2>
      <p className="mt-3">La página que buscás no existe.</p>
    </section>
  );
}

// Define las páginas y los permisos de cada ruta.
export default function App() {
  return (
    <Routes>
      {/* Usa el mismo encabezado y pie de página en todas las rutas. */}
      <Route element={<MainLayout />}>
        <Route index element={<InicioPage />} />

        {/* Deja el catálogo y los horarios abiertos y usa el ID para mostrar un detalle. */}
        <Route path="servicios" element={<ServiciosPage />} />
        <Route path="servicios/:id" element={<ServiciosPage />} />
        <Route path="adicionales" element={<AdicionalesPage />} />
        <Route path="adicionales/:id" element={<AdicionalesPage />} />
        <Route path="horarios" element={<HorariosPage />} />
        <Route path="horarios/:id" element={<HorariosPage />} />

        {/* Agrupa las páginas de acceso, registro y falta de permisos. */}
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegistroPage />} />
        <Route path="sin-permiso" element={<UnauthorizedPage />} />
        <Route
          path="unauthorized"
          element={<Navigate to="/sin-permiso" replace />}
        />

        {/*Este bloque contiene páginas que requieren haber iniciado sesión*/}
        <Route element={<ProtectedRoute />}>
          <Route path="perfil" element={<PerfilPage />} />
          <Route path="citas" element={<CitasPage />} />
          <Route path="citas/:id" element={<CitasPage />} />
          <Route path="disponibilidad" element={<DisponibilidadPage />} />


          {/* Permite que administradores y empleados consulten el personal y las restricciones. */}
          <Route element={<RoleRoute allowedRoles={["Administrador", "Empleado"]} />}>
            <Route path="empleados" element={<EmpleadosPage />} />
            <Route path="empleados/:id" element={<EmpleadosPage />} />
            <Route path="restricciones" element={<RestriccionesPage />} />
            <Route path="restricciones/:id" element={<RestriccionesPage />} />
          </Route>

        {/* Este bloque permite que únicamente el administrador pueda acceder a la agenda diaria.*/}
          <Route element={<RoleRoute allowedRoles={["Administrador"]} />}>
            <Route path="agenda-diaria" element={<AgendaDiariaPage />} />
          </Route>
        </Route>

      {/* Si el usuario escribe una dirección que no existe, se muestra la página no encontrada.*/}
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}
