export function Aviso({ mensaje, tipo = "error", className = "" }) {
    if (!mensaje) return null;
    const estilo = tipo === "error" ? "border-red-200 bg-red-50 text-red-800" : tipo === "exito" ? "border-green-200 bg-green-50 text-green-800" : "border-[color:var(--studio-rose)] bg-[color:var(--studio-rose-pale)] text-[color:var(--studio-primary)]";
    return <p role={tipo === "error" ? "alert" : "status"} className={`rounded-lg border p-3 text-sm ${estilo} ${className}`}>{mensaje}</p>;
}
