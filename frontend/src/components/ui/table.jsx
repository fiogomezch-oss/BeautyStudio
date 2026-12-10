import {cn} from '../../lib/utils';
export function Table({className,...props}){return <table data-slot="table" className={cn('w-full caption-bottom text-sm',className)} {...props}/>}
export function TableHeader({className,...props}){return <thead data-slot="table-header" className={cn('bg-[color:var(--studio-rose-light)]',className)} {...props}/>}
export function TableBody({className,...props}){return <tbody data-slot="table-body" className={cn('divide-y divide-[color:var(--studio-surface-border)]',className)} {...props}/>}
