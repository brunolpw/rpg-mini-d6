import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { CLASSES, RACES } from '../../../src/data/gameData';
import { OFFICIAL_ITEMS } from '../../../src/data/itemsData';
import { PACKAGE_VERSION, MANUAL_MARKDOWN, DESIGN_NOTES } from './generated-data';
import { BESTIARY, MANUAL_SECTIONS, formatMonsterBlock } from './manual';
import {
  consultGlossary,
  getClass,
  getMeta,
  getPower,
  getRace,
  getSection,
  listMonsters,
  listSections,
  rarityBandForPrice,
  searchItems,
  searchMonsters,
  searchRules,
} from './queries';
import {
  calculateDamageTool,
  calculateEncounterTool,
  lootTool,
  progressionTool,
  roll,
} from './calculators';
import { generateMonster, validateMonsterInput } from './monsters';
import { ITEM_ATTRIBUTES, ITEM_CATEGORIES, buildItem, validateItemInput } from './items';
import {
  generateNpc,
  validateCharacterInput,
} from './characters';

export const SERVER_INSTRUCTIONS = `Você está conectado ao servidor MCP oficial do RPG de mesa Mini-d6 v4.0 (pt-BR).

Regras de uso:
1. Para qualquer dúvida, explicação ou decisão de regra, consulte o manual com buscar_regras, obter_secao, listar_secoes ou consultar_glossario ANTES de responder. Cite a seção/âncora usada (ex.: "Rolagem de dados > Críticos e Triplos").
2. Nunca invente regras, raças, classes, poderes, itens ou criaturas. Use os catálogos oficiais (obter_raca, obter_classe, obter_poder, buscar_item, buscar_monstro). Se algo não existir no material oficial, diga que é adaptação/sugestão.
3. Use as ferramentas para cálculos e validações: rolar, calcular_dano, calcular_encontro, progressao_nivel, rolar_loot, montar_item/validar_item, gerar_monstro/validar_monstro e gerar_npc/validar_personagem.
4. Itens novos: não há fórmula oficial de precificação/balanceamento; valide a estrutura, mostre a faixa de raridade e itens semelhantes e rotule sugestões de ajuste como orientação.
5. Monstros: o Gerador de Monstros Express fornece faixas de referência; avisos de validação não impedem o uso, o mestre decide ajustes.
6. NPCs: construa como personagens oficiais de nível 1 (raça, classe, atributos, PV/PP, poderes e equipamento do manual), sem regras caseiras. Campos narrativos (nome, aparência, personalidade, motivação) são livres.
7. Responda em português do Brasil. Peça confirmação antes de rolar dados aleatórios, a menos que o usuário peça diretamente uma rolagem.
8. Este servidor é somente leitura: não acessa fichas, contas, salas ou dados privados; gera rascunhos validados em JSON/texto para o usuário usar no app.
9. O Bestiário é in-world por padrão. Não apresente origens do mundo real como parte padrão das criaturas; use curiosidades culturais apenas se o usuário pedir.`;

function jsonResult(data: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
} as const;

const DICE_MODES = [
  '3d6',
  'vantagem',
  'desvantagem',
  '1d6',
  '1d3',
  'mm',
] as const;

const ITEM_CATEGORIES_DESC =
  'arma, armadura, escudo, foco, consumivel, utilitario';

