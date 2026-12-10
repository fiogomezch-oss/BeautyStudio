import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Combina las clases y resuelve las que se contradicen en Tailwind.
export function cn(...inputs) { 
    return twMerge(clsx(inputs)); }
