export type MailPurpose = 'verify' | 'reset';

/**
 * Envio de e-mail é opcional nesta fase. `EMAIL_MAILER=off` (padrão)
 * desliga a verificação; `console` registra o código no log do Worker.
 */
export function mailerEnabled(env: Env): boolean {
  return (env.EMAIL_MAILER ?? 'off') !== 'off';
}

export async function sendCode(
  env: Env,
  email: string,
  code: string,
  purpose: MailPurpose
): Promise<void> {
  const provider = env.EMAIL_MAILER ?? 'off';

  if (provider === 'console') {
    console.log(`[mailer] ${purpose} code for ${email}: ${code}`);
    return;
  }

  throw new Error(`Mailer provider não suportado: ${provider}`);
}
