import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manual = readFileSync(resolve(root, 'docs/mini-d6.md'), 'utf8');
const design = readFileSync(resolve(root, 'docs/DESIGN.md'), 'utf8');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));

const output = `// Arquivo gerado por scripts/build-mcp-data.mjs. Não edite manualmente.
// Rode \`npm run mcp:data\` após alterar docs/mini-d6.md, docs/DESIGN.md ou a versão.

export const PACKAGE_VERSION = ${JSON.stringify(pkg.version)};
export const MANUAL_MARKDOWN = ${JSON.stringify(manual)};
export const DESIGN_NOTES = ${JSON.stringify(design)};
`;

const target = resolve(root, 'functions/_lib/mcp/generated-data.ts');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, output, 'utf8');
console.log(`MCP data gerado: ${target}`);
