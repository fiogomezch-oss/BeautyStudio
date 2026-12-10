import { useAuth } from "../auth/useAuth";
import { Card, CardContent } from "../components/ui/card";
import { nombreCompleto } from "../lib/formato";

// Muestra los datos de la cuenta que inició sesión.
export function PerfilPage() {
  //Obtiene la información del usuario desde el contexto.
  const { usuario } = useAuth();

  // Deja la pantalla sin contenido si aún no hay perfil.
  if (!usuario) return null;

  return (
    <section className="space-y-5">
      <h2 className="section-heading">Mi perfil</h2>
      <Card>
        <CardContent>
          <h3 className="mb-3 text-xl font-bold text-[color:var(--studio-primary)]">
            {nombreCompleto(usuario)}
          </h3>

          {/* Presenta el correo, el teléfono, el rol y el estado de la cuenta. */}
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="muted text-sm">Correo</dt>
              <dd>{usuario.correo}</dd>
            </div>
            <div>
              <dt className="muted text-sm">Teléfono</dt>
              <dd>{usuario.telefono || "No registrado"}</dd>
            </div>
            <div>
              <dt className="muted text-sm">Rol</dt>
              <dd>{usuario.rol?.nombre}</dd>
            </div>
            <div>
              <dt className="muted text-sm">Estado</dt>
              <dd>{usuario.activo ? "Activo" : "Inactivo"}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </section>
  );
}
