import { cn } from "../../lib/utils";
export function Card({ className, ...props }) { return <div className={cn("rounded-xl border border-[color:var(--studio-surface-border)] bg-white shadow-sm",className)} {...props}/>; }
export function CardHeader({ className, ...props }) { return <div className={cn("p-5 pb-2",className)} {...props}/>; }
export function CardContent({ className, ...props }) { return <div className={cn("p-5",className)} {...props}/>; }
