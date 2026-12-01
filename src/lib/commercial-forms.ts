import { after } from 'next/server';
import { z } from 'zod';
import { estadosBrasil, limitesFormulario } from '@/lib/commercial-form-options';
import { getFormSmtpSettings, sendFormMail } from '@/lib/form-mail';
import { limitFormSubmissions, type FormProtectionFields } from '@/lib/form-protection';

const maxRequestSize = 500 * 1024;
const headers = { 'Cache-Control': 'no-store' };
const invalidFields = 'Confira os dados do formulário e tente novamente.';
const tooLarge = 'O formulário excede o tamanho permitido.';
const deliveryFailed = 'Houve um erro no envio por e-mail. Tente novamente mais tarde.';

const telefone = z.string().trim().max(limitesFormulario.telefone).refine((value) => (
  /^\+?[\d(). -]+$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, ''))
));

export const camposFormulario = {
  nome: z.string().trim().min(1).max(limitesFormulario.nome),
  email: z.string().trim().max(limitesFormulario.email).pipe(z.email()),
  telefone,
  telefoneOpcional: z.union([telefone, z.string().trim().length(0)]).optional(),
  empresa: z.string().trim().max(limitesFormulario.empresa),
  cidade: z.string().trim().min(1).max(limitesFormulario.cidade),
  estado: z.string().trim().toUpperCase().pipe(z.enum(estadosBrasil)),
  mensagem: z.string().trim().max(limitesFormulario.mensagem),
};

type Lead = {
  collection: 'revendas_leads' | 'orcamentos';
  fields: Record<string, unknown>;
};

type CommercialSubmission = {
  subject: string;
  text: string;
  replyTo: string;
  lead?: Lead;
};

export function formatFormText(fields: Record<string, string | undefined>) {
  return Object.entries(fields)
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}\n${value}`)
    .join('\n\n');
}

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status, headers });
}

async function saveLead({ collection, fields }: Lead) {
  try {
    const { formsDb } = await import('@/lib/firebase-forms');
    if (!formsDb) return;

    const { FieldValue } = await import('firebase-admin/firestore');
    await formsDb.collection(collection).add({
      ...fields,
      status: 'Novo',
      data: FieldValue.serverTimestamp(),
    });
  } catch {
    console.error('Falha ao registrar lead no painel.', collection);
  }
}

export async function handleCommercialForm<T extends FormProtectionFields>(
  request: Request,
  schema: z.ZodType<T>,
  prepare: (fields: Omit<T, keyof FormProtectionFields>) => CommercialSubmission,
) {
  if (Number(request.headers.get('content-length')) > maxRequestSize) {
    return errorResponse(tooLarge, 413);
  }
  if (!request.body) return errorResponse(invalidFields, 400);

  let bytesRead = 0;
  const body = request.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      bytesRead += chunk.byteLength;
      if (bytesRead > maxRequestSize) {
        controller.error(new Error(tooLarge));
        return;
      }
      controller.enqueue(chunk);
    },
  }));

  let fields: unknown;
  try {
    fields = await new Response(body).json();
  } catch {
    return bytesRead > maxRequestSize ? errorResponse(tooLarge, 413) : errorResponse(invalidFields, 400);
  }

  const parsed = schema.safeParse(fields);
  if (!parsed.success || parsed.data.website) return errorResponse(invalidFields, 400);

  const smtp = getFormSmtpSettings('COMERCIAL_EMAIL_DESTINO');
  if (!smtp) return errorResponse('O envio está temporariamente indisponível.', 503);

  const rateLimit = limitFormSubmissions(request);
  if (rateLimit) return rateLimit;

  const validatedFields = { ...parsed.data };
  delete validatedFields.website;
  delete validatedFields.token;
  const { lead, ...mail } = prepare(validatedFields);
  try {
    if (!(await sendFormMail(smtp, mail))) return errorResponse(deliveryFailed, 502);
  } catch {
    console.error('Falha no envio de formulário comercial por SMTP.');
    return errorResponse(deliveryFailed, 502);
  }

  if (lead) after(() => saveLead(lead));
  return Response.json({ success: true }, { headers });
}
