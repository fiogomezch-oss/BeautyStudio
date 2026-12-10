import { Link, Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

// Arma la estructura que comparten las páginas.
export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Muestra el enlace de inicio y el menú principal. */}
      <header className="relative z-20 border-b border-[color:var(--studio-surface-border)] bg-[color:var(--studio-background)]">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="shrink-0 rounded-sm font-serif text-2xl leading-none font-bold text-[color:var(--studio-primary)] lg:text-xl xl:text-2xl">
            Beauty Studio
          </Link>
          <Navbar />
        </div>
      </header>
      {/* Inserta el contenido de la ruta actual debajo del encabezado. */}
      <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      {/* Muestra el pie de página después del contenido. */}
      <Footer />
    </div>
  );
}
