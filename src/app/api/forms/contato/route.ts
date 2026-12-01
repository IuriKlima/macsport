import { z } from 'zod';
import { assuntosContato } from '@/lib/commercial-form-options';
import { camposFormulario, formatFormText, handleCommercialForm } from '@/lib/commercial-forms';
import { formProtectionFields } from '@/lib/form-protection';

export const runtime = 'nodejs';

const contatoSchema = z.strictObject({
  nome: camposFormulario.nome,
  empresa: camposFormulario.empresa.optional(),
  email: camposFormulario.email,
  telefone: camposFormulario.telefoneOpcional,
  assunto: z.custom<keyof typeof assuntosContato>((value) => (
    typeof value === 'string' && Object.hasOwn(assuntosContato, value)
  )),
  mensagem: camposFormulario.mensagem.min(1),
  ...formProtectionFields,
});

export async function POST(request: Request) {
  return handleCommercialForm(request, contatoSchema, ({ nome, empresa, email, telefone, assunto, mensagem }) => ({
    replyTo: email,
    subject: `Novo contato pelo site da Macsport - ${assuntosContato[assunto]}`,
    text: formatFormText({
      Nome: nome,
      'Empresa / Academia': empresa,
      'E-mail': email,
      'Telefone / WhatsApp': telefone,
      Assunto: assuntosContato[assunto],
      Mensagem: mensagem,
    }),
  }));
}
