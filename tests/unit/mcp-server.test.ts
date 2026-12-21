import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterEach, describe, expect, it } from 'vitest';
import { createMiniD6McpServer } from '../../functions/_lib/mcp/server';
import { onRequest } from '../../functions/api/mcp';

const clients: Array<{ close: () => Promise<void> }> = [];

async function connect() {
  const server = createMiniD6McpServer();
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'mini-d6-test', version: '1.0.0' });
  await Promise.all([
    server.connect(serverTransport),
    client.connect(clientTransport),
  ]);
  const handle = {
    client,
    close: async () => {
      await client.close();
      await server.close();
    },
  };
  clients.push(handle);
  return handle;
}

function parseToolText(result: {
  content?: Array<{ type: string; text?: string }>;
}): any {
  const text = result.content?.find((entry) => entry.type === 'text')?.text;
  if (!text) throw new Error('Tool result sem texto');
  return JSON.parse(text);
}

afterEach(async () => {
  while (clients.length > 0) {
    const handle = clients.pop();
    await handle?.close();
  }
});

describe('servidor MCP (in-memory)', () => {
  it('expõe instruções, ferramentas, resources e prompts', async () => {
    const { client } = await connect();
    expect(client.getInstructions()).toContain('Mini-d6 v3.10');

    const tools = await client.listTools();
    const names = tools.tools.map((tool) => tool.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'buscar_regras',
        'obter_secao',
        'listar_secoes',
        'consultar_glossario',
        'obter_raca',
        'obter_classe',
        'obter_poder',
        'buscar_item',
        'listar_monstros',
        'buscar_monstro',
        'rolar',
        'calcular_dano',
        'calcular_encontro',
        'progressao_nivel',
        'rolar_loot',
        'montar_item',
        'validar_item',
        'gerar_monstro',
        'validar_monstro',
        'gerar_npc',
        'validar_personagem',
      ])
    );
    expect(names).toHaveLength(21);

    const resources = await client.listResources();
    const uris = resources.resources.map((resource) => resource.uri);
    expect(uris).toEqual(
      expect.arrayContaining([
        'mini-d6://meta',
        'mini-d6://manual',
        'mini-d6://design',
        'mini-d6://glossario',
        'mini-d6://racas',
        'mini-d6://classes',
        'mini-d6://itens',
        'mini-d6://bestiario',
      ])
    );

    const prompts = await client.listPrompts();
    const promptNames = prompts.prompts.map((prompt) => prompt.name);
    expect(promptNames).toEqual(
      expect.arrayContaining([
        'explicar_regras',
        'tirar_duvida',
        'criar_item',
        'criar_monstro',
        'criar_npc',
        'criar_ficha',
        'montar_encontro',
      ])
    );
  });

  it('lê resources estáticos e por template', async () => {
    const { client } = await connect();
    const meta = await client.readResource({ uri: 'mini-d6://meta' });
    const metaText = meta.contents[0] as { text: string };
    const metaJson = JSON.parse(metaText.text);
    expect(metaJson.versao).toBe('3.10');
    expect(metaJson.conteudo.criaturas_bestiario).toBe(70);

    const section = await client.readResource({
      uri: 'mini-d6://manual/rolagem-de-dados',
    });
    const sectionText = section.contents[0] as { text: string };
    expect(sectionText.text).toContain('Críticos e Triplos');

    const cls = await client.readResource({
      uri: 'mini-d6://classes/mago',
    });
    const clsText = cls.contents[0] as { text: string };
    const clsJson = JSON.parse(clsText.text);
    expect(clsJson.classe.name).toBe('Mago');
    expect(clsJson.poderes.length).toBeGreaterThan(0);

    const bestiary = await client.readResource({
      uri: 'mini-d6://bestiario/nivel/1',
    });
    const bestiaryJson = JSON.parse(
      (bestiary.contents[0] as { text: string }).text
    );
    expect(bestiaryJson.total).toBe(11);

    const templates = await client.listResourceTemplates();
    expect(
      templates.resourceTemplates.some(
        (template) => template.uriTemplate === 'mini-d6://manual/{secao}'
      )
    ).toBe(true);
  });

  it('executa ferramentas de consulta e criação', async () => {
    const { client } = await connect();

    const rules = await client.callTool({
      name: 'buscar_regras',
      arguments: { consulta: 'crítico caótico' },
    });
    const rulesJson = parseToolText(rules);
    expect(rulesJson.total).toBeGreaterThan(0);
    expect(rulesJson.resultados[0].ancora).toBeTruthy();

    const race = await client.callTool({
      name: 'obter_raca',
      arguments: { nome: 'Anão' },
    });
    expect(parseToolText(race).raca.name).toBe('Anão');

    const item = await client.callTool({
      name: 'montar_item',
      arguments: {
        nome: 'Lâmina de Teste',
        categoria: 'arma',
        efeito: '1d6',
        preco: 60,
      },
    });
    const itemJson = parseToolText(item);
    expect(itemJson.validacao.ok).toBe(true);
    expect(itemJson.item.name).toBe('Lâmina de Teste');

    const monster = await client.callTool({
      name: 'gerar_monstro',
      arguments: { nome: 'Cobaia', nivel: 1, tipo: 'Besta' },
    });
    const monsterJson = parseToolText(monster);
    expect(monsterJson.monstro.name).toBe('Cobaia');
    expect(monsterJson.validacao.ok).toBe(true);

    const npc = await client.callTool({
      name: 'gerar_npc',
      arguments: { nome: 'Bram', raca: 'Anão', classe: 'Guerreiro' },
    });
    const npcJson = parseToolText(npc);
    expect(npcJson.validacao.ok).toBe(true);
    expect(npcJson.personagem.raca).toBe('anao');

    const valid = await client.callTool({
      name: 'validar_personagem',
      arguments: { personagem: npcJson.personagem },
    });
    expect(parseToolText(valid).ok).toBe(true);

    const rollResult = await client.callTool({
      name: 'rolar',
      arguments: { modo: '3d6', modificador: 4, dificuldade: 12 },
    });
    const rollJson = parseToolText(rollResult);
    expect(rollJson.dados).toHaveLength(3);
    expect(typeof rollJson.sucesso).toBe('boolean');
  });

  it('retorna erro de ferramenta para argumentos inválidos', async () => {
    const { client } = await connect();
    const result = await client.callTool({
      name: 'obter_raca',
      arguments: { nome: 'Raça Que Não Existe' },
    });
    expect(result.isError).toBe(true);
  });

  it('retorna prompts preenchidos', async () => {
    const { client } = await connect();
    const prompt = await client.getPrompt({
      name: 'criar_npc',
      arguments: { conceito: 'ferreiro anão' },
    });
    expect(prompt.messages).toHaveLength(1);
    const content = prompt.messages[0].content as { text: string };
    expect(content.text).toContain('ferreiro anão');
    expect(content.text).toContain('gerar_npc');
  });
});

