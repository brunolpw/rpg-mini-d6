/**
 * Bindings disponíveis nas Pages Functions.
 * Veja `wrangler.jsonc` para a configuração correspondente.
 */
interface Env {
  DB: D1Database;
  APP_ORIGIN: string;
  /** `off` (padrão), `console` ou provedor futuro (`brevo`). */
  EMAIL_MAILER?: string;
  /** Salt extra para hashes de IP. */
  IP_SALT?: string;
}
