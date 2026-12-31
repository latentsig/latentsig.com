export function splitNumberedLabel(label: string): { text: string; num?: string } {
  const match = label.trim().match(/^#?0*(\d{1,2})\s+(.+)$/);
  if (!match) {
    return { text: label };
  }
  const n = Number(match[1]);
  if (n < 1 || n > 20) {
    return { text: label };
  }
  return {
    num: String(n),
    text: match[2],
  };
}
