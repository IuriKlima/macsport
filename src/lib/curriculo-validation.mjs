import { createHash } from 'node:crypto';
export const MAX_FILE = 4 * 1024 * 1024;
export const MAX_BODY = MAX_FILE + 64 * 1024;
export function validPdf(name, type, bytes) {
  return /\.pdf$/i.test(name) && type === 'application/pdf' &&
    bytes.length > 8 && bytes.length <= MAX_FILE &&
    /^%PDF-[12]\.\d/.test(bytes.subarray(0, 8).toString('ascii')) &&
    /%%EOF\s*$/.test(bytes.subarray(-1024).toString('latin1'));
}
export function tokenId(token) {
  return createHash('sha256').update(token).digest('hex');
}
export async function readLimited(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Missing body');
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY) { await reader.cancel(); throw new RangeError('Body too large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return new Response(new Blob(chunks), { headers: { 'content-type': request.headers.get('content-type') || '' } }).formData();
}
