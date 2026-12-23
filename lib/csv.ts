/**
 * A file that Excel, Numbers and Google Sheets open correctly. Text that a
 * spreadsheet would run as a formula gets an apostrophe in front: visitors
 * wrote it, not the owner.
 */
export function csv(head: string[], rows: (string | null | undefined)[][]): string {
  const cell = (value: string | null | undefined) => {
    const text = value ?? "";
    const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  return "\uFEFF" + [head, ...rows].map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
