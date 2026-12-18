import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


export function toUpper(value: string | null | undefined): string | null {
  if (!value) return null;
  return value.trim().toUpperCase();
}