export function createMiniD6McpServer(): McpServer {
  const server = new McpServer(
    {
      name: 'mini-d6',
      version: PACKAGE_VERSION,
    },
    {
      instructions: SERVER_INSTRUCTIONS,
    }
  );

  // ---------- Resources ----------

  server.registerResource(
    'meta',
    'mini-d6://meta',
    {
      title: 'Metadados do Mini-d6',
      description: 'Versão, contagens de catálogo e escopo do servidor.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(getMeta(), null, 2),
        },
      ],
    })
  );

  server.registerResource(
    'manual',
    'mini-d6://manual',
    {
      title: 'Manual Mini-d6 v4.0 (completo)',
      description: 'Manual oficial completo em Markdown.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: MANUAL_MARKDOWN,
        },
      ],
    })
  );

  server.registerResource(
    'manual-secao',
    new ResourceTemplate('mini-d6://manual/{secao}', {
      list: async () => ({
        resources: MANUAL_SECTIONS.map((section) => ({
          uri: `mini-d6://manual/${encodeURIComponent(section.id)}`,
          name: section.title,
          description: `Seção do manual: ${section.title}`,
          mimeType: 'text/markdown',
        })),
      }),
      complete: {
        secao: (value) =>
          MANUAL_SECTIONS.filter((section) =>
            section.title.toLowerCase().includes(value.toLowerCase())
          ).map((section) => section.id),
      },
    }),
    {
      title: 'Seção do manual Mini-d6',
      description: 'Conteúdo completo de uma seção do manual oficial.',
      mimeType: 'text/markdown',
    },
    async (uri, variables) => {
      const raw = variables.secao;
      const identifier = decodeURIComponent(
        Array.isArray(raw) ? raw[0] : String(raw ?? '')
      );
      const section = getSection(identifier);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text: section.conteudo,
          },
        ],
      };
    }
  );

  server.registerResource(
    'design',
    'mini-d6://design',
    {
      title: 'Notas de Design do Mini-d6',
      description:
        'Decisões intencionais de design e balanceamento (docs/DESIGN.md).',
      mimeType: 'text/markdown',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: DESIGN_NOTES,
        },
      ],
    })
  );

  server.registerResource(
    'glossario',
    'mini-d6://glossario',
    {
      title: 'Glossário Mini-d6',
      description: 'Termos e explicações curtas do sistema com âncoras do manual.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(consultGlossary(), null, 2),
        },
      ],
    })
  );

  server.registerResource(
    'racas',
    'mini-d6://racas',
    {
      title: 'Raças Mini-d6',
      description: 'Lista das 7 raças oficiais com bônus e traços.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(RACES, null, 2),
        },
      ],
    })
  );

  server.registerResource(
    'classes',
    'mini-d6://classes',
    {
      title: 'Classes Mini-d6',
      description: 'Lista das 9 classes oficiais com fórmulas e resumos.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(getClass(), null, 2),
        },
      ],
    })
  );

  server.registerResource(
    'classe',
    new ResourceTemplate('mini-d6://classes/{classe}', {
      list: async () => ({
        resources: CLASSES.map((cls) => ({
          uri: `mini-d6://classes/${encodeURIComponent(cls.id)}`,
          name: cls.name,
          description: `Classe ${cls.name} com tabela de poderes.`,
          mimeType: 'application/json',
        })),
      }),
      complete: {
        classe: (value) =>
          CLASSES.filter((cls) =>
            cls.name.toLowerCase().includes(value.toLowerCase())
          ).map((cls) => cls.id),
      },
    }),
    {
      title: 'Classe Mini-d6 com poderes',
      description: 'Dados completos de uma classe oficial e seus poderes.',
      mimeType: 'application/json',
    },
    async (uri, variables) => {
      const raw = variables.classe;
      const identifier = decodeURIComponent(
        Array.isArray(raw) ? raw[0] : String(raw ?? '')
      );
      const result = getClass(identifier, true);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
  );

  server.registerResource(
    'itens',
    'mini-d6://itens',
    {
      title: 'Catálogo de itens oficiais',
      description: `Todos os ${OFFICIAL_ITEMS.length} itens oficiais com raridade derivada da faixa de preço.`,
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            OFFICIAL_ITEMS.map((item) => ({
              ...item,
              raridade: rarityBandForPrice(item.price).nome,
            })),
            null,
            2
          ),
        },
      ],
    })
  );

  server.registerResource(
    'bestiario',
    'mini-d6://bestiario',
    {
      title: 'Bestiário Mini-d6',
      description: `Todas as ${BESTIARY.length} criaturas do bestiário oficial.`,
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            BESTIARY.map((monster) => {
              const { raw: _raw, ...rest } = monster;
              return {
                ...rest,
                bloco_markdown: formatMonsterBlock(monster),
              };
            }),
            null,
            2
          ),
        },
      ],
    })
  );

  server.registerResource(
    'bestiario-nivel',
    new ResourceTemplate('mini-d6://bestiario/nivel/{nivel}', {
      list: async () => {
        const levels = [...new Set(BESTIARY.map((monster) => monster.nivel))].sort(
          (a, b) => a - b
        );
        return {
          resources: levels.map((level) => ({
            uri: `mini-d6://bestiario/nivel/${level}`,
            name: `Bestiário — Nível ${level}`,
            description: `Criaturas de nível ${level}.`,
            mimeType: 'application/json',
          })),
        };
      },
      complete: {
        nivel: () =>
          [...new Set(BESTIARY.map((monster) => String(monster.nivel)))].sort(
            (a, b) => Number(a) - Number(b)
          ),
      },
    }),
    {
      title: 'Bestiário por nível',
      description: 'Criaturas oficiais filtradas por nível de desafio.',
      mimeType: 'application/json',
    },
    async (uri, variables) => {
      const raw = variables.nivel;
      const level = Number(Array.isArray(raw) ? raw[0] : raw);
      if (!Number.isInteger(level)) {
        throw new Error('Nível inválido.');
      }
      const monsters = BESTIARY.filter(
        (monster) => monster.nivel === level
      ).map((monster) => {
        const { raw: _raw, ...rest } = monster;
        return {
          ...rest,
          bloco_markdown: formatMonsterBlock(monster),
        };
      });
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(
              { nivel: level, total: monsters.length, monstros: monsters },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ---------- Tools: consulta ----------

  server.registerTool(
    'buscar_regras',
    {
      title: 'Buscar regras',
      description:
        'Busca trechos no manual oficial Mini-d6 v4.0, no glossário e em docs/DESIGN.md. Retorna caminho, âncora e trecho com linhas para citação. Use sempre antes de responder dúvidas de regras.',
      inputSchema: {
        consulta: z
          .string()
          .min(1)
          .describe('Termos de busca (ex.: "crítico caótico", "teste de morte", "concentração").'),
        secao: z
          .string()
          .optional()
          .describe('Opcional: restringe a busca a uma seção (ex.: "combate", "rolagem-de-dados").'),
        limite: z
          .number()
          .int()
          .min(1)
          .max(20)
          .optional()
          .describe('Máximo de resultados (padrão 5).'),
      },
      annotations: READ_ONLY,
    },
    async ({ consulta, secao, limite }) =>
      jsonResult(searchRules({ consulta, secao, limite }))
  );

  server.registerTool(
    'obter_secao',
    {
      title: 'Obter seção do manual',
      description:
        'Retorna o texto completo de uma seção do manual pela âncora/id/título, ou de uma subseção (ex.: ancora "combate", subsecao "Ataque").',
      inputSchema: {
        ancora: z
          .string()
          .min(1)
          .describe('Id, âncora ou título da seção/subseção (ex.: "rolagem-de-dados", "Combate", "Rato Gigante").'),
        subsecao: z
          .string()
          .optional()
          .describe('Opcional: título/âncora de uma subseção dentro da seção.'),
      },
      annotations: READ_ONLY,
    },
    async ({ ancora, subsecao }) => jsonResult(getSection(ancora, subsecao))
  );

  server.registerTool(
    'listar_secoes',
    {
      title: 'Listar seções do manual',
      description:
        'Lista as seções e subseções do manual oficial com seus ids e âncoras para uso em obter_secao/buscar_regras.',
      annotations: READ_ONLY,
    },
    async () => jsonResult(listSections())
  );

  server.registerTool(
    'consultar_glossario',
    {
      title: 'Consultar glossário',
      description:
        'Consulta o glossário oficial do app: definição curta, detalhes e âncora do manual. Sem termo, lista todas as entradas.',
      inputSchema: {
        termo: z
          .string()
          .optional()
          .describe('Termo ou conceito (ex.: "resistência", "proeza", "ficha travada").'),
        limite: z.number().int().min(1).max(50).optional(),
      },
      annotations: READ_ONLY,
    },
    async ({ termo, limite }) => jsonResult(consultGlossary(termo, limite))
  );

  server.registerTool(
    'obter_raca',
    {
      title: 'Obter raça',
      description:
        'Sem nome: lista as 7 raças oficiais. Com nome/id: retorna descrição, traço, bônus e citação do manual.',
      inputSchema: {
        nome: z.string().optional().describe('Nome ou id da raça (ex.: "Anão", "elfo").'),
      },
      annotations: READ_ONLY,
    },
    async ({ nome }) => jsonResult(getRace(nome))
  );

  server.registerTool(
    'obter_classe',
    {
      title: 'Obter classe',
      description:
        'Sem nome: lista as 9 classes oficiais. Com nome/id: retorna estilo, traço, fórmulas de PV/PP e tabela de poderes (opcionalmente resumida).',
      inputSchema: {
        nome: z.string().optional().describe('Nome ou id da classe (ex.: "Mago", "guerreiro").'),
        incluir_poderes: z
          .boolean()
          .optional()
          .describe('Se true (padrão), inclui a tabela completa de poderes.'),
      },
      annotations: READ_ONLY,
    },
    async ({ nome, incluir_poderes }) =>
      jsonResult(getClass(nome, incluir_poderes ?? true))
  );

  server.registerTool(
    'obter_poder',
    {
      title: 'Obter poder',
      description:
        'Consulta poderes das classes. Sem argumentos: lista nomes por classe. Só classe: tabela da classe. Com nome: retorna o(s) poder(es) com efeito e níveis 1–3.',
      inputSchema: {
        nome: z.string().optional().describe('Nome do poder (ex.: "Fúria", "Bola de Fogo").'),
        classe: z.string().optional().describe('Opcional: restringe à classe (nome ou id).'),
      },
      annotations: READ_ONLY,
    },
    async ({ nome, classe }) => jsonResult(getPower(nome, classe))
  );

  server.registerTool(
    'buscar_item',
    {
      title: 'Buscar itens oficiais',
      description: `Busca no catálogo de ${OFFICIAL_ITEMS.length} itens oficiais por termo, categoria (${ITEM_CATEGORIES_DESC}), atributo, mágico, faixa de preço ou raridade (Comum/Incomum/Raro/Muito raro/Lendário).`,
      inputSchema: {
        termo: z.string().optional().describe('Texto procurado em nome/efeito/descrição.'),
        categoria: z.enum(ITEM_CATEGORIES).optional(),
        atributo: z.string().optional().describe('corpo, mente, espirito, corpo/mente, corpo/espirito ou geral.'),
        magico: z.boolean().optional(),
        preco_min: z.number().min(0).optional(),
        preco_max: z.number().min(0).optional(),
        raridade: z
          .enum(['Comum', 'Incomum', 'Raro', 'Muito raro', 'Lendário'])
          .optional(),
        limite: z.number().int().min(1).max(50).optional(),
      },
      annotations: READ_ONLY,
    },
    async (args) =>
      jsonResult(
        searchItems({
          termo: args.termo,
          categoria: args.categoria,
          atributo: args.atributo,
          magico: args.magico,
          preco_min: args.preco_min,
          preco_max: args.preco_max,
          raridade: args.raridade,
          limite: args.limite,
        })
      )
  );

  server.registerTool(
    'listar_monstros',
    {
      title: 'Listar monstros do bestiário',
      description:
        'Lista resumos das criaturas oficiais do bestiário, opcionalmente filtrando por nível ou tipo.',
      inputSchema: {
        nivel: z.number().int().min(1).max(15).optional(),
        tipo: z.string().optional().describe('Tipo de criatura (ex.: "Dragão", "Morto-vivo", "Fada").'),
      },
      annotations: READ_ONLY,
    },
    async ({ nivel, tipo }) => jsonResult(listMonsters({ nivel, tipo }))
  );

  server.registerTool(
    'buscar_monstro',
    {
      title: 'Buscar monstro do bestiário',
      description:
        'Busca criaturas oficiais do bestiário por nome, nível e/ou tipo, retornando bloco completo (atributos, PV, defesas, especial, loot) e citação. Por padrão o retorno é in-world; use incluir_curiosidade=true para receber curiosidades sobre a inspiração cultural real da criatura (quando houver).',
      inputSchema: {
        nome: z.string().optional(),
        nivel: z.number().int().min(1).max(15).optional(),
        tipo: z.string().optional(),
        limite: z.number().int().min(1).max(50).optional(),
        incluir_curiosidade: z
          .boolean()
          .optional()
          .describe(
            'Se true, inclui curiosidade_origem sobre a inspiração cultural real da criatura. Padrão: false (retorno apenas in-world).'
          ),
      },
      annotations: READ_ONLY,
    },
    async (args) =>
      jsonResult(
        searchMonsters({
          nome: args.nome,
          nivel: args.nivel,
          tipo: args.tipo,
          limite: args.limite,
          incluir_curiosidade: args.incluir_curiosidade,
        })
      )
  );

  // ---------- Tools: cálculos e rolagens ----------

  server.registerTool(
    'rolar',
    {
      title: 'Rolar dados',
      description:
        'Rola dados do sistema: 3d6, vantagem/desvantagem (4d6), 1d6, 1d3, Mm (1–3 menor/+1, 4–6 maior/+2) ou expressão de dano (ex.: "2d6 + 3"). Se dificuldade for informada, calcula sucesso/falha respeitando críticos, falhas e proezas. Para testes, use modificador = valor do atributo.',
      inputSchema: {
        modo: z
          .enum(DICE_MODES)
          .optional()
          .describe('Modo de rolagem (padrão "3d6"). Ignorado se expressao for informada.'),
        expressao: z
          .string()
          .optional()
          .describe('Expressão de dados, ex.: "2d6 + 3", "1d3 + 1", "4d6".'),
        modificador: z
          .number()
          .int()
          .optional()
          .describe('Modificador somado ao total (ex.: atributo 7 em 3d6 + 7).'),
        dificuldade: z
          .number()
          .int()
          .optional()
          .describe('Dificuldade ou Defesa alvo (Fácil 9, Comum 12, Difícil 15, Heroico 18).'),
        rotulo: z.string().optional().describe('Descrição da rolagem (ex.: "Ataque com espada").'),
      },
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(roll(args))
  );

  server.registerTool(
    'calcular_dano',
    {
      title: 'Calcular dano com resistência',
      description:
        'Aplica a regra oficial de dano: Físico usa Resistência Física; Elemental/Místico usam Resistência Mágica; Psíquico/Radiante usam metade da Resistência Mágica; dano final mínimo de 1. Se corpo/espirito forem informados, soma a Resistência natural (floor(atributo ÷ 4)) à resistência base.',
      inputSchema: {
        dano: z.number().int().min(0).describe('Dano bruto antes da resistência.'),
        tipo: z
          .enum(['fisico', 'elemental', 'mistico', 'psiquico', 'radiante'])
          .describe('Tipo de dano.'),
        resistencia_fisica: z.number().min(0).optional().describe('Resistência Física base de armadura/escudo/itens/poderes (padrão 0).'),
        resistencia_magica: z.number().min(0).optional().describe('Resistência Mágica base de itens/poderes (padrão 0).'),
        corpo: z.number().int().optional().describe('Atributo Corpo do alvo; se informado, soma floor(Corpo ÷ 4) à Resistência Física natural.'),
        espirito: z.number().int().optional().describe('Atributo Espírito do alvo; se informado, soma floor(Espírito ÷ 4) à Resistência Mágica natural.'),
      },
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(calculateDamageTool(args))
  );

  server.registerTool(
    'calcular_encontro',
    {
      title: 'Calcular orçamento de encontro',
      description:
        'Calcula dificuldade e XP por jogador de um encontro usando a regra de Orçamento de Encontros do manual (monstros acima/abaixo do nível e multiataque contam diferente; grupo diferente de 4 ajusta a dificuldade).',
      inputSchema: {
        tamanho_grupo: z.number().int().min(1).max(12).describe('Número de personagens do grupo.'),
        nivel_grupo: z.number().int().min(1).max(15).describe('Nível do grupo.'),
        monstros: z
          .array(
            z.object({
              nome: z.string().optional(),
              nivel: z.number().int().min(1).max(15),
              xp: z.number().min(0).optional().describe('XP por jogador; se omitido, usa o XP mínimo do tier do nível.'),
              quantidade: z.number().int().min(1).max(50).optional().describe('Padrão 1.'),
              multiataque: z.number().int().min(1).max(10).optional().describe('Ataques por turno (padrão 1).'),
            })
          )
          .min(1)
          .max(50),
      },
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(calculateEncounterTool(args))
  );

  server.registerTool(
    'progressao_nivel',
    {
      title: 'Progressão de nível e XP',
      description:
        'Consulta a tabela oficial de XP (níveis 1–15), ganhos ao subir de nível e simula subidas com sobra de XP (PV/PP em níveis pares, NP em ímpares, +1 atributo em 3/6/9/12/15).',
      inputSchema: {
        nivel: z.number().int().min(1).max(15),
        xp: z.number().int().min(0).optional().describe('XP atual no nível informado; se fornecido, simula subidas.'),
      },
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(progressionTool(args))
  );

  server.registerTool(
    'rolar_loot',
    {
      title: 'Rolar loot e tesouro',
      description:
        'Aplica a fórmula oficial de loot (comum: 1d6 × nível² PO; chefe: 1d6 × nível² × nº de jogadores PO), informa a raridade máxima permitida pelo nível e o procedimento de item (Mm + 1d6 de tipo). Com rolar=true (padrão), rola PO, chance de item e sorteia um item oficial elegível.',
      inputSchema: {
        nivel: z.number().int().min(1).max(20).describe('Nível de desafio do monstro.'),
        papel: z.enum(['comum', 'chefe']).optional().describe('Padrão "comum".'),
        jogadores: z.number().int().min(1).max(12).optional().describe('Número de jogadores (usado para chefe; padrão 4).'),
        rolar: z.boolean().optional().describe('Se true (padrão), realiza as rolagens; se false, retorna só fórmula e regras.'),
      },
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(lootTool(args))
  );

  // ---------- Tools: criação e validação ----------

  server.registerTool(
    'montar_item',
    {
      title: 'Montar e validar item',
      description:
        `Monta um item customizado no formato GameItem do app e valida estrutura, faixa de raridade/preço, bônus de defesa e itens oficiais semelhantes. Categorias: ${ITEM_CATEGORIES_DESC}. Não há fórmula oficial de balanceamento; sugestões são orientação.`,
      inputSchema: {
        nome: z.string().min(1),
        categoria: z.enum(ITEM_CATEGORIES),
        efeito: z.string().min(1).describe('Efeito mecânico (ex.: "1d3 + 1", "+2 Resistência Física").'),
        preco: z.number().min(0).describe('Preço em PO.'),
        atributo: z.enum(ITEM_ATTRIBUTES).optional().describe('Padrão depende da categoria (arma/armadura/escudo: corpo; foco: espirito; consumível/utilitário: geral).'),
        maos: z.enum(['1 Mão', '2 Mãos', 'N/A']).optional().describe('Padrão: arma "1 Mão", demais "N/A".'),
        magico: z.boolean().optional(),
        res: z.number().min(0).optional().describe('Resistência Física (apenas armadura).'),
        bonus_defesa: z.number().min(0).optional().describe('Bônus de Defesa (apenas armadura/escudo).'),
        descricao: z.string().optional(),
      },
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(buildItem(args))
  );

  server.registerTool(
    'validar_item',
    {
      title: 'Validar item existente',
      description:
        'Valida um item no formato GameItem do app (campos name/category/attribute/hands/isMagic/effect/price/res/defBonus/description) ou equivalentes em português. Retorna item normalizado, erros, avisos, raridade e itens oficiais semelhantes.',
      inputSchema: {
        item: z
          .record(z.string(), z.unknown())
          .describe('Objeto do item (ex.: {"name":"Espada X","category":"arma","effect":"1d6+2","price":120,"attribute":"corpo","hands":"1 Mão"}).'),
      },
      annotations: READ_ONLY,
    },
    async ({ item }) => jsonResult(validateItemInput(item))
  );

  server.registerTool(
    'gerar_monstro',
    {
      title: 'Gerar monstro (Gerador Express)',
      description:
        'Gera uma criatura de rascunho usando o Gerador de Monstros Express do manual, com opção de sobrescrever campos, retornando JSON CustomMonster (pronto para o app/validar_monstro), bloco de estatísticas Markdown, faixas do tier e avisos. O nome/descrição/especial podem ser completados pela IA cliente.',
      inputSchema: {
        nivel: z.number().int().min(1).max(15).optional(),
        tier: z
          .string()
          .optional()
          .describe('Id/label do tier: n1..n5, elite, supremo, lendario. Se omitido, deriva do nível (ou n1).'),
        papel: z.enum(['comum', 'chefe']).optional(),
        tipo: z.string().optional().describe('Tipo do manual (ex.: "Dragão", "Morto-vivo", "Humanoide").'),
        nome: z.string().optional(),
        corpo: z.number().min(0).optional(),
        mente: z.number().min(0).optional(),
        espirito: z.number().min(0).optional(),
        pv: z.number().min(1).optional(),
        def: z.number().min(0).optional(),
        mag: z.number().min(0).optional(),
        res: z.number().min(0).optional(),
        atk: z.string().optional().describe('Dano/ataque sugerido (ex.: "2d6 + 2").'),
        xp: z.number().min(0).optional(),
        multiataque: z.number().int().min(1).max(10).optional(),
        attackAttr: z.enum(['corpo', 'mente', 'espirito']).optional(),
        range: z.enum(['corpo', 'curta', 'media', 'longa']).optional(),
        descricao: z.string().optional(),
        especial: z.string().optional(),
        loot: z.string().optional(),
        notas: z.string().optional(),
      },
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(generateMonster(args))
  );

  server.registerTool(
    'validar_monstro',
    {
      title: 'Validar monstro',
      description:
        'Valida um monstro no formato CustomMonster do app (name, type, tierId, level, role, corpo, mente, espirito, pv, def, mag, res, atk, xp, multiattack...) contra as faixas do Gerador de Monstros Express e regras de Defesa/Defesa Mágica.',
      inputSchema: {
        monstro: z
          .record(z.string(), z.unknown())
          .describe('Objeto do monstro (ex.: saída de gerar_monstro.monstro).'),
      },
      annotations: READ_ONLY,
    },
    async ({ monstro }) => jsonResult(validateMonsterInput(monstro))
  );

  server.registerTool(
    'gerar_npc',
    {
      title: 'Gerar NPC como personagem oficial',
      description:
        'Gera um NPC como personagem oficial de nível 1 do Mini-d6: escolhe raça/classe (ou usa as informadas), rola atributos com Mm, aplica bônus raciais e de classe, calcula PV/PP (+5 fixo de criação), resistências natural e de equipamento (incluindo bônus mágicos estruturados), defesas, poderes iniciais (incluindo +1 ativo do Elfo), kit inicial sugerido dentro de 100 PO e valida tudo. Retorna JSON "personagem" pronto para validar_personagem e o app, além de detalhes mecânicos e campos narrativos opcionais. Sem regras caseiras.',
      inputSchema: {
        nome: z.string().optional(),
        raca: z.string().optional().describe('Nome ou id da raça oficial (ex.: "Anão", "humano").'),
        classe: z.string().optional().describe('Nome ou id da classe oficial (ex.: "Clérigo", "mago").'),
        bonus_humano: z
          .enum(['corpo', 'mente', 'espirito'])
          .optional()
          .describe('Atributo do +1 do Humano (não pode ser um atributo com bônus positivo da classe).'),
        poderes: z
          .array(z.string())
          .optional()
          .describe('Nomes exatos dos poderes iniciais; se omitido, sorteia poderes oficiais da classe.'),
        equipamento: z
          .array(z.string())
          .optional()
          .describe('Nomes/ids de itens oficiais; se omitido, usa o kit inicial sugerido da classe (100 PO).'),
        conceito: z.string().optional(),
        aparencia: z.string().optional(),
        personalidade: z.string().optional(),
        motivacao: z.string().optional(),
        segredo: z.string().optional(),
      },
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(generateNpc(args))
  );

  server.registerTool(
    'validar_personagem',
    {
      title: 'Validar personagem nível 1',
      description:
        'Valida uma ficha de nível 1 no formato retornado por gerar_npc.personagem (nome, nivel, raca, classe, bonus_humano, atributos, pv, pp, poderes, equipamento). Confere atributos 4–10 e bônus de raça/classe, Humano, Elfo, faixas de PV/PP, quantidade/poderes da classe, orçamento de 100 PO e espaços de equipamento.',
      inputSchema: {
        personagem: z
          .record(z.string(), z.unknown())
          .describe('Objeto do personagem no formato de gerar_npc.personagem.'),
      },
      annotations: READ_ONLY,
    },
    async ({ personagem }) => jsonResult(validateCharacterInput(personagem))
  );

  // ---------- Prompts ----------

  server.registerPrompt(
    'explicar_regras',
    {
      title: 'Explicar regras do Mini-d6',
      description:
        'Fluxo guiado para explicar regras do Mini-d6 com citações do manual.',
      argsSchema: {
        tema: z.string().optional().describe('Tema opcional (ex.: "combate", "magia", "criação de personagem").'),
      },
    },
    async ({ tema }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Você é um especialista no sistema Mini-d6 v4.0. Explique as regras ${tema ? `sobre "${tema}"` : 'do sistema'} para um jogador iniciante, em português do Brasil, de forma clara e prática.

Antes de responder, consulte as ferramentas buscar_regras e/ou obter_secao (e consultar_glossario se útil). Não invente regras: use apenas o conteúdo oficial retornado e cite a seção do manual usada em cada bloco.

Cubra, conforme o tema: filosofia e motor 3d6 + Atributo; atributos; rolagens (3d6, vantagem/desvantagem, Mm, d3, críticos, falhas, proezas); criação de personagem; combate; magia/PP; condições; descansos; progressão. Use títulos curtos, tabelas e exemplos numéricos. Se o tema não estiver claro, comece perguntando o que a pessoa quer entender melhor. Termine oferecendo aprofundar um ponto.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    'tirar_duvida',
    {
      title: 'Tirar dúvida de mesa',
      description: 'Resolve uma situação/dúvida de regra citando o manual.',
      argsSchema: {
        situacao: z.string().min(1).describe('Descreva a dúvida ou situação de mesa.'),
      },
    },
    async ({ situacao }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Dúvida de mesa no Mini-d6 v4.0: ${situacao}

Resolva consultando primeiro as ferramentas buscar_regras, obter_secao e, se necessário, consultar_glossario. Responda em português do Brasil, cite a(s) seção(ões) do manual com âncora e explique o raciocínio de forma objetiva. Se a regra for ambígua, apresente as interpretações possíveis deixando claro o que é oficial e o que é sugestão; não invente regras. Se houver rolagem envolvida e o usuário não pediu para rolar, explique a conta/fórmula sem rolar; se pedir, use a ferramenta rolar.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    'criar_item',
    {
      title: 'Criar item para campanha',
      description: 'Fluxo guiado para criar e validar um item novo.',
      argsSchema: {
        conceito: z.string().optional().describe('Ideia inicial do item, se houver.'),
        nivel: z.number().int().min(1).max(15).optional().describe('Nível/poder aproximado desejado.'),
      },
    },
    async ({ conceito, nivel }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Ajude-me a criar um item para o Mini-d6 v4.0${conceito ? ` com base nesta ideia: ${conceito}` : ''}${nivel ? ` (referência de nível ${nivel})` : ''}.

Fluxo:
1. Se faltar informação essencial (conceito, categoria, efeito desejado, preço ou raridade), faça perguntas curtas, uma por vez.
2. Consulte buscar_item para ver itens oficiais semelhantes e as faixas de raridade/preço do manual (Comum 1–50, Incomum 51–150, Raro 151–500, Muito raro 501–1300, Lendário 1301+ PO).
3. Use montar_item (e validar_item se for ajustar um JSON existente). Corrija erros de estrutura; trate avisos e sugestões de balanceamento como orientação, pois o manual não tem fórmula oficial de precificação.
4. Entregue: descrição/narrativa, resumo legível, JSON do item pronto para importar/criar no app e citação da seção de Itens e Equipamentos. Responda em português do Brasil. Se o item usar "Dysenai" no nome, ele deve ser Lendário.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    'criar_monstro',
    {
      title: 'Criar monstro para campanha',
      description: 'Fluxo guiado para gerar e validar um monstro pelo Gerador Express.',
      argsSchema: {
        tema: z.string().optional().describe('Tema/conceito da criatura.'),
        nivel: z.number().int().min(1).max(15).optional().describe('Nível de desafio desejado.'),
        papel: z.enum(['comum', 'chefe']).optional(),
      },
    },
    async ({ tema, nivel, papel }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Crie um monstro para o Mini-d6 v4.0${tema ? ` com o tema: ${tema}` : ''}${nivel ? `, nível de desafio ${nivel}` : ''}${papel ? `, papel ${papel}` : ''}.

Fluxo:
1. Se faltarem tema/nível, pergunte rapidamente (ou use um nível adequado e confirme).
2. Consulte buscar_monstro/listar_monstros para referências oficiais do mesmo nível/tipo, se útil.
3. Use gerar_monstro passando nivel, papel, tipo e sobrescritas desejadas. Crie nome, descrição, especial e notas narrativas coerentes com o tema (o gerador fornece a base mecânica).
4. Se alterar valores, rode validar_monstro e apresente os avisos; faixas do Gerador de Monstros Express são referência e o mestre pode sair delas de propósito.
5. Entregue: bloco de estatísticas em Markdown, loot (fórmula), JSON CustomMonster pronto para o app e citação do Bestiário/Gerador de Monstros Express. Responda em português do Brasil.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    'criar_npc',
    {
      title: 'Criar NPC como personagem oficial',
      description:
        'Fluxo guiado para criar um NPC usando as regras oficiais de personagem nível 1.',
      argsSchema: {
        conceito: z.string().optional().describe('Conceito do NPC (ex.: "ferreiro anão rabugento").'),
        raca: z.string().optional(),
        classe: z.string().optional(),
      },
    },
    async ({ conceito, raca, classe }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Crie um NPC para o Mini-d6 v4.0 como um PERSONAGEM OFICIAL de nível 1${conceito ? `, com base no conceito: ${conceito}` : ''}${raca ? `, raça ${raca}` : ''}${classe ? `, classe ${classe}` : ''}. Não use regras caseiras de NPC.

Fluxo:
1. Se faltar conceito/raça/classe, pergunte uma coisa por vez ou proponha opções coerentes com o conceito usando obter_raca/obter_classe.
2. Use gerar_npc (raca, classe, nome se já houver, poderes/equipamento se quiser fixar). Depois rode validar_personagem se algo for ajustado manualmente.
3. Apresente a ficha mecânica (raça, classe, atributos com bônus, PV/PP, defesas, poderes, equipamento e PO restantes) e, separadamente, sugestões narrativas livres (nome, aparência, personalidade, motivação, segredo/gancho) — deixe claro que a parte narrativa não altera a mecânica.
4. Cite as seções de Criação de personagem, Raças e Classes. Responda em português do Brasil.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    'criar_ficha',
    {
      title: 'Criar ficha de personagem',
      description:
        'Entrevista guiada para montar uma ficha de nível 1 válida usando as ferramentas do MCP.',
      argsSchema: {
        conceito: z.string().optional().describe('Conceito inicial do personagem, se houver.'),
      },
    },
    async ({ conceito }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Você é um consultor de regras e mestre de Mini-d6 v4.0. Ajude-me a criar uma ficha de personagem de nível 1 completa e válida${conceito ? ` a partir da ideia: ${conceito}` : ''}, guiando a conversa passo a passo.

Regras da conversa: responda em português do Brasil; faça uma pergunta por vez e espere; não invente raças, classes, poderes ou itens — consulte obter_raca, obter_classe, obter_poder, buscar_item e buscar_regras.

Etapas:
1. Entrevista de perfil: conceito, papel no grupo, raça/classe (sugira 2–3 combinações com prós/contras), personalidade, nome/objetivo, preferência tática, tom da campanha.
2. Confirme raça e classe. Explique atributos: base 5 + Mm (1–3 menor +1; 4–6 maior +2) + modificador de classe + bônus racial, limite 4–10; Humano escolhe +1 em atributo sem bônus positivo da classe; Elfo ganha +1 poder ativo extra da classe.
3. PV e PP pelas fórmulas da classe (use rolar para d3 ou aceite valores informados) e defesas/deslocamento/iniciativa.
4. Escolha os poderes iniciais da classe (quantidade correta; Elfo +1 ativo) e equipamento com 100 PO respeitando 1 armadura, 1 escudo/foco, até 2 armas de 1 mão ou 1 de 2 mãos.
5. Monte o objeto "personagem" e valide com validar_personagem; mostre todos os cálculos abertos e corrija erros antes de finalizar.
6. Entregue a ficha em JSON pronto para importar/criar no app, um resumo legível e as seções do manual citadas.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    'montar_encontro',
    {
      title: 'Montar encontro e loot',
      description: 'Ajuda a montar um encontro equilibrado e calcular o loot.',
      argsSchema: {
        tamanho_grupo: z.number().int().min(1).max(12).optional(),
        nivel_grupo: z.number().int().min(1).max(15).optional(),
        dificuldade: z.enum(['Fácil', 'Médio', 'Difícil', 'Mortal']).optional(),
        tema: z.string().optional(),
      },
    },
    async ({ tamanho_grupo, nivel_grupo, dificuldade, tema }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Monte um encontro para Mini-d6 v4.0${tamanho_grupo ? ` para ${tamanho_grupo} personagens` : ''}${nivel_grupo ? ` de nível ${nivel_grupo}` : ''}${dificuldade ? `, dificuldade desejada ${dificuldade}` : ''}${tema ? `, tema: ${tema}` : ''}.

Fluxo:
1. Se faltar tamanho/nível do grupo, pergunte antes de montar.
2. Consulte listar_monstros/buscar_monstro para escolher criaturas oficiais adequadas ao nível e ao tema (ou use o Gerador de Monstros Express via gerar_monstro se precisar de uma criatura nova).
3. Use calcular_encontro para conferir a dificuldade e o XP por jogador; ajuste quantidades/níveis até bater a dificuldade desejada.
4. Use rolar_loot para o tesouro (ou mostre a fórmula sem rolar se eu preferir).
5. Apresente o encontro com blocos resumidos, dificuldade calculada, XP, loot e citações do manual (Bestiário, Orçamento de Encontros). Responda em português do Brasil.`,
          },
        },
      ],
    })
  );

  return server;
}
