# Revisão do formulário de currículos (não publicar)
- Configurar NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY, TURNSTILE_CURRICULO_HOSTS (lista explícita de hosts de teste) e CURRICULOS_PRIVATE_BUCKET.
- Criar bucket dedicado com uniform bucket-level access e public access prevention enforced, sem allUsers/allAuthenticatedUsers; conceder acesso mínimo ao service account e RH autorizado. Não reutilizar bucket público. Não habilitar URLs públicas nem tokens de download.
- RH deve acessar pelo console IAM autorizado; integrar eventual painel externo antes de liberar. curriculo_path é relativo ao bucket privado; curriculo_url fica vazio.
- Auditar e remover ACLs públicas e tokens de download antigos, mover objetos antigos ao bucket privado, atualizar registros e validar acessos. Regras Firebase não revogam ACLs GCS. Não executar migração em produção sem autorização.
- Configurar TTL Firestore para curriculo_tokens.expiresAt; definir retenção de currículos com RH/LGPD. A coleção de tokens permanece negada pelas regras existentes.
- PDF apenas, até 4 MiB, opcional como antes. Validação de assinatura não garante ausência de malware; configurar quarentena e scanner antimalware antes de abrir documentos. Decisão de restringir Word precisa aprovação.
- Teste: node --test tests/curriculo.test.mjs; npm ci; npx tsc --noEmit; npm run lint; npm run build.
- Homologar com chaves Turnstile de teste e bucket isolado: envio válido, token ausente/expirado/repetido, ação/host divergentes, falha de rede, campos duplicados, arquivo inválido, falha de gravação, acesso anônimo negado e acesso RH permitido. Verificar desktop/mobile e novo envio após sucesso.
- Nenhuma regra, IAM, migração ou deploy de produção é aplicado por este commit.
