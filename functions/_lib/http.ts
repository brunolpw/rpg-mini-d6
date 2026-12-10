export class ApiError extends Error {
  status: number;
  code: string;
  extra?: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    extra?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

export function json(data: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: { ...JSON_HEADERS, ...(init.headers as Record<string, string>) },
  });
}

export function toErrorResponse(error: unknown): Response {
  if (error instanceof ApiError) {
    return json(
      { error: { code: error.code, message: error.message }, ...error.extra },
      { status: error.status }
    );
  }

  console.error('[api] unhandled error', error);
  return json(
    { error: { code: 'internal_error', message: 'Erro interno. Tente novamente.' } },
    { status: 500 }
  );
}

export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function readJson(
  request: Request
): Promise<Record<string, unknown>> {
  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    throw new ApiError(400, 'invalid_json', 'Corpo da requisição inválido.');
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new ApiError(400, 'invalid_body', 'Corpo da requisição inválido.');
  }

  return parsed as Record<string, unknown>;
}

export function clientIp(request: Request): string {
  return request.headers.get('CF-Connecting-IP') ?? 'local';
}

export function assertSameOrigin(request: Request, env: Env): void {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return;

  const origin = request.headers.get('Origin');
  if (!origin) return;

  const allowed = new Set<string>([new URL(request.url).origin]);
  if (env.APP_ORIGIN) allowed.add(env.APP_ORIGIN);

  if (!allowed.has(origin)) {
    throw new ApiError(403, 'invalid_origin', 'Origem não permitida.');
  }
}
