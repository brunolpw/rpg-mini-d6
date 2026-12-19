import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createMiniD6McpServer } from '../_lib/mcp/server';
import { clientIp } from '../_lib/http';
import { consume } from '../_lib/rate-limit';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, MCP-Protocol-Version',
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function jsonRpcError(
  status: number,
  code: number,
  message: string,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: '2.0',
      error: { code, message },
      id: null,
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...extraHeaders,
      },
    }
  );
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  // Em modo sem estado não há stream SSE aberto pelo servidor nem sessão
  // persistente para encerrar via DELETE.
  if (request.method !== 'POST') {
    return withCors(
      jsonRpcError(405, -32000, 'Method not allowed. Use POST em /api/mcp.', {
        Allow: 'POST, OPTIONS',
      })
    );
  }

  if (env?.DB) {
    try {
      const allowed = await consume(
        env,
        'mcp',
        clientIp(request),
        240,
        60_000
      );
      if (!allowed) {
        return withCors(
          jsonRpcError(
            429,
            -32000,
            'Muitas requisições ao servidor MCP. Tente novamente em instantes.',
            { 'Retry-After': '60' }
          )
        );
      }
    } catch (error) {
      console.warn('[mcp] rate limit indisponível, seguindo sem bloquear', error);
    }
  }

  const server = createMiniD6McpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
    maxRequestBodySize: 128 * 1024,
  });

  try {
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    return withCors(response);
  } catch (error) {
    console.error('[mcp] erro ao processar requisição', error);
    return withCors(
      jsonRpcError(500, -32603, 'Erro interno no servidor MCP.')
    );
  } finally {
    try {
      await transport.close();
      await server.close();
    } catch {
      // ignore close errors
    }
  }
};
