# API de Gestão de Eventos Acadêmicos

API REST para gerenciar eventos, usuários, inscrições e certificados de uma universidade, com autenticação JWT e controle de acesso por perfis (RBAC).

**Autor:** Thiago Dond Ferreira Barbosa

## Tecnologias

- Node.js e Express
- MySQL (mysql2)
- JWT (jsonwebtoken) e bcryptjs
- express-validator
- Swagger / OpenAPI 3.0
- Postman

## Como executar

Pré-requisitos: Node.js (LTS) e MySQL (ou XAMPP).

1. Clone o repositório e entre na pasta:
   ```bash
   git clone https://github.com/thiagodond/api-eventos.git
   cd api-eventos
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie o banco executando o script `database.sql` no MySQL Workbench ou no phpMyAdmin. Ele cria o banco `eventos_db`, as tabelas e três eventos de exemplo.
4. Copie `.env.example` para `.env` e ajuste usuário e senha do MySQL e o `JWT_SECRET`.
5. Crie os usuários de exemplo (uma única vez):
   ```bash
   node seed.js
   ```
6. Suba a API:
   ```bash
   npm run dev
   ```

- API: http://localhost:3000
- Documentação Swagger: http://localhost:3000/api-docs

## Usuários de exemplo

| Perfil | E-mail | Senha |
|---|---|---|
| ADMIN | admin@teste.com | Admin@123 |
| EDITOR | editor@teste.com | Editor@123 |
| USER | user@teste.com | User@123 |

Login em `POST /auth/login`. O token retornado deve ser enviado no cabeçalho `Authorization: Bearer <token>`.

## Matriz de permissões (RBAC)

| Endpoint | Método | ADMIN | EDITOR | USER | Público |
|---|---|---|---|---|---|
| /events | GET | ✓ | ✓ | ✓ | ✓ |
| /events | POST | ✓ | ✓ | ✖ | ✖ |
| /events/:id | PUT | ✓ | ✓ | ✖ | ✖ |
| /events/:id | DELETE | ✓ | ✖ | ✖ | ✖ |
| /users/register | POST | ✓ | ✓ | ✓ | ✓ |
| /users | GET | ✓ | ✓ | ✖ | ✖ |
| /users/:id | PUT / PATCH | ✓ | ✓ (apenas perfil USER) | ✓ (apenas o próprio) | ✖ |
| /users/:id | DELETE | ✓ | ✖ | ✖ | ✖ |
| /subscriptions | POST | ✓ | ✓ | ✓ | ✖ |
| /subscriptions | GET | ✓ (todas) | ✓ (todas) | ✓ (apenas as suas) | ✖ |
| /certificates/:id | GET | ✓ | ✓ | ✓ (apenas das suas inscrições) | ✖ |

## Arquitetura em camadas

```
src/
  config/        conexão com o MySQL e especificação Swagger
  routes/        URLs, middlewares de JWT, perfil e validação
  validators/    regras do express-validator
  controllers/   recebem a requisição e devolvem a resposta
  services/      regras de negócio
  repositories/  único lugar com SQL
  middlewares/   JWT, RBAC, validação e tratamento de erros
  utils/         AppError
  app.js
server.js
seed.js
database.sql
```

Fluxo de uma requisição:
`Rota → JWT → perfil (RBAC) → validação → Controller → Service → Repository → MySQL`

## Validação e tratamento de exceções

Os dados são validados com express-validator antes de chegar ao controller. Todo erro passa por um middleware central e sai sempre no mesmo formato:

```json
{
  "error": "Dados inválidos",
  "details": [
    { "field": "workload_hours", "message": "workload_hours deve ser um inteiro entre 1 e 1000" }
  ]
}
```

| Status | Significado |
|---|---|
| 400 | Dados inválidos ou JSON malformado |
| 401 | Token ausente, inválido ou expirado |
| 403 | Perfil sem permissão |
| 404 | Recurso não encontrado |
| 409 | Conflito (e-mail ou inscrição duplicados) |
| 500 | Erro interno (sem detalhes expostos ao cliente) |

## Filtros e paginação

- Eventos: `GET /events?title=api&location=lab&dateFrom=2026-12-01&dateTo=2026-12-31&page=1&limit=10`
- Usuários: `GET /users?name=ana&role=USER&page=1&limit=10`
- Inscrições: `GET /subscriptions?event_id=1&page=1&limit=10`

As listagens retornam `data` e `pagination` (`page`, `limit`, `total`, `totalPages`).

## Documentação e testes

- **Swagger:** http://localhost:3000/api-docs (a especificação está em `src/config/swagger.js`).
- **Postman:** importe o arquivo da pasta `postman/` (botão Import). Depois crie um ambiente com duas variáveis: `baseUrl` = `http://localhost:3000` e `token` (vazia), e selecione-o. Rode um dos requests de login primeiro: o script grava o token no ambiente automaticamente.

## Decisões de projeto

- O cadastro público sempre cria perfil USER. Somente o ADMIN altera o campo `role`.
- A inscrição é sempre do usuário logado: o `user_id` vem do token, nunca do corpo da requisição.
- O certificado é emitido na primeira consulta e reaproveitado nas seguintes. O `:id` de `/certificates/:id` é o id da inscrição.
- Senhas são armazenadas com hash bcrypt e nunca retornam nas respostas.
- Todo SQL usa consultas parametrizadas (proteção contra SQL Injection).

## Questões para discussão

**Escalabilidade.** A API não guarda sessão em memória (JWT stateless), então pode rodar em várias instâncias atrás de um balanceador. O pool de conexões e a paginação limitam a carga no banco. Para crescer mais: índices nas colunas filtradas, cache de listagens públicas e réplicas de leitura.

**Segurança.** JWT com expiração, senhas com bcrypt, RBAC em duas etapas (perfil na rota e regra do alvo no service), validação de entrada, consultas parametrizadas e erros internos sem detalhes. Para produção: HTTPS, rate limiting contra força bruta, `helmet`, CORS restrito aos domínios do front e segredos fora do repositório.

**Manutenção.** Camadas separadas: uma regra muda no service, o SQL no repository e a validação no validator, sem efeito cascata. Trocar de banco afeta só os repositories. O Swagger mantém o contrato da API documentado.

**Integração com web e mobile.** A API devolve JSON, usa códigos HTTP padronizados e tem CORS habilitado. O app faz login, guarda o token e o envia no cabeçalho `Authorization`. O campo `details` dos erros permite mostrar a mensagem no campo certo do formulário.

## Melhorias futuras

Testes automatizados, refresh token, emissão do certificado em PDF, exigir que o evento já tenha ocorrido para emitir o certificado e Docker para subir API e banco juntos.