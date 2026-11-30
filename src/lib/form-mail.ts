import nodemailer from 'nodemailer';
import type { SendMailOptions } from 'nodemailer';
import { z } from 'zod';

const smtpSchema = z.object({
  SMTP_HOST: z.string().trim().min(1),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  SMTP_FROM: z.email(),
  destination: z.email().default('contato@macsport.com.br'),
});

type DestinationEnv = 'COMERCIAL_EMAIL_DESTINO' | 'CURRICULOS_EMAIL_DESTINO';
type SmtpSettings = z.infer<typeof smtpSchema>;

export function getFormSmtpSettings(destinationEnv: DestinationEnv) {
  const smtp = smtpSchema.safeParse({
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    SMTP_FROM: process.env.SMTP_FROM,
    destination: process.env[destinationEnv],
  });
  if (smtp.success) return smtp.data;

  const campos = smtp.error.issues.map(({ path }) => path[0] === 'destination' ? destinationEnv : path[0]);
  console.error('Configuração SMTP inválida para envio de formulários.', campos);
  return null;
}

export async function sendFormMail(
  settings: SmtpSettings,
  mail: Pick<SendMailOptions, 'subject' | 'text' | 'replyTo' | 'attachments'>,
) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, destination } = settings;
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

  const result = await transport.sendMail({ ...mail, from: SMTP_FROM, to: destination });
  return result.accepted.length > 0;
}
