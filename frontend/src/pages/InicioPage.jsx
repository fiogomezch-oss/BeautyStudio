import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import portada from "../assets/beauty-studio-portada.webp";
import { Button } from "../components/ui/button";

// Presenta Beauty Studio y da acceso al catálogo de servicios.
export function InicioPage() {
  return (
    <div id="inicio" className="space-y-6 sm:space-y-8">
      <section
        aria-labelledby="titulo-inicio"
        className="relative isolate flex min-h-[33rem] items-end overflow-hidden rounded-2xl bg-[color:var(--studio-primary-hover)] sm:min-h-[25rem] sm:items-center lg:min-h-[29rem]"
      >
        {/* Carga primero la imagen de portada. */}
        <img
          src={portada}
          alt=""
          width={1942}
          height={809}
          fetchPriority="high"
          className="absolute inset-x-0 top-0 -z-20 h-3/4 w-full object-cover object-[70%_center] sm:h-full sm:object-[65%_center]"
        />
        {/* Coloca un fondo degradado para que el texto se lea sobre la imagen. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-t from-[color:var(--studio-primary-hover)] from-15% via-[color:var(--studio-primary-hover)]/85 via-40% to-transparent to-78% sm:bg-linear-to-r sm:from-[color:var(--studio-primary-hover)]/95 sm:from-0% sm:via-[color:var(--studio-primary-hover)]/70 sm:via-35% sm:to-75%"
        />

        <div className="w-full max-w-xl px-6 pt-52 pb-8 text-[color:var(--studio-background)] sm:px-12 sm:py-14 lg:px-16">
          <h1
            id="titulo-inicio"
            className="font-serif text-[clamp(2.8rem,7vw,5.75rem)] leading-[0.94] font-medium tracking-tight"
          >
            Beauty Studio
          </h1>
          <p className="mt-4 font-serif text-xl leading-snug text-[color:var(--studio-rose-light)] sm:text-2xl">
            Tu belleza, nuestro cuidado.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed sm:text-base">
            Cuidamos tus uñas, pestañas y cejas con servicios pensados para vos.
          </p>
          {/* Lleva al catálogo de servicios. */}
          <Button
            asChild
            className="mt-7 min-h-11 gap-2 bg-[color:var(--studio-background)] px-4 text-[color:var(--studio-primary-hover)] hover:bg-[color:var(--studio-rose-light)] focus-visible:outline-white sm:px-5"
          >
            <Link to="/servicios">
              Conocer nuestros servicios
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Presenta las tres áreas de atención del salón. */}
      <section
        aria-label="Uñas, pestañas y cejas"
        className="grid gap-3 sm:grid-cols-3 sm:gap-4"
      >
        <article className="rounded-xl border border-[color:var(--studio-surface-border)] bg-white p-5 sm:p-6">
          <h2 className="font-serif text-xl font-bold text-[color:var(--studio-primary)]">
            Uñas
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            Cuidamos tus manos y uñas con diferentes estilos, diseños y
            tratamientos.
          </p>
        </article>
        <article className="rounded-xl border border-[color:var(--studio-surface-border)] bg-white p-5 sm:p-6">
          <h2 className="font-serif text-xl font-bold text-[color:var(--studio-primary)]">
            Pestañas
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            Realzamos tu mirada con tratamientos para tus pestañas.
          </p>
        </article>
        <article className="rounded-xl border border-[color:var(--studio-surface-border)] bg-white p-5 sm:p-6">
          <h2 className="font-serif text-xl font-bold text-[color:var(--studio-primary)]">
            Cejas
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            Damos forma y definición a tus cejas para resaltar tu expresión.
          </p>
        </article>
      </section>
    </div>
  );
}
