import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";
const buttonVariants = cva("inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--studio-primary)] disabled:opacity-50", {
    variants: { variant: { default: "bg-[color:var(--studio-primary)] text-white hover:bg-[color:var(--studio-primary-hover)]", outline: "border border-[color:var(--studio-button-border)] bg-white text-[color:var(--studio-primary)] hover:bg-[color:var(--studio-rose-pale)]", secondary: "bg-[color:var(--studio-rose-light)] text-[color:var(--studio-primary)] hover:bg-[color:var(--studio-rose)]", destructive: "bg-[color:var(--studio-danger)] text-white hover:bg-[color:var(--studio-danger-hover)]", ghost: "text-[color:var(--studio-primary)] hover:bg-[color:var(--studio-rose-light)]" }, size: { default: "min-h-10 px-4 py-2", sm: "min-h-9 px-3", lg: "min-h-11 px-6", icon: "h-10 w-10" } }, defaultVariants: { variant: "default", size: "default" }
});
export function Button({ className, variant, size, asChild = false, ...props }) {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
