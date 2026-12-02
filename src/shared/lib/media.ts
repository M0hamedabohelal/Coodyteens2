/**
 * Returns true when a PDF URL points to either an external HTTP(S) resource
 * or an authorized local material route served under `/materials/`.
 */
export function isValidPdfUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    (trimmed.startsWith('/materials/') && trimmed.length > '/materials/'.length)
  );
}
