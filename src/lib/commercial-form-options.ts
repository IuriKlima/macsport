export const limitesFormulario = {
  nome: 160,
  email: 254,
  telefone: 32,
  empresa: 160,
  cnpj: 18,
  cidade: 120,
  mensagem: 8000,
};

export const assuntosContato = {
  orcamento: 'Solicitar Orçamento',
  suporte: 'Suporte Técnico',
  revenda: 'Seja um Revendedor',
  outros: 'Outros',
} as const;

export const estadosBrasil = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
  'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

export const perfisOrcamento = [
  'Academia', 'Estúdio', 'Condomínio', 'Clube', 'Empresa', 'Residência', 'Revenda', 'Outro',
] as const;

export const etapasOrcamento = [
  'Planejamento', 'Cotação', 'Implantação', 'Expansão', 'Substituição de equipamentos',
] as const;
