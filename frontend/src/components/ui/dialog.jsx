import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";
export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogTitle = Primitive.Title;
export const DialogDescription = Primitive.Description;
export function DialogContent({ children, className, ...props }) {
    return <Primitive.Portal><Primitive.Overlay className="fixed inset-0 z-40 bg-black/55" /><Primitive.Content className={cn("fixed left-1/2 top-1/2 z-50 w-[min(96vw,680px)] max-h-[90vh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-[#FCF9F6] p-5 shadow-2xl", className)} {...props}>
        {children}<Primitive.Close aria-label="Cerrar ventana" className="absolute right-3 top-3 rounded-md p-2 text-[color:var(--studio-primary)] hover:bg-[color:var(--studio-rose-light)]"><X size={18} /></Primitive.Close></Primitive.Content></Primitive.Portal>;
}
