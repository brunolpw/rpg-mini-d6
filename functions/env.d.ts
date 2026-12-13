/**
 * Bindings disponíveis nas Pages Functions.
 * Veja `wrangler.jsonc` para a configuração correspondente.
 */
interface Env {
  DB: D1Database;
  /** Durable Object de fanout em tempo real (Worker separado). */
  ROOM_CHANNEL?: DurableObjectNamespace;
  APP_ORIGIN: string;
  /** `off` (padrão), `console` ou provedor futuro (`brevo`). */
  EMAIL_MAILER?: string;
  /** Salt extra para hashes de IP. */
  IP_SALT?: string;
}
