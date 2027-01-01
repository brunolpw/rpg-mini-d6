import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const rootUrl = new URL('../../', import.meta.url);

function readText(relativePath: string): string {
  return readFileSync(new URL(relativePath, rootUrl), 'utf8');
}

function docsMarkdownFiles() {
  const docsUrl = new URL('docs/', rootUrl);
  return readdirSync(docsUrl)
    .filter((name) => name.endsWith('.md'))
    .map((name) => ({
      path: `docs/${name}`,
      content: readFileSync(new URL(name, docsUrl), 'utf8'),
    }));
}

function workflowFiles() {
  const workflowsUrl = new URL('.github/workflows/', rootUrl);
  return readdirSync(workflowsUrl)
    .filter((name) => /\.ya?ml$/.test(name))
    .map((name) => ({
      path: `.github/workflows/${name}`,
      content: readFileSync(new URL(name, workflowsUrl), 'utf8'),
    }));
}

describe('segurança da documentação e workflows', () => {
  it('não expõe Account IDs Cloudflare nem UUIDs de recursos no README ou nos docs', () => {
    const files = [
      { path: 'README.md', content: readText('README.md') },
      ...docsMarkdownFiles(),
    ];

    const cloudflareAccountId = /\b[0-9a-f]{32}\b/i;
    const resourceUuid =
      /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i;

    for (const file of files) {
      expect(file.content, `${file.path} contém um Account ID hexadecimal`).not.toMatch(
        cloudflareAccountId
      );
      expect(file.content, `${file.path} contém um UUID de recurso`).not.toMatch(
        resourceUuid
      );
    }
  });

  it('mantém o Account ID fora da documentação e orienta cada pessoa a usar o próprio ID', () => {
    // A ativação do realtime mora em docs/desenvolvimento.md (v4.1);
    // o README não carrega mais instruções internas de deploy.
    const desenvolvimento = readText('docs/desenvolvimento.md');
    expect(desenvolvimento).not.toMatch(
      /CLOUDFLARE_ACCOUNT_ID[^\n]*[0-9a-f]{32}/i
    );
    expect(desenvolvimento).toContain('CLOUDFLARE_ACCOUNT_ID');
    expect(desenvolvimento).toContain('npx wrangler whoami');
    expect(readText('README.md')).not.toContain('CLOUDFLARE_ACCOUNT_ID');
  });

  it('usa apenas secrets/variáveis do GitHub para credenciais Cloudflare nos workflows', () => {
    for (const file of workflowFiles()) {
      for (const line of file.content.split(/\r?\n/)) {
        const match = line.match(
          /^\s*(?:-\s*)?CLOUDFLARE_(?:API_TOKEN|ACCOUNT_ID)\s*:\s*(.+?)\s*$/
        );
        if (!match) continue;
        expect(
          match[1],
          `${file.path} contém credencial Cloudflare literal`
        ).toMatch(/^\$\{\{\s*(?:secrets|env)\./);
      }
    }
  });
});
