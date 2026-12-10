import { Input } from "./ui/input";
// Crea un campo de formulario con etiqueta, límites y validación.
export default function CampoTexto({
  id,
  etiqueta,
  registro,
  error,
  tipo = "text",
  min,
  max,
  ayuda,
  autoComplete,
  maxLength,
  obligatorio = true,
  disabled = false,
}) {
  return (
    <div className="space-y-1">
      {/* Marca con un asterisco los campos obligatorios. */}
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[color:var(--studio-primary)]"
      >
        {etiqueta}
        {obligatorio && " *"}
      </label>

      {/* Muestra el texto de ayuda si se proporciona. */}
      {ayuda && (
        <p id={`${id}-ayuda`} className="text-xs text-gray-600">
          {ayuda}
        </p>
      )}

      {/* Conecta el campo con React Hook Form y enlaza los avisos de ayuda y error. */}
      <Input
        id={id}
        type={tipo}
        min={min}
        max={max}
        maxLength={maxLength}
        autoComplete={autoComplete}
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
      />

      {/* Muestra el error de validación del campo. */}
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
