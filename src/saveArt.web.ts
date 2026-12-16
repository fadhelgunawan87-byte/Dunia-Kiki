// Web build (used for testing in a browser): download the drawing as an SVG file.
export async function saveArt(view: unknown): Promise<boolean> {
  const svg = (view as HTMLElement | null)?.querySelector?.('svg');
  if (!svg) return false;
  const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `dunia-kiki-${Date.now()}.svg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return true;
}
