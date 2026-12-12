import type { Paise } from '@/types';

/** Groups digits the Indian way: 1234567 -> 12,34,567. */
function groupIndian(digits: string): string {
  if (digits.length <= 3) return digits;
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${head},${digits.slice(-3)}`;
}

/** Formats integer paise as rupees. Paise are shown only when non-zero. */
export function formatMoney(paise: Paise): string {
  const value = Math.abs(Math.round(paise));
  const remainder = value % 100;
  const rupees = groupIndian(String((value - remainder) / 100));
  const decimals = remainder === 0 ? '' : `.${String(remainder).padStart(2, '0')}`;
  return `${paise < 0 ? '-' : ''}₹${rupees}${decimals}`;
}

export function rupees(amount: number): Paise {
  return Math.round(amount * 100);
}
