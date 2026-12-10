import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { nombreCompleto } from "../lib/formato";

// Define los enlaces y quién puede verlos en el menú.
const enlaces = [
  { ruta: "/", titulo: "Inicio" },
  { ruta: "/servicios", titulo: "Servicios" },
  { ruta: "/adicionales", titulo: "Adicionales" },
  {
    ruta: "/empleados",
    titulo: "Empleados",
    roles: ["Administrador", "Empleado"],
  },
  { ruta: "/horarios", titulo: "Horarios" },
  {
    ruta: "/restricciones",
    titulo: "Restricciones",
    roles: ["Administrador", "Empleado"],
  },
  {
    ruta: "/disponibilidad",
    titulo: "Disponibilidad",
    roles: ["Administrador", "Empleado", "Cliente"],
    autenticado: true,
  },
  {
    ruta: "/citas",
    titulo: "Citas",
    roles: ["Administrador", "Empleado", "Cliente"],
    autenticado: true,
  },
  {
    ruta: "/agenda-diaria",
    titulo: "Agenda diaria",
    roles: ["Administrador"],
    autenticado: true,
  },
  {
    ruta: "/perfil",
    titulo: "Mi perfil",
    roles: ["Administrador", "Empleado", "Cliente"],
    autenticado: true,
  },
  { ruta: "/login", titulo: "Iniciar sesión", soloInvitado: true },
];

// Forma las iniciales con las primeras dos palabras del nombre.
function iniciales(nombre) {
  return (
    nombre
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte.charAt(0).toUpperCase())
      .join("") || "U"
  );
}

// Muestra la navegación y las opciones de la cuenta.
export function Navbar() {
  // Lee los datos de sesión y la función que permite cerrarla.
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  // Abre el menú móvil para la ruta actual usando su clave.
  const { key } = useLocation();
  const [ubicacionMenu, setUbicacionMenu] = useState(null);
  const menuAbierto = ubicacionMenu === key;
  const rol = user?.rol?.nombre;
  const nombre = nombreCompleto(user);

  // Filtra los enlaces según el rol y si la sesión está iniciada.
  const visibles = enlaces.filter((enlace) => {
    if (enlace.soloInvitado && isAuthenticated) return false;
    if (enlace.autenticado && !isAuthenticated) return false;
    if (enlace.roles && !enlace.roles.includes(rol)) return false;
    return true;
  });

  // Cierra el menú y la sesión y vuelve a la página de inicio.
  function cerrarSesion() {
    setUbicacionMenu(null);
    logout();
    navigate("/", { replace: true });
  }

  return (
    <nav
      aria-label="Navegación principal"
      className="flex items-center justify-end"
    >
      {/* Abre o cierra el menú en pantallas pequeñas. */}
      <button
        type="button"
        aria-expanded={menuAbierto}
        aria-controls="opciones-navegacion"
        onClick={() => setUbicacionMenu(menuAbierto ? null : key)}
        className="flex min-h-10 items-center gap-2 rounded-lg border border-[color:var(--studio-surface-border)] px-3 text-sm font-semibold text-[color:var(--studio-primary)] hover:bg-[color:var(--studio-rose-pale)] lg:hidden"
      >
        {menuAbierto ? (
          <X size={18} aria-hidden="true" />
        ) : (
          <Menu size={18} aria-hidden="true" />
        )}
        Menú
      </button>
      <div
        id="opciones-navegacion"
        className={`${menuAbierto ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto border-b border-[color:var(--studio-surface-border)] bg-[color:var(--studio-background)] p-3 shadow-lg lg:static lg:flex lg:max-h-none lg:flex-row lg:items-center lg:gap-0 lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none xl:gap-1`}
      >
        {/* Crea los enlaces visibles y resalta el de la página actual. */}
        {visibles.map((enlace) => (
          <NavLink
            key={enlace.ruta}
            to={enlace.ruta}
            end={enlace.ruta === "/"}
            onClick={() => setUbicacionMenu(null)}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors lg:px-1 lg:py-2 lg:text-[13px] xl:px-2 ${
                isActive
                  ? "bg-[color:var(--studio-primary)] text-white"
                  : "text-[color:var(--studio-text)] hover:bg-[color:var(--studio-rose-pale)]"
              }`
            }
          >
            {enlace.ruta === "/citas" && rol === "Cliente"
              ? "Mis citas"
              : enlace.titulo}
          </NavLink>
        ))}

        {/* Muestra los datos de la cuenta y el botón para cerrar sesión. */}
        {isAuthenticated && (
          <details className="relative mt-1 border-t border-[color:var(--studio-surface-border)] pt-1 lg:mt-0 lg:ml-1 lg:border-0 lg:pt-0">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-[color:var(--studio-text)] hover:bg-[color:var(--studio-rose-pale)]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[color:var(--studio-primary)] text-xs font-bold text-white">
                {iniciales(nombre)}
              </span>
              <span className="lg:sr-only xl:not-sr-only xl:max-w-28 xl:truncate">
                {nombre}
              </span>
              <span aria-hidden="true">⌄</span>
            </summary>

            <div className="z-50 mt-1 rounded-xl border border-[color:var(--studio-surface-border)] bg-white p-3 text-sm lg:absolute lg:right-0 lg:mt-2 lg:w-64 lg:shadow-xl">
              <p className="font-bold text-[color:var(--studio-primary)]">
                {nombre}
              </p>
              <p className="mt-1 text-xs text-gray-600">{user.correo}</p>
              <p className="mt-1 text-xs text-gray-600">Rol: {rol}</p>
              <button
                type="button"
                onClick={cerrarSesion}
                className="mt-3 w-full rounded-lg border border-[color:var(--studio-account-border)] px-3 py-2 text-left font-semibold text-[color:var(--studio-text)] hover:bg-[color:var(--studio-background)]"
              >
                Cerrar sesión
              </button>
            </div>
          </details>
        )}
      </div>
    </nav>
  );
}
