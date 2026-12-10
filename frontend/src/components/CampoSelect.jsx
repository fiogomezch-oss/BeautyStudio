// Crea un selector que se puede usar en distintos formularios.
export default function CampoSelect({
  id,
  etiqueta,
  registro,
  error,
  opciones = [],
  placeholder = "Seleccioná una opción",
  obligatorio = true,
  disabled = false,
  ayuda,
}) {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[color:var(--studio-primary)]"
      >
        {etiqueta}
        {obligatorio && " *"}
      </label>

      {/* Muestra la ayuda si el formulario envía un texto. */}
      {ayuda && (
        <p id={`${id}-ayuda`} className="text-xs text-gray-600">
          {ayuda}
        </p>
      )}

      {/* Conecta el selector con React Hook Form y con sus mensajes de ayuda y error. */}
      <select
        id={id}
        defaultValue=""
        disabled={disabled}
        {...registro}
        aria-required={obligatorio}
        aria-invalid={Boolean(error)}
        aria-describedby={
          [ayuda && `${id}-ayuda`, error && `${id}-error`]
            .filter(Boolean)
            .join(" ") || undefined
        }
        className="w-full rounded-md border border-[color:var(--studio-field-border)] bg-white px-3 py-2 text-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--studio-primary)]"
      >
        <option value="">{placeholder}</option>

        {/* Crea una opción por cada elemento y guarda su ID como texto. */}
        {opciones.map((opcion) => (
          <option key={opcion.id} value={String(opcion.id)}>
            {opcion.nombre}
          </option>
        ))}
      </select>

      {/* Muestra la alerta de validación del campo. */}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm font-semibold text-red-700"
        >
          {error.message}
        </p>
      )}
    </div>
  );
}
