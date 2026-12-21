import { describe, expect, it } from 'vitest';
import {
  AI_PROMPTS,
  MCP_SERVER_URL,
  getAiPrompt,
} from '../../src/utils/aiPrompts';

describe('prompts para IA', () => {
  it('inclui o conector MCP copiável e válido', () => {
    expect(AI_PROMPTS.some((meta) => meta.kind === 'mcp')).toBe(true);
    expect(AI_PROMPTS.find((meta) => meta.kind === 'mcp')?.title).toBe(
      'Conectar MCP'
    );

    const connector = getAiPrompt('mcp');
    const parsed = JSON.parse(connector);
    expect(parsed.mcp.servers['mini-d6']).toEqual({
      type: 'remote',
      url: MCP_SERVER_URL,
    });
    expect(MCP_SERVER_URL).toBe('https://mini-d6.pages.dev/api/mcp');
  });

  it('mantém os prompts de regras e ficha na versão atual', () => {
    expect(getAiPrompt('rules')).toContain('Mini-d6 v3.10');
    expect(getAiPrompt('sheet')).toContain('Mini-d6 v3.10');
  });
});
