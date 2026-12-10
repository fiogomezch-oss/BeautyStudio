import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";

// Muestra el aviso que recibe el usuario cuando su rol no tiene acceso.
export function UnauthorizedPage() {
  return (
    <section className="mx-auto max-w-xl rounded-xl bg-white p-8 text-center shadow-sm">
      <h2 className="section-heading">Acceso no permitido</h2>
      <p className="muted mt-3">
        Tu rol no tiene permiso para ingresar a esta sección.
      </p>
      {/* Ofrece un enlace para volver al inicio. */}
      <Link to="/" className="mt-6 inline-block">
        <Button type="button">Volver al inicio</Button>
      </Link>
    </section>
  );
}
