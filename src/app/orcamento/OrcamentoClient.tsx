'use client';

import type { FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Plus, Minus, ArrowLeft } from 'lucide-react';
import {
  CommercialFormChallenge, CommercialFormConfirmation, CommercialFormError, useCommercialForm,
} from '@/components/CommercialForm';
import { trackWebsiteEvent } from '@/lib/analytics';
import { estadosBrasil, etapasOrcamento, limitesFormulario, perfisOrcamento } from '@/lib/commercial-form-options';
import { useCartStore } from '@/store/cartStore';

const fieldClass = 'w-full bg-background border border-border rounded-xl px-4 py-3 focus:border-[#F5C400] outline-none';
const labelClass = 'block text-sm font-medium text-text-muted mb-1';
const whatsappMessage = 'Olá! Enviei uma solicitação de orçamento pelo site da Macsport e gostaria de acompanhá-la.';
const whatsappLink = 'https://wa.me/5511975297371?text=' + encodeURIComponent(whatsappMessage);

export default function OrcamentoClient({ siteKey }: { siteKey?: string }) {
  const { items, updateQuantity, removeItem, clearCart } = useCartStore();
  const { pending, success, error, submit, reset, token, setToken, verificationAttempt } = useCommercialForm('orcamento');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cliente = Object.fromEntries(new FormData(event.currentTarget));
    const itens = items.map(({ id, name, category, quantity }) => ({ id, name, category, quantity }));

    if (await submit({ cliente, itens })) {
      if (useCartStore.getState().items === items) clearCart();
      trackWebsiteEvent('orcamento_recebido');
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground pb-16">
      {/* Header Section (Yellow) */}
      <section className="bg-[#F5C400] pt-32 pb-48 px-4 md:px-8 lg:px-16 relative">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center text-sm font-medium mb-8 text-black/70">
            <Link href="/" className="hover:text-black flex items-center gap-1">
              &lt; Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-black font-bold">Orçamento</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-light mb-4 text-black">
            Seu Projeto
          </h1>
          <p className="text-xl text-black/80 font-medium max-w-3xl">
            Monte seu orçamento personalizado de equipamentos Macsport para sua academia ou studio.
          </p>
        </div>
      </section>

      {/* Main Content overlapping */}
      <section className="px-4 md:px-8 lg:px-16 -mt-32 relative z-10 mb-20">
        <div className="max-w-6xl mx-auto">
          <Link href="/equipamentos" className="inline-flex items-center text-black hover:text-white bg-[#F5C400]/20 hover:bg-black transition-colors mb-8 text-sm font-medium py-2 px-4 rounded-full border border-black/10">
            <ArrowLeft size={16} className="mr-2" />
            CONTINUAR ESCOLHENDO
          </Link>

        {success ? (
          <div className="max-w-2xl mx-auto bg-card-bg border border-border rounded-[2rem] p-8 md:p-12 text-center">
            <CommercialFormConfirmation className="text-2xl font-bold mb-4">Solicitação de orçamento recebida</CommercialFormConfirmation>
            <p className="text-text-muted mb-8">Os detalhes do seu projeto foram encaminhados à equipe da Macsport.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWebsiteEvent('orcamento_whatsapp')}
                className="rounded-full bg-[#F5C400] px-6 py-3 font-bold text-black transition-colors hover:bg-yellow-500"
              >
                Continuar pelo WhatsApp
              </a>
              <button
                type="button"
                onClick={reset}
                className="rounded-full border border-border px-6 py-3 font-bold transition-colors hover:border-[#F5C400]"
              >
                Solicitar outro orçamento
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Lista de Itens */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-card-bg border border-border rounded-[2rem] p-6 md:p-8">
                <h2 className="text-xl font-bold mb-6 border-b border-border pb-4">Equipamentos Selecionados</h2>
                
                {items.length === 0 && (
                  <p className="text-text-muted">Você pode solicitar um orçamento sem escolher equipamentos. Conte o que precisa nos detalhes do projeto.</p>
                )}
                <div className="space-y-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 py-4 border-b border-border/50 last:border-0 last:pb-0">
                      <div className="w-24 h-24 bg-white rounded-md p-2 flex-shrink-0 flex items-center justify-center">
                        {item.image ? (
                          <Image src={item.image} alt="" width={96} height={96} unoptimized className="w-full h-full object-contain" />
                        ) : (
                          <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                        )}
                      </div>
                      
                      <div className="flex-grow">
                        <span className="text-[10px] text-[#F5C400] font-bold uppercase tracking-wider">{item.category}</span>
                        <h3 className="font-bold text-lg">{item.name}</h3>
                      </div>

                      <div className="flex items-center gap-4 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="flex items-center bg-background border border-border rounded-md overflow-hidden">
                          <button
                            type="button"
                            disabled={pending || item.quantity <= 1}
                            aria-label={`Diminuir quantidade de ${item.name}`}
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-2 hover:bg-[#F5C400] hover:text-black transition-colors disabled:opacity-50"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="w-10 text-center font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            disabled={pending}
                            aria-label={`Aumentar quantidade de ${item.name}`}
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-2 hover:bg-[#F5C400] hover:text-black transition-colors disabled:opacity-50"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                        
                        <button
                          type="button"
                          disabled={pending}
                          aria-label={`Remover ${item.name} da lista`}
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-text-muted hover:text-red-500 transition-colors ml-2 disabled:opacity-50"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Formulário de Checkout */}
            <div className="lg:col-span-1">
              <div className="bg-card-bg border border-border rounded-[2rem] p-6 md:p-8 sticky top-32">
                <h2 className="text-xl font-bold mb-6 border-b border-border pb-4">Detalhes do Projeto</h2>
                
                <form onSubmit={handleSubmit} aria-busy={pending} className="space-y-4">
                  <CommercialFormError error={error} />
                  <fieldset disabled={pending} className="space-y-4">
                    <div>
                      <label htmlFor="orcamento-nome" className={labelClass}>Nome Completo</label>
                      <input required id="orcamento-nome" type="text" name="nome" autoComplete="name" maxLength={limitesFormulario.nome} className={fieldClass} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="orcamento-telefone" className={labelClass}>WhatsApp</label>
                        <input required id="orcamento-telefone" type="tel" name="telefone" autoComplete="tel" maxLength={limitesFormulario.telefone} className={fieldClass} />
                      </div>
                      <div>
                        <label htmlFor="orcamento-email" className={labelClass}>E-mail</label>
                        <input required id="orcamento-email" type="email" name="email" autoComplete="email" maxLength={limitesFormulario.email} className={fieldClass} />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="orcamento-perfil" className={labelClass}>Perfil do Negócio</label>
                      <select id="orcamento-perfil" name="perfil" defaultValue="Academia" className={fieldClass}>
                        {perfisOrcamento.map((perfil) => <option key={perfil}>{perfil}</option>)}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="orcamento-cidade" className={labelClass}>Cidade</label>
                        <input required id="orcamento-cidade" type="text" name="cidade" autoComplete="address-level2" maxLength={limitesFormulario.cidade} className={fieldClass} />
                      </div>
                      <div>
                        <label htmlFor="orcamento-estado" className={labelClass}>Estado (UF)</label>
                        <select required id="orcamento-estado" name="estado" defaultValue="" autoComplete="address-level1" className={fieldClass}>
                          <option value="">UF</option>
                          {estadosBrasil.map((uf) => <option key={uf}>{uf}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="orcamento-etapa" className={labelClass}>Etapa do Projeto</label>
                      <select id="orcamento-etapa" name="etapa" defaultValue="Planejamento" className={fieldClass}>
                        {etapasOrcamento.map((etapa) => <option key={etapa}>{etapa}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="orcamento-mensagem" className={labelClass}>Mensagem (Opcional)</label>
                      <textarea id="orcamento-mensagem" name="mensagem" rows={3} maxLength={limitesFormulario.mensagem} className={`${fieldClass} resize-y`} placeholder="Conte mais sobre o espaço ou prazo..." />
                    </div>
                  </fieldset>

                  <CommercialFormChallenge siteKey={siteKey} attempt={verificationAttempt} onTokenChange={setToken} />

                  <button type="submit" disabled={pending || !token} className="w-full bg-[#F5C400] hover:bg-yellow-500 text-black font-bold py-4 rounded-[2rem] transition-colors mt-6 text-lg disabled:opacity-70">
                    {pending ? 'Enviando...' : 'Enviar orçamento'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
        </div>
      </section>
    </main>
  );
}
