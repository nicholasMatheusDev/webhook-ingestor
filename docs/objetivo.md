# Objetivo do projeto

## Contexto

Sistemas que consomem webhooks precisam lidar com 3 problemas clássicos:
- reentrega de eventos (duplicidade),
- falhas transitórias no processamento,
- baixa visibilidade operacional.

O `webhook-ingestor` implementa uma solução simples e funcional para esse cenário, com foco em robustez e facilidade de operação.

## Objetivo principal

Entregar um microserviço capaz de:
- receber webhooks de múltiplas fontes,
- persistir eventos com idempotência,
- processar eventos assíncronamente com política de retry/backoff,
- disponibilizar observabilidade mínima obrigatória (logs e métricas),
- rodar localmente, em Docker e em pipeline CI/CD.

## Objetivos funcionais

1. API HTTP para ingestão e consulta de eventos.
2. Persistência em banco relacional via Prisma (SQLite neste projeto).
3. Idempotência por:
- `source + Idempotency-Key` quando header existir,
- `source + payloadHash` como fallback.
4. Worker assíncrono com:
- seleção periódica de eventos elegíveis,
- retry exponencial,
- limite máximo de tentativas.
5. Processador de eventos com comportamentos previsíveis para testes:
- `test`: sucesso sempre,
- `flaky`: falha 2 vezes e depois sucesso,
- demais fontes: regra determinística por hash.

## Objetivos não funcionais

- Código em TypeScript com tipagem estrita.
- Logs estruturados em JSON.
- Métricas Prometheus em endpoint dedicado.
- Lint, formatação e testes automatizados.
- Pipeline de CI no GitHub Actions.

## Limites conhecidos do escopo atual

- Banco SQLite (adequado para dev/lab e pequenos cenários).
- Sem dead-letter queue dedicada para falhas finais.
- Sem autenticação/autorização de chamadas HTTP.

Esses pontos podem ser evoluídos em versões futuras.
