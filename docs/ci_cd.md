# CI/CD

## Workflow principal

Arquivo: `.github/workflows/ci.yml`

## Gatilhos

- `pull_request`
- `push` na branch `main`

## Job `ci`

Executa em `ubuntu-latest` e valida a qualidade do projeto:

1. checkout do código
2. setup Node.js 20
3. `npm ci`
4. `npm run lint`
5. `npm test`
6. `npm run build`

Objetivo:
- bloquear merges com regressão de lint, testes ou build.

## Job `docker` (publish GHCR)

Condição:
- executa apenas em `push` para `main`
- depende do sucesso do job `ci`

Passos:
1. checkout
2. setup buildx
3. login no `ghcr.io`
4. geração de tags/labels (`latest` e `sha`)
5. build e push da imagem

Permissões necessárias:
- `contents: read`
- `packages: write`

## Como validar CI localmente antes do push

```bash
npm ci
npm run lint
npm test
npm run build
```

## Badge

README usa o badge:

```text
https://github.com/SEU_USUARIO/webhook-ingestor/actions/workflows/ci.yml/badge.svg
```

Substitua `SEU_USUARIO` pelo owner real do repositório para exibir status correto.
