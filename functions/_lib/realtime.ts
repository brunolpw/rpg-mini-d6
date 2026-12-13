export type RealtimeMessage =
  | { type: 'event'; event: unknown }
  | { type: 'refresh'; version?: number }
  | { type: 'map'; version: number; map: unknown }
  | { type: 'map:patch'; version: number; op: unknown };

/**
 * Envia uma mensagem para o canal da sala.
 *
 * O D1 continua sendo a fonte de verdade. Se o binding ou o Worker de tempo
 * real estiverem indisponíveis, o erro é ignorado e o polling assume.
 */
export async function notifyRoom(
  env: Env,
  roomId: string,
  message: RealtimeMessage
): Promise<void> {
  if (!env.ROOM_CHANNEL) return;

  try {
    const id = env.ROOM_CHANNEL.idFromName(roomId);
    const stub = env.ROOM_CHANNEL.get(id);
    await stub.fetch('https://room-channel/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
  } catch (error) {
    console.warn('[realtime] notify failed', error);
  }
}
