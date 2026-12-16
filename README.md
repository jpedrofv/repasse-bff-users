# repasse-bff-users

[![CI](https://github.com/jpedrofv/repasse-bff-users/actions/workflows/ci.yml/badge.svg)](https://github.com/jpedrofv/repasse-bff-users/actions/workflows/ci.yml)

Backend for Frontend do domínio de usuários: a API que o front do Repasse usa para cadastro, login e perfil.

**Tecnologias:** NestJS e JWT.

## Responsabilidade

- Receber o cadastro e validar os dados, com mensagens prontas para a tela.
- Fazer o login e emitir o JWT, válido por 1 hora.
- Dar a cada usuário acesso somente ao próprio perfil: o id vem sempre do token.
- Listar quem pode receber um pagamento, sem expor o e-mail dessas pessoas.

Este BFF **não** guarda dados. Usuários, contas e senhas ficam no [repasse-users-service](https://github.com/jpedrofv/repasse-users-service).

## API

As rotas com 🔒 exigem `Authorization: Bearer <token>`.

| Rota | Descrição |
| --- | --- |
| `POST /api/users` | Cria usuário e conta: `name`, `email`, `password` |
| `POST /api/auth/login` | Recebe `email` e `password`, devolve `accessToken` e `user` |
| `GET /api/users/me` 🔒 | Dados do usuário logado |
| `PUT /api/users/me` 🔒 | Altera `name`, `email` e, se enviada, `password` |
| `GET /api/users/recipients` 🔒 | Os outros usuários, com id, nome e conta |

## Como rodar

O [repasse-users-service](https://github.com/jpedrofv/repasse-users-service#como-rodar) precisa estar no ar.

Com Docker:

```bash
docker network create repasse   # só na primeira vez
docker compose up --build
```

Ou com Node 22: copie `.env.example` para `.env` e rode

```bash
npm ci
npm run start:dev
```

O BFF responde em http://localhost:3001.

| Variável | Exemplo | Descrição |
| --- | --- | --- |
| `PORT` | `3001` | Porta HTTP |
| `USERS_SERVICE_URL` | `http://localhost:8081` | Endereço do users-service (obrigatória) |
| `JWT_SECRET` | | Segredo que assina o token (obrigatória). Precisa ser igual ao do [repasse-bff-payments](https://github.com/jpedrofv/repasse-bff-payments) |

O `docker-compose.yml` traz um `JWT_SECRET` só para desenvolvimento. Defina a variável no ambiente para trocá-lo.

## Testes

```bash
npm test
```

## Limitações conhecidas

- O login não limita tentativas.
- Trocar a senha não invalida os tokens já emitidos.
- A lista de destinatários não é paginada.

## Ecossistema Repasse

O Repasse é um ecossistema de pagamentos para demonstração. Cada componente tem o próprio repositório:

| Repositório | Responsabilidade |
| --- | --- |
| [repasse-web-client](https://github.com/jpedrofv/repasse-web-client) | Interface web em React |
| **repasse-bff-users** (este) | BFF do domínio de usuários: cadastro, login e perfil |
| [repasse-users-service](https://github.com/jpedrofv/repasse-users-service) | CRUD de usuários e contas, com banco H2 |
| [repasse-bff-payments](https://github.com/jpedrofv/repasse-bff-payments) | BFF do domínio de pagamentos: consulta e solicitação |
| [repasse-payment-solicitation-service](https://github.com/jpedrofv/repasse-payment-solicitation-service) | Publica as solicitações de pagamento na fila |
| [repasse-payments-service](https://github.com/jpedrofv/repasse-payments-service) | Consome a fila e guarda os pagamentos, com banco H2 e RabbitMQ |

Para subir tudo de uma vez, siga o README do [repasse-web-client](https://github.com/jpedrofv/repasse-web-client#como-rodar-o-ecossistema-completo).

> Projeto de estudo. Não movimenta dinheiro real e não controla saldo.
