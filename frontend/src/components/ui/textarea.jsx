import { cn } from '../../lib/utils';
export function Textarea({ className, ...props }) {
    return <textarea data-slot="textarea" className={cn('flex min-h-20 w-full rounded-md border border-[color:var(--studio-input-border)] bg-white px-3 py-2 text-sm text-[color:var(--studio-input-text)] shadow-xs outline-none focus-visible:border-[color:var(--studio-primary)] focus-visible:ring-2 focus-visible:ring-[color:var(--studio-rose)] disabled:opacity-50 aria-invalid:border-red-600', className)} {...props} />;
}
