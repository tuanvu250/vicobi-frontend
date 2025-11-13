/**
 * Format a number into a short form using compact notation (e.g. 1.2K, 3.4M)
 * @param value The number to format
 * @returns Formatted string using compact Vietnamese locale
 */
export function formatShort(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(value);
}
