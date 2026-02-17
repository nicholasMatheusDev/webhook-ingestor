# Dependências do projeto

## Dependências de ambiente

- Node.js `20+`
- npm `10+`
- Docker e Docker Compose (opcional para execução containerizada)

## Dependências de runtime

| Pacote | Versão | Papel no projeto |
|---|---:|---|
| `fastify` | `^4.28.1` | Servidor HTTP da API |
| `@prisma/client` | `^5.22.0` | Cliente ORM para acesso ao banco |
| `prisma` | `^5.22.0` | CLI de schema, geração e sync do banco |
| `prom-client` | `^15.1.3` | Métricas Prometheus customizadas |

## Dependências de desenvolvimento

| Pacote | Versão | Papel no projeto |
|---|---:|---|
| `typescript` | `^5.7.2` | Compilação TS -> JS |
| `tsx` | `^4.19.2` | Execução TS em desenvolvimento |
| `vitest` | `^2.1.8` | Testes automatizados |
| `eslint` | `^8.57.1` | Lint estático |
| `@typescript-eslint/parser` | `^7.18.0` | Parser TS para ESLint |
| `@typescript-eslint/eslint-plugin` | `^7.18.0` | Regras TS para ESLint |
| `eslint-config-prettier` | `^9.1.0` | Compatibilização ESLint + Prettier |
| `prettier` | `^3.4.2` | Formatação de código |
| `@types/node` | `^22.10.1` | Tipagens Node.js |
| `shx` | `^0.4.0` | Comandos shell portáveis em scripts npm |

## Banco de dados

- Provedor atual: SQLite.
- Arquivo de banco principal (por padrão): `prisma/data/dev.db`.
- Arquivo de teste: `prisma/data/test.db`.

Observação:
- O `DATABASE_URL=file:./data/dev.db` é resolvido pelo Prisma relativo ao diretório `prisma/`, por isso o arquivo final fica em `prisma/data/dev.db`.

## Scripts npm e dependências relacionadas

| Script | Dependências principais |
|---|---|
| `npm run dev` | `prisma`, `tsx` |
| `npm run build` | `typescript` |
| `npm run start` | `prisma`, Node.js |
| `npm run lint` | `eslint`, `@typescript-eslint/*` |
| `npm run format` | `prettier` |
| `npm test` | `vitest`, `prisma`, `shx` |

## Atualização de dependências

Fluxo recomendado:
1. Atualizar versões em branch dedicada.
2. Rodar `npm ci`.
3. Validar `npm run lint`, `npm test`, `npm run build`.
4. Revisar `CHANGELOG.md` e abrir PR.
