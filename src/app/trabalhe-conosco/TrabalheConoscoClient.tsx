'use client';

import type { FormEvent } from 'react';
import Link from 'next/link';
import { Send } from 'lucide-react';

const numeroWhatsApp = '5511975859004';
const vagas = [
  'Pintor Eletrostático',
  'Torneiro Mecânico',
  'Operador de Máquinas',
  'Serralheiro',
] as const;

const labelClass = 'block text-sm font-medium text-foreground mb-1';
const fieldClass = 'w-full bg-background border border-gray-700 rounded px-4 py-3 text-foreground outline-none focus:border-[#F5C400] transition-colors';

export default function TrabalheConoscoClient() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const dados = new FormData(event.currentTarget);
    const nome = String(dados.get('nome') ?? '').trim();
    const telefone = String(dados.get('telefone') ?? '').trim();
    const email = String(dados.get('email') ?? '').trim();
    const vaga = vagas.find((opcao) => opcao === dados.get('vaga'));

    if (!nome || !telefone || !email || !vaga) return;

    const mensagem = [
      'Olá! Gostaria de me candidatar a uma vaga na Macsport.',
      '',
      'Nome: ' + nome,
      'Telefone: ' + telefone,
      'E-mail: ' + email,
      'Cargo de interesse: ' + vaga,
    ].join('\n');

    const destino = 'https://wa.me/' + numeroWhatsApp + '?text=' + encodeURIComponent(mensagem);
    window.location.assign(destino);
  }

  return (
    <main className="min-h-screen bg-background text-foreground pb-16">
      <section className="bg-[#F5C400] pt-32 pb-48 px-4 md:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center text-sm font-medium mb-8 text-black/70">
            <Link href="/" className="hover:text-black flex items-center gap-1">
              &lt; Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-black font-bold">Trabalhe Conosco</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-light mb-4 text-black">Trabalhe Conosco</h1>
          <p className="text-xl text-black/80 font-medium max-w-3xl">
            Escolha uma vaga e candidate-se pelo WhatsApp.
          </p>
        </div>
      </section>

      <section className="px-4 md:px-8 lg:px-16 -mt-32 relative z-10 mb-20">
        <div className="max-w-3xl mx-auto bg-card-bg border border-border p-8 md:p-12 rounded-[2rem] shadow-xl">
          <form method="post" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="candidatura-vaga" className={labelClass}>Cargo de interesse</label>
              <select id="candidatura-vaga" name="vaga" required defaultValue="" className={fieldClass}>
                <option value="" disabled>Selecione a vaga</option>
                {vagas.map((vaga) => <option key={vaga} value={vaga}>{vaga}</option>)}
              </select>
            </div>

            <div>
              <label htmlFor="candidatura-nome" className={labelClass}>Nome completo</label>
              <input
                id="candidatura-nome"
                name="nome"
                type="text"
                autoComplete="name"
                required
                maxLength={160}
                pattern={'.*\\S.*'}
                className={fieldClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="candidatura-telefone" className={labelClass}>Telefone</label>
                <input
                  id="candidatura-telefone"
                  name="telefone"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={80}
                  pattern={'.*\\S.*'}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="candidatura-email" className={labelClass}>E-mail</label>
                <input
                  id="candidatura-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  className={fieldClass}
                />
              </div>
            </div>

            <p className="text-sm text-text-muted">
              Anexe seu currículo na conversa do WhatsApp antes de enviar a mensagem.
            </p>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-[2rem] bg-[#F5C400] py-4 text-lg font-bold text-black transition-colors hover:bg-yellow-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-macsport"
            >
              <Send size={20} aria-hidden />
              Continuar no WhatsApp
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
