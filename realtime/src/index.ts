export interface Env {
  ROOM_CHANNEL: DurableObjectNamespace;
}

interface SocketAttachment {
  accountId: string;
  role: string;
  name: string;
  roomId: string;
}

/**
 * Canal em tempo real de uma sala.
 *
 * A verdade do estado continua no D1. Este Durable Object guarda apenas os
 * sockets conectados e faz fanout das mensagens que as Pages Functions enviam
 * depois de cada mutação.
 */
export class RoomChannel {
  constructor(
    private readonly state: DurableObjectState,
    private readonly env: Env
  ) {}

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return Response.json({ ok: true, sockets: this.state.getWebSockets().length });
    }

    if (url.pathname === '/notify' && request.method === 'POST') {
      let message: unknown;
      try {
        message = await request.json();
      } catch {
        return new Response('Invalid JSON', { status: 400 });
      }
      this.broadcast(message);
      return new Response('ok');
    }

    if (request.headers.get('Upgrade')?.toLowerCase() === 'websocket') {
      return this.connect(request);
    }

    return new Response('Not found', { status: 404 });
  }

  private connect(request: Request): Response {
    const accountId = request.headers.get('X-Account-Id') ?? '';
    const roomId = request.headers.get('X-Room-Id') ?? '';
    const role = request.headers.get('X-Role') ?? 'spectator';
    const name = decodeURIComponent(request.headers.get('X-Name') ?? '');

    if (!accountId || !roomId) {
      return new Response('Unauthorized', { status: 401 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    this.state.acceptWebSocket(server, [accountId]);
    server.serializeAttachment({
      accountId,
      role,
      name,
      roomId,
    } satisfies SocketAttachment);

    server.send(
      JSON.stringify({
        type: 'hello',
        accountId,
        role,
        at: Date.now(),
      })
    );
    this.broadcastPresence();

    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(socket: WebSocket, message: string | ArrayBuffer): void {
    if (typeof message !== 'string') return;
    try {
      const payload = JSON.parse(message) as { type?: string };
      if (payload.type === 'ping') {
        socket.send(JSON.stringify({ type: 'pong', at: Date.now() }));
      }
    } catch {
      // mensagem inválida: ignora
    }
  }

  webSocketClose(socket: WebSocket, code: number, reason: string): void {
    try {
      socket.close(code, reason);
    } catch {
      // socket já fechado
    }
    this.broadcastPresence();
  }

  webSocketError(socket: WebSocket): void {
    try {
      socket.close(1011, 'socket error');
    } catch {
      // socket já fechado
    }
    this.broadcastPresence();
  }

  private broadcast(message: unknown): void {
    const text = JSON.stringify(message);
    for (const socket of this.state.getWebSockets()) {
      try {
        socket.send(text);
      } catch {
        // conexão morta; o close handler limpa a presença
      }
    }
  }

  private broadcastPresence(): void {
    const online = new Set<string>();
    for (const socket of this.state.getWebSockets()) {
      const attachment = socket.deserializeAttachment() as
        | SocketAttachment
        | null;
      if (attachment?.accountId) online.add(attachment.accountId);
    }
    this.broadcast({ type: 'presence', online: [...online] });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health') {
      return Response.json({ ok: true, service: 'mini-d6-realtime' });
    }
    return new Response('mini-d6 realtime', { status: 200 });
  },
};
