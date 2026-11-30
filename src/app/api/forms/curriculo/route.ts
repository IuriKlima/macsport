import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { verifyTurnstile } from '@/lib/turnstile';

export const runtime = 'nodejs';

const maxFileSize = 5 * 1024 * 1024;
const maxRequestSize = maxFileSize + 64 * 1024;
const headers = { 'Cache-Control': 'no-store' };
const invalidFields = 'Confira os dados da candidatura e tente novamente.';
const fileTooLarge = 'O currículo deve ter até 5 MB.';
const deliveryFailed = 'Houve um erro no envio por e-mail. Tente novamente mais tarde.';

const curriculoSchema = z.object({
  nome: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(254),
  telefone: z.string().trim().min(1).max(80),
  linkedin: z.string().trim().max(1000).optional(),
  mensagem: z.string().trim().max(8000).optional(),
  token: z.string().min(1).max(2048),
}).strict();

const smtpSchema = z.object({
  SMTP_HOST: z.string().trim().min(1),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  SMTP_FROM: z.email(),
  CURRICULOS_EMAIL_DESTINO: z.email().default('contato@macsport.com.br'),
});

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers });
}

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length')) > maxRequestSize) {
    return errorResponse(fileTooLarge, 413);
  }
  if (!request.body) {
    return errorResponse(invalidFields, 400);
  }

  let bytesRead = 0;
  const body = request.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      bytesRead += chunk.byteLength;
      if (bytesRead > maxRequestSize) {
        controller.error(new Error('Limite do formulário excedido.'));
        return;
      }
      controller.enqueue(chunk);
    },
  }));

  let formData: FormData;
  try {
    formData = await new Response(body, { headers: request.headers }).formData();
  } catch {
    if (bytesRead > maxRequestSize) {
      return errorResponse(fileTooLarge, 413);
    }
    return errorResponse(invalidFields, 400);
  }

  const { file, ...fields } = Object.fromEntries(formData);
  const parsed = curriculoSchema.safeParse(fields);
  if (!parsed.success) {
    return errorResponse(invalidFields, 400);
  }

  if (file !== undefined) {
    if (!(file instanceof File) || file.size === 0 || !/\.(pdf|docx?)$/i.test(file.name)) {
      return errorResponse('Selecione um currículo em PDF ou Word.', 400);
    }
    if (file.size > maxFileSize) {
      return errorResponse(fileTooLarge, 413);
    }
  }

  const { nome, email, telefone, linkedin, mensagem, token } = parsed.data;
  if (!(await verifyTurnstile(token, request))) {
    return errorResponse('A verificação de segurança falhou. Tente novamente.', 400);
  }

  const smtp = smtpSchema.safeParse(process.env);
  if (!smtp.success) {
    console.error('Configuração SMTP inválida para envio de currículos.', smtp.error.issues.map(issue => issue.path[0]));
    return errorResponse('O envio de currículos está temporariamente indisponível.', 503);
  }

  try {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, CURRICULOS_EMAIL_DESTINO } = smtp.data;
    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      requireTLS: SMTP_PORT !== 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    const text = [
      'Nome\n' + nome,
      'E-mail\n' + email,
      'Telefone / WhatsApp\n' + telefone,
      ...(linkedin ? ['LinkedIn\n' + linkedin] : []),
      ...(mensagem ? ['Mensagem\n' + mensagem] : []),
    ].join('\n\n');

    const result = await transport.sendMail({
      from: SMTP_FROM,
      to: CURRICULOS_EMAIL_DESTINO,
      replyTo: email,
      subject: 'Nova candidatura pelo site da Macsport',
      text,
      attachments: file ? [{ filename: file.name, content: Buffer.from(await file.arrayBuffer()) }] : [],
    });
    if (result.accepted.length === 0) {
      return errorResponse(deliveryFailed, 502);
    }

    return NextResponse.json({ success: true }, { headers });
  } catch (error) {
    const code = error instanceof Error && 'code' in error ? error.code : 'UNKNOWN';
    console.error('Falha no envio de currículo por SMTP.', code);
    return errorResponse(deliveryFailed, 502);
  }
}
