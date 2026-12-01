import { z } from 'zod';
import { etapasOrcamento, perfisOrcamento } from '@/lib/commercial-form-options';
import { camposFormulario, formatFormText, handleCommercialForm } from '@/lib/commercial-forms';
import { formProtectionFields } from '@/lib/form-protection';

export const runtime = 'nodejs';

const itemSchema = z.object({
  id: z.string().trim().min(1).max(200),
  name: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(160),
  quantity: z.int().positive(),
});

const orcamentoSchema = z.strictObject({
  cliente: z.strictObject({
    nome: camposFormulario.nome,
    telefone: camposFormulario.telefone,
    email: camposFormulario.email,
    perfil: z.enum(perfisOrcamento),
    cidade: camposFormulario.cidade,
    estado: camposFormulario.estado,
    etapa: z.enum(etapasOrcamento),
    mensagem: camposFormulario.mensagem.optional(),
  }),
  itens: z.array(itemSchema),
  ...formProtectionFields,
});

export async function POST(request: Request) {
  return handleCommercialForm(request, orcamentoSchema, ({ cliente, itens }) => ({
    replyTo: cliente.email,
    subject: 'Nova solicitação de orçamento pelo site da Macsport',
    text: formatFormText({
      Nome: cliente.nome,
      'E-mail': cliente.email,
      'Telefone / WhatsApp': cliente.telefone,
      'Perfil do negócio': cliente.perfil,
      Local: `${cliente.cidade} - ${cliente.estado}`,
      'Etapa do projeto': cliente.etapa,
      Equipamentos: itens.map(({ name, quantity, category }) => `- ${quantity} x ${name} (${category})`).join('\n')
        || 'Nenhum equipamento selecionado.',
      Mensagem: cliente.mensagem,
    }),
    lead: {
      collection: 'orcamentos',
      fields: { cliente, itens: itens.map((item) => ({ ...item, nome: item.name, quantidade: item.quantity })) },
    },
  }));
}
