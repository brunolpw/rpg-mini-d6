# Harnesses históricos

Baselines de rodadas e versões anteriores (v3.9, v3.10 e rodadas 1–4 da
v4.0), com fórmulas congeladas de propósito: piso de dano 1/3, teto externo
de Defesa +5, resistência natural `÷2`, armaduras e monstros de antes das
recalibrações. Eles existem para os números dos relatórios em `qa/` e das
decisões do `docs/DESIGN.md` continuarem reproduzíveis.

**Não são evidência das regras vigentes** e não devem ser editados para
"atualizar" — isso destruiria a comparabilidade. Ficam fora do `npm test`;
para rodar sob demanda:

```sh
npm run test:historico
```

O instrumento vigente de balanceamento é
`tests/playtest/v400-bateria-completa.test.ts`.