describe('Pages Function /api/mcp', () => {
  function call(request: Request, env: Record<string, unknown> = {}) {
    return onRequest({
      request,
      env: { APP_ORIGIN: 'http://localhost', ...env },
      params: {},
      data: {},
      next: async () => new Response(),
      waitUntil: () => undefined,
      functionPath: '/api/mcp',
    } as any);
  }

  it('responde OPTIONS e rejeita métodos sem POST', async () => {
    const options = await call(
      new Request('http://localhost/api/mcp', { method: 'OPTIONS' })
    );
    expect(options.status).toBe(204);
    expect(options.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const get = await call(
      new Request('http://localhost/api/mcp', {
        method: 'GET',
        headers: { Accept: 'text/event-stream' },
      })
    );
    expect(get.status).toBe(405);
    expect(get.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });

  it('responde initialize e tools/list via Streamable HTTP JSON', async () => {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    };
    const init = await call(
      new Request('http://localhost/api/mcp', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'initialize',
          params: {
            protocolVersion: '2025-06-18',
            capabilities: {},
            clientInfo: { name: 'test-client', version: '1.0.0' },
          },
        }),
      })
    );
    expect(init.status).toBe(200);
    const initJson = await init.json();
    expect(initJson.result.serverInfo.name).toBe('mini-d6');
    expect(initJson.result.instructions).toContain('Mini-d6 v3.10');

    const list = await call(
      new Request('http://localhost/api/mcp', {
        method: 'POST',
        headers: {
          ...headers,
          'MCP-Protocol-Version': initJson.result.protocolVersion,
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 2,
          method: 'tools/list',
          params: {},
        }),
      })
    );
    expect(list.status).toBe(200);
    const listJson = await list.json();
    expect(
      listJson.result.tools.some((tool: { name: string }) => tool.name === 'buscar_regras')
    ).toBe(true);
  });

  it('rejeita corpo maior que o limite', async () => {
    const huge = 'x'.repeat(140 * 1024);
    const response = await call(
      new Request('http://localhost/api/mcp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'ping',
          params: { data: huge },
        }),
      })
    );
    expect(response.status).toBe(413);
  });
});
