# Changelog

Todas as mudanças relevantes deste projeto serão documentadas aqui.

## [1.0.1] - 2026-02-17
### Changed
- Reestruturação completa da documentação com guias dedicados de objetivo, dependências, execução, operação e CI/CD.
- README atualizado para atuar como índice central da documentação com quickstart e links para cada guia.
- CONTRIBUTING atualizado para referenciar explicitamente os novos documentos.

## [1.0.2] - 2026-02-17
### Added
- Documentação completa em inglês com guia central (`README.en.md`) e seções dedicadas em `docs/en/`.
### Changed
- `README.md` atualizado com navegação bilíngue PT-BR/EN.

## [1.0.0] - 2026-02-17
### Added
- API Fastify com endpoints de ingestão, consulta de eventos, health e métricas.
- Persistência com Prisma + SQLite.
- Idempotência por `Idempotency-Key` e fallback por hash SHA-256 do payload.
- Worker assíncrono com retry/backoff exponencial e limite de tentativas.
- Observabilidade com logs estruturados e métricas Prometheus customizadas.
- Testes automatizados para idempotência, retry e endpoint `/metrics`.
- Dockerfile multi-stage e `docker-compose.yml`.
- Pipeline CI em GitHub Actions com lint, test, build e publish opcional no GHCR.
- Templates de issue, guia de contribuição e documentação auxiliar de issues/PRs simulados.
