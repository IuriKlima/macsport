export async function verifyTurnstile(token: string | undefined | null, request: Request, expectedAction?: string): Promise<boolean> {
  const host = request.headers.get('host') || '';
  const isLocalhost = host.includes('localhost') || host.includes('127.0.0.1');

  if (
    process.env.NODE_ENV !== 'production' &&
    process.env.ALLOW_LOCAL_CAPTCHA_BYPASS === 'true' &&
    isLocalhost && !expectedAction
  ) {
    return true;
  }

  if (!token || token.length > 2048) return false;

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return false;

  try {
    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
    });

    const verifyJson = await verify.json();
    const hosts = (process.env.TURNSTILE_CURRICULO_HOSTS || '').split(',').map(v => v.trim()).filter(Boolean);
    return verify.ok && verifyJson.success === true &&
      (!expectedAction || (verifyJson.action === expectedAction && hosts.includes(verifyJson.hostname)));
  } catch (error) {
    return false;
  }
}
