import { z } from 'zod';
import { limitesFormulario } from '@/lib/commercial-form-options';
import { camposFormulario, formatFormText, handleCommercialForm } from '@/lib/commercial-forms';
import { formProtectionFields } from '@/lib/form-protection';

export const runtime = 'nodejs';

const revendaSchema = z.strictObject({
  nome: camposFormulario.nome,
  email: camposFormulario.email,
  telefone: camposFormulario.telefone,
  empresa: camposFormulario.empresa.min(1),
  cnpj: z.string().trim().max(limitesFormulario.cnpj)
    .regex(/^(?:[a-z0-9]{12}\d{2}|[a-z0-9]{2}\.[a-z0-9]{3}\.[a-z0-9]{3}\/[a-z0-9]{4}-\d{2})$/i),
  cidade: camposFormulario.cidade,
  estado: camposFormulario.estado,
  mensagem: camposFormulario.mensagem.optional(),
  ...formProtectionFields,
});

export async function POST(request: Request) {
  return handleCommercialForm(request, revendaSchema, (fields) => ({
    replyTo: fields.email,
    subject: 'Nova solicitação de revenda pelo site da Macsport',
    text: formatFormText({
      Nome: fields.nome,
      'E-mail profissional': fields.email,
      'Telefone / WhatsApp': fields.telefone,
      Empresa: fields.empresa,
      CNPJ: fields.cnpj,
      'Cidade principal de atuação': `${fields.cidade} - ${fields.estado}`,
      Mensagem: fields.mensagem,
    }),
    lead: { collection: 'revendas_leads', fields },
  }));
}
