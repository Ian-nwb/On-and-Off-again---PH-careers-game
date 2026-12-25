/** That many letters fit next to each other on most phones. */
const FITS = 50;

/**
 * Tables with many columns are wider than a phone. They must not break, or nobody can read them.
 * You recognize them by gaps that stand at the same place in every row.
 */
export function isWideTable(text: string): boolean {
  return text.split(/\n\s*\n/).some((part) => {
    const rows = part.split('\n').filter((r) => r.trim());
    if (rows.length < 2 || !rows.some((r) => r.length > FITS)) return false;
    const short = Math.min(...rows.map((r) => r.length));
    let gaps = 0;
    for (let i = 1; i < short; i++) if (rows.every((r) => r[i] === ' ') && rows.some((r) => r[i - 1] !== ' ')) gaps++;
    return gaps >= 3;
  });
}
