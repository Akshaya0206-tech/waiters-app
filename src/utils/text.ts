/** A Tamil letter together with the vowel signs written on it. */
const tamilLetter = /^[\u0B83-\u0BB9][\u0BBE-\u0BCD]*/;

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const tamil = tamilLetter.exec(parts[0]!);
  if (tamil) return tamil[0];
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}
