/**
 * Bindings disponíveis nas Pages Functions.
 * Veja `wrangler.jsonc` para a configuração correspondente.
 */
interface Env {
  DB: D1Database;
  APP_ORIGIN: string;
}
