# Project dependencies

## Environment dependencies

- Node.js `20+`
- npm `10+`
- Docker and Docker Compose (optional)

## Runtime dependencies

| Package | Version | Role |
|---|---:|---|
| `fastify` | `^4.28.1` | HTTP server |
| `@prisma/client` | `^5.22.0` | ORM client |
| `prisma` | `^5.22.0` | Schema/DB sync CLI |
| `prom-client` | `^15.1.3` | Prometheus custom metrics |

## Development dependencies

| Package | Version | Role |
|---|---:|---|
| `typescript` | `^5.7.2` | TS -> JS compilation |
| `tsx` | `^4.19.2` | TypeScript runtime in dev |
| `vitest` | `^2.1.8` | Automated tests |
| `eslint` | `^8.57.1` | Static linting |
| `@typescript-eslint/parser` | `^7.18.0` | ESLint TS parser |
| `@typescript-eslint/eslint-plugin` | `^7.18.0` | TS lint rules |
| `eslint-config-prettier` | `^9.1.0` | ESLint/Prettier compatibility |
| `prettier` | `^3.4.2` | Code formatting |
| `@types/node` | `^22.10.1` | Node.js type definitions |
| `shx` | `^0.4.0` | Portable shell utilities in npm scripts |

## Database

- Current provider: SQLite.
- Main DB file (default): `prisma/data/dev.db`.
- Test DB file: `prisma/data/test.db`.

Note:
- `DATABASE_URL=file:./data/dev.db` is resolved by Prisma relative to the `prisma/` directory.
