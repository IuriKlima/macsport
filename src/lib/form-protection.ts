import { isIP } from 'node:net';
import { z } from 'zod';

const formProtectionSchema = z.object({
  website: z.string().trim().max(512).optional(),
  // Aceita submissões de páginas abertas antes da atualização.
  token: z.string().max(2048).optional(),
});

export const formProtectionFields = formProtectionSchema.shape;
export type FormProtectionFields = z.infer<typeof formProtectionSchema>;

const windowMs = 60_000;
const maxPerIp = 8;
const maxTotal = 60;
const attemptsByIp = new Map<string, number>();
let windowEndsAt = 0;
let totalAttempts = 0;

export function limitFormSubmissions(request: Request) {
  const now = Date.now();
  if (now >= windowEndsAt) {
    attemptsByIp.clear();
    windowEndsAt = now + windowMs;
    totalAttempts = 0;
  }

  // O proxy do EasyPanel acrescenta o IP da conexão ao final do cabeçalho.
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',').at(-1)?.trim() ?? '';
  const attempts = attemptsByIp.get(ip) ?? 0;

  if (totalAttempts >= maxTotal || attempts >= maxPerIp) {
    return Response.json(
      { error: 'Muitas tentativas de envio. Aguarde um minuto e tente novamente.' },
      {
        status: 429,
        headers: {
          'Cache-Control': 'no-store',
          'Retry-After': String(Math.ceil((windowEndsAt - now) / 1000)),
        },
      },
    );
  }

  if (isIP(ip)) attemptsByIp.set(ip, attempts + 1);
  totalAttempts++;
  return null;
}
