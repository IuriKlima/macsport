import test from 'node:test';
import assert from 'node:assert/strict';
import { validPdf, MAX_FILE, MAX_BODY, readLimited, tokenId } from '../src/lib/curriculo-validation.mjs';
const pdf = Buffer.from('%PDF-1.7\n%%EOF');
test('PDF signature, MIME, extension and limit', () => {
  assert.equal(validPdf('cv.PDF','application/pdf',pdf),true);
  assert.equal(validPdf('cv.exe','application/pdf',pdf),false);
  assert.equal(validPdf('cv.pdf','text/html',pdf),false);
  assert.equal(validPdf('cv.pdf','application/pdf',Buffer.from('fake')),false);
  assert.equal(validPdf('cv.pdf','application/pdf',Buffer.alloc(MAX_FILE+1)),false);
  assert.equal(validPdf('cv.pdf','application/pdf',Buffer.from('%PDF-1.7')),false);
});
test('token hash is stable and not raw token', () => {
  assert.equal(tokenId('abc'),tokenId('abc'));
  assert.notEqual(tokenId('abc'),tokenId('abcd'));
  assert.equal(tokenId('abc').length,64);
});
test('multipart parses without content-length', async () => {
  const f = new FormData(); f.append('token','test');
  const req = new Request('https://example.test',{method:'POST',body:f});
  assert.equal((await readLimited(req)).get('token'),'test');
});
test('body limit enforced without content-length', async () => {
  const req = new Request('https://example.test',{method:'POST',body:new Uint8Array(MAX_BODY+1)});
  await assert.rejects(readLimited(req),RangeError);
});
