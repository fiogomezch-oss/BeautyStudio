import { cn } from '../../lib/utils';
export function Input({ className, type = 'text', ...props }) {
    return <input type={type} data-slot="input" className={cn('flex h-10 w-full min-w-0 rounded-md border border-[color:var(--studio-input-border)] bg-white px-3 py-2 text-sm text-[color:var(--studio-input-text)] shadow-xs transition-colors outline-none focus-visible:border-[color:var(--studio-primary)] focus-visible:ring-2 focus-visible:ring-[color:var(--studio-rose)] disabled:opacity-50 aria-invalid:border-red-600', className)} {...props} />;
}
