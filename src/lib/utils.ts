import { cn as mergeClasses, type ClassValue } from 'cn';

/**
 * Merges Tailwind class lists and resolves conflicting utilities.
 *
 * @param inputs - Class name values, arrays, or conditionals.
 * @returns Merged class name string.
 */
export function cn(...inputs: ClassValue[]): string {
	return mergeClasses(...inputs);
}
