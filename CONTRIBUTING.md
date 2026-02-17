# Contribuindo

## Documentação de referência

Antes de contribuir, leia:
- `README.md`
- `docs/objetivo.md`
- `docs/dependencias.md`
- `docs/execucao.md`
- `docs/operacao.md`
- `docs/ci_cd.md`

## Pré-requisitos

- Node.js 20+
- npm 10+
- Docker (opcional para testes com compose)

## Setup local

1. Instale dependências:

```bash
npm ci
```

2. Configure ambiente:

```bash
cp .env.example .env
```

3. Rode em desenvolvimento:

```bash
npm run dev
```

## Fluxo recomendado de contribuição

1. Crie branch a partir da `main`.
2. Faça commits pequenos e objetivos.
3. Execute validações localmente:

```bash
npm run lint
npm test
npm run build
```

4. Atualize documentação quando houver mudança de comportamento.
5. Abra PR com contexto técnico, impacto e evidências.

## Padrões do projeto

- TypeScript estrito.
- Logs JSON estruturados.
- Métricas expostas em `/metrics`.
- Testes para funcionalidades críticas.
- Sem mudanças quebrando contrato sem atualização de docs.
