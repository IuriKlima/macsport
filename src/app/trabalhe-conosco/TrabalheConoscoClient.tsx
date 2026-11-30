"use client";

import { useState } from "react";
import { Send, CheckCircle, Upload } from "lucide-react";
import Link from 'next/link';
import TurnstileWidget from '@/components/TurnstileWidget';

const sendError = "Houve um erro ao enviar sua candidatura. Tente novamente mais tarde.";

export default function TrabalheConoscoClient({ siteKey }: { siteKey?: string }) {
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    linkedin: "",
    mensagem: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [verificationAttempt, setVerificationAttempt] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !token) return;

    setLoading(true);
    setError("");

    try {
      const data = new FormData();
      data.append('nome', formData.nome);
      data.append('email', formData.email);
      data.append('telefone', formData.telefone);
      data.append('linkedin', formData.linkedin);
      data.append('mensagem', formData.mensagem);
      data.append('token', token);
      if (file) {
        data.append('file', file);
      }

      const res = await fetch('/api/forms/curriculo', {
        method: 'POST',
        body: data,
      });

      if (!res.ok) {
        const result: { error?: unknown } | null = await res.json().catch(() => null);
        setError(typeof result?.error === "string" ? result.error : sendError);
        return;
      }

      setSuccess(true);
      setFormData({ nome: "", email: "", telefone: "", linkedin: "", mensagem: "" });
      setFile(null);
    } catch {
      setError(sendError);
    } finally {
      setToken("");
      setVerificationAttempt((attempt) => attempt + 1);
      setLoading(false);
    }
  };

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
            <span className="text-black font-bold">Trabalhe Conosco</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-light mb-4 text-black">
            Trabalhe Conosco
          </h1>
          <p className="text-xl text-black/80 font-medium max-w-3xl">
            Faça parte da equipe que desenvolve a engenharia de performance do Brasil. 
            Envie seu perfil e entraremos em contato assim que surgir uma oportunidade!
          </p>
        </div>
      </section>

      {/* Main Content overlapping */}
      <section className="px-4 md:px-8 lg:px-16 -mt-32 relative z-10 mb-20">
        <div className="max-w-3xl mx-auto">

        <div className="bg-card-bg border border-border p-8 md:p-12 rounded-[2rem] shadow-xl">
          {success ? (
            <div className="text-center py-12">
              <CheckCircle size={64} className="text-green-500 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-foreground mb-4">Perfil Enviado com Sucesso!</h2>
              <p className="text-text-muted">
                Sua candidatura foi encaminhada à equipe da Macsport.
                Entraremos em contato caso seu perfil seja compatível com uma oportunidade.
              </p>
              <button 
                onClick={() => setSuccess(false)}
                className="mt-8 bg-transparent text-[#F5C400] font-bold py-2 px-6 border border-[#F5C400] rounded hover:bg-[#F5C400] hover:text-black transition-colors"
              >
                Enviar outro perfil
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div role="alert" className="bg-red-500/10 border border-red-500 text-red-500 p-4 rounded text-sm text-center font-medium">
                  {error}
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Nome Completo *</label>
                  <input
                    required
                    type="text"
                    name="nome"
                    maxLength={160}
                    value={formData.nome}
                    onChange={handleChange}
                    className="w-full bg-background border border-gray-700 rounded px-4 py-3 outline-none focus:border-[#F5C400] transition-colors text-foreground"
                    placeholder="Seu nome"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">E-mail *</label>
                  <input
                    required
                    type="email"
                    name="email"
                    maxLength={254}
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-background border border-gray-700 rounded px-4 py-3 outline-none focus:border-[#F5C400] transition-colors text-foreground"
                    placeholder="seu@email.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Telefone / WhatsApp *</label>
                  <input
                    required
                    type="tel"
                    name="telefone"
                    maxLength={80}
                    value={formData.telefone}
                    onChange={handleChange}
                    className="w-full bg-background border border-gray-700 rounded px-4 py-3 outline-none focus:border-[#F5C400] transition-colors text-foreground"
                    placeholder="(11) 99999-9999"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Link do LinkedIn (Opcional)</label>
                  <input
                    type="url"
                    name="linkedin"
                    maxLength={1000}
                    value={formData.linkedin}
                    onChange={handleChange}
                    className="w-full bg-background border border-gray-700 rounded px-4 py-3 outline-none focus:border-[#F5C400] transition-colors text-foreground"
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Resumo das suas experiências / Mensagem</label>
                <textarea
                  name="mensagem"
                  maxLength={8000}
                  value={formData.mensagem}
                  onChange={handleChange}
                  rows={5}
                  className="w-full bg-background border border-gray-700 rounded px-4 py-3 outline-none focus:border-[#F5C400] transition-colors text-foreground"
                  placeholder="Conte um pouco sobre sua trajetória profissional, áreas de interesse e como você pode contribuir para a Macsport..."
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Anexar currículo (PDF ou Word, até 5 MB)</label>
                <div className="relative">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                    id="curriculo-upload"
                  />
                  <label 
                    htmlFor="curriculo-upload"
                    className="flex items-center gap-3 w-full bg-background border border-dashed border-gray-600 rounded px-4 py-4 cursor-pointer hover:border-[#F5C400] transition-colors text-text-muted hover:text-foreground"
                  >
                    <Upload size={20} className={file ? "text-[#F5C400]" : ""} />
                    {file ? (
                      <span className="text-foreground font-medium truncate">{file.name}</span>
                    ) : (
                      <span>Clique para selecionar o arquivo</span>
                    )}
                  </label>
                </div>
              </div>

              {siteKey ? (
                <TurnstileWidget
                  key={verificationAttempt}
                  siteKey={siteKey}
                  onTokenChange={setToken}
                />
              ) : (
                <p role="status" className="text-sm text-red-500">
                  O envio de currículos está temporariamente indisponível.
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !token}
                className="w-full bg-[#F5C400] text-black font-bold text-lg py-4 rounded-[2rem] hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2 mt-4 disabled:opacity-70"
              >
                {loading ? "Enviando..." : (
                  <>
                    <Send size={20} />
                    Enviar Currículo
                  </>
                )}
              </button>
            </form>
          )}
        </div>
        </div>
      </section>
    </main>
  );
}
