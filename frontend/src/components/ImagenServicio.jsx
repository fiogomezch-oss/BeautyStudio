import { urlImagenServicio } from "../services/serviciosService";
// Carga la imagen por su nombre o muestra un aviso si el servicio no tiene imagen.
export default function ImagenServicio({
  nombre,
  alt = "Imagen del servicio",
  className = "",
}) {
  return nombre ? (
    <img
      src={urlImagenServicio(nombre)}
      alt={alt}
      className={`w-full rounded-lg object-cover ${className}`}
    />
  ) : (
    <div
      role="img"
      aria-label="Este servicio no tiene imagen"
      className={`flex items-center justify-center rounded-lg bg-[color:var(--studio-rose-light)] text-sm font-semibold text-[color:var(--studio-primary)] ${className}`}
    >
      Sin imagen
    </div>
  );
}
