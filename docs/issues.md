# Backlog de Issues

## DONE
1. **#1 Implementar API base de webhooks**
- Status: DONE
- Resultado: Endpoint `POST /v1/webhooks/:source` com persistência e idempotência.

2. **#2 Criar worker com retry/backoff**
- Status: DONE
- Resultado: Loop de processamento assíncrono com policy exponencial e limite de 5 tentativas.

3. **#3 Expor observabilidade mínima**
- Status: DONE
- Resultado: Logs JSON + endpoint `/metrics` com métricas customizadas para ingestão e processamento.

## TODO
4. **#4 Dead-letter queue para falhas finais**
- Status: TODO
- Objetivo: Encaminhar eventos após `FAILED` final para uma fila de análise.

5. **#5 Dashboard Grafana padrão**
- Status: TODO
- Objetivo: Entregar dashboard pronto com latência, taxa de erro e retries.

6. **#6 Suporte a Postgres para produção**
- Status: TODO
- Objetivo: Adicionar configuração multi-ambiente para SQLite (dev) e Postgres (prod).
