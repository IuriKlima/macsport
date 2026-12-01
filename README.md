This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Formulários por e-mail no EasyPanel

Adicione as variáveis abaixo em **Environment** no serviço do site e faça o deploy. O exemplo usa o serviço Email Locaweb.

```dotenv
SMTP_HOST=email-ssl.com.br
SMTP_PORT=465
SMTP_USER=contato@macsport.com.br
SMTP_PASS=senha_da_caixa_locaweb
SMTP_FROM=contato@macsport.com.br
COMERCIAL_EMAIL_DESTINO=contato@macsport.com.br
```

Use o mesmo endereço da caixa da Locaweb em `SMTP_USER` e `SMTP_FROM`. Informe a senha da caixa em `SMTP_PASS` no EasyPanel. `COMERCIAL_EMAIL_DESTINO` recebe mensagens de Fale Conosco, solicitações de revenda e pedidos de orçamento e tem como padrão `contato@macsport.com.br`.

Os formulários usam um campo oculto e um limite de envios por minuto como proteção antispam. O limite é aplicado em memória no processo do site.

Os e-mails incluem os dados enviados no formulário. Ao responder à mensagem, o endereço informado no formulário aparece como destinatário. O envio por e-mail funciona de forma independente do banco de dados.

Quando o Firebase Admin dos formulários está configurado, solicitações de revenda e pedidos de orçamento também são registrados nas coleções `revendas_leads` e `orcamentos` do painel.

## Candidaturas pelo WhatsApp

Em Trabalhe Conosco, o candidato informa nome, telefone, e-mail e cargo de interesse para abrir uma mensagem preenchida no WhatsApp da Macsport, no número (11) 97585-9004. Ele anexa o currículo e envia a mensagem na própria conversa.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
