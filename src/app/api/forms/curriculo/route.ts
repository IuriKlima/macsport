import { NextResponse } from 'next/server';
import { z } from 'zod';
import { formsDb, formsStorage } from '@/lib/firebase-forms';
import { FieldValue } from 'firebase-admin/firestore';
import { verifyTurnstile } from '@/lib/turnstile';
import { randomUUID } from 'node:crypto';
import { MAX_BODY, validPdf, readLimited, tokenId } from '@/lib/curriculo-validation.mjs';
export const runtime = 'nodejs';

const schema = z.object({
  nome: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(254),
  telefone: z.string().trim().min(8).max(40),
  linkedin: z.string().max(500).refine(v => !v || /^https:\/\/(?:[a-z0-9-]+\.)?linkedin\.com\/[^\s]+$/i.test(v)).optional(),
  mensagem: z.string().max(4000).optional(),
  token: z.string().min(1).max(2048),
}).strict();
const reply = (status: number, error?: string) => NextResponse.json(error ? { error } : { success: true }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  if (!/^multipart\/form-data;/i.test(request.headers.get('content-type') || '')) return reply(400, 'Formato inválido');
  if (Number(request.headers.get('content-length')) > MAX_BODY) return reply(413, 'Arquivo muito grande');
  let form: FormData;
  try { form = await readLimited(request); } catch (e) { return reply(e instanceof RangeError ? 413 : 400, 'Envio inválido'); }
  const entries = [...form.entries()];
  if (new Set(entries.map(([key]) => key)).size !== entries.length) return reply(400, 'Campos duplicados');
  const raw = Object.fromEntries(entries.filter(([key]) => key !== 'file'));
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return reply(400, 'Dados inválidos');
  const file = form.get('file');
  if (file !== null && typeof file === 'string') return reply(400, 'Arquivo inválido');
  const buffer = file ? Buffer.from(await file.arrayBuffer()) : null;
  if (file && buffer && !validPdf(file.name, file.type, buffer)) return reply(400, 'PDF inválido');
  if (!await verifyTurnstile(parsed.data.token, request, 'curriculo')) return reply(400, 'Verificação inválida');
  if (!formsDb || !formsStorage || !process.env.CURRICULOS_PRIVATE_BUCKET) return reply(503, 'Serviço indisponível');
  const { token, ...data } = parsed.data;
  const receipt = formsDb.collection('curriculo_tokens').doc(tokenId(token));
  try { await receipt.create({ expiresAt: new Date(Date.now() + 3600000) }); }
  catch { return reply(409, 'Verificação já utilizada ou indisponível'); }
  const bucket = formsStorage.bucket(process.env.CURRICULOS_PRIVATE_BUCKET);
  const path = buffer ? 'curriculos/' + randomUUID() + '.pdf' : '';
  const object = path ? bucket.file(path) : null;
  try {
    if (object && buffer) await object.save(buffer, {
      resumable: false,
      preconditionOpts: { ifGenerationMatch: 0 },
      metadata: { contentType: 'application/pdf', contentDisposition: 'attachment', cacheControl: 'private, no-store' },
    });
    await formsDb.collection('curriculos').add({ ...data, curriculo_url: '', curriculo_path: path, status: 'Novo', data: FieldValue.serverTimestamp() });
    return reply(200);
  } catch {
    if (object) await object.delete({ ignoreNotFound: true }).catch(() => {});
    return reply(500, 'Não foi possível salvar');
  }
}
