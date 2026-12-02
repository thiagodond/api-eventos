// ============================================================
// DOCUMENTAÇÃO DA API (OpenAPI 3.0)
// Este arquivo descreve a API inteira em um objeto JavaScript.
// O swagger-ui-express lê esse objeto e monta a página /api-docs.
// ============================================================

// ---------- Funções auxiliares ----------
// Elas existem só para não repetir o mesmo trecho em cada endpoint.

// Marca o endpoint como protegido: exige o token JWT (aparece o cadeado no Swagger)
const bearer = [{ bearerAuth: [] }];

// Atalho para referenciar um modelo definido em components.schemas (ex: 'User', 'Event')
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });

// Atalho para dizer que o corpo da requisição/resposta é JSON
const jsonBody = (schema) => ({ 'application/json': { schema } });

// Atalho para descrever uma resposta de erro, sempre no formato { "error": "mensagem" }
const error = (description) => ({ description, content: jsonBody(ref('Error')) });

// Parâmetro de rota, como o :id em /events/:id
const idParam = (description) => ({
  name: 'id',
  in: 'path',
  required: true,
  description,
  schema: { type: 'integer', example: 1 },
});

// Parâmetro de query string, como ?title=api (filtros)
const queryParam = (name, description, schema = { type: 'string' }) => ({
  name,
  in: 'query',
  description,
  schema,
});

// Parâmetros de paginação, reaproveitados em todas as listagens
const paginationParams = [
  queryParam('page', 'Página atual (padrão 1)', { type: 'integer', default: 1 }),
  queryParam('limit', 'Itens por página (padrão 10, máximo 100)', { type: 'integer', default: 10 }),
];

// Resposta padrão das listagens: os itens em "data" e os números de paginação em "pagination"
const listResponse = (itemSchema, description) => ({
  description,
  content: jsonBody({
    type: 'object',
    properties: {
      data: { type: 'array', items: ref(itemSchema) },
      pagination: ref('Pagination'),
    },
  }),
});

// ---------- Trechos compartilhados por PUT e PATCH de /users/{id} ----------
// Os dois métodos fazem a mesma coisa, então o corpo, as respostas e a descrição
// ficam em variáveis para não escrever tudo duas vezes.

const userUpdateBody = {
  required: true,
  content: jsonBody({
    type: 'object',
    properties: {
      name: { type: 'string', example: 'Nome Atualizado' },
      email: { type: 'string', example: 'novo@teste.com' },
      password: { type: 'string', example: 'novaSenha123' },
      role: { type: 'string', enum: ['ADMIN', 'EDITOR', 'USER'], description: 'Somente ADMIN pode alterar' },
    },
  }),
};

const userUpdateResponses = {
  200: { description: 'Usuário atualizado', content: jsonBody(ref('User')) },
  400: error('Dados inválidos'),
  401: error('Token não informado, inválido ou expirado'),
  403: error('Sem permissão para editar este usuário'),
  404: error('Usuário não encontrado'),
  409: error('E-mail já cadastrado'),
};

const userUpdateDescription =
  'ADMIN edita qualquer usuário. EDITOR edita apenas usuários com perfil USER. USER edita apenas o próprio cadastro. Somente ADMIN pode alterar o campo role.';

// ---------- Especificação principal ----------
const swaggerSpec = {
  openapi: '3.0.3', // versão do padrão OpenAPI usada

  // Informações gerais exibidas no topo da página
  info: {
    title: 'API de Gestão de Eventos Acadêmicos',
    version: '1.0.0',
    description:
      'API REST com Node.js, Express e MySQL. Autenticação via JWT e controle de acesso por perfis (ADMIN, EDITOR e USER). ' +
      'Para testar rotas protegidas: faça login em POST /auth/login, copie o token, clique em "Authorize" e cole apenas o token.',
  },

  // Endereço onde a API está rodando (o botão "Try it out" envia as requisições para cá)
  servers: [{ url: 'http://localhost:3000', description: 'Servidor local' }],

  // Grupos em que os endpoints aparecem organizados na página
  tags: [
    { name: 'Autenticação' },
    { name: 'Usuários' },
    { name: 'Eventos' },
    { name: 'Inscrições' },
    { name: 'Certificados' },
  ],

  components: {
    // Define COMO a autenticação funciona: token JWT enviado no cabeçalho Authorization: Bearer <token>
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },

    // Modelos (formato dos dados) usados nas respostas. Cada um é referenciado pelo ref('Nome')
    schemas: {
      // Formato padrão de erro devolvido pelo middleware de erros
      Error: {
        type: 'object',
        properties: { error: { type: 'string', example: 'Mensagem de erro' } },
      },
      // Bloco de paginação devolvido nas listagens
      Pagination: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          total: { type: 'integer', example: 25 },
          totalPages: { type: 'integer', example: 3 },
        },
      },
      // Usuário (repare que não existe campo de senha: ela nunca sai da API)
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Administrador' },
          email: { type: 'string', example: 'admin@teste.com' },
          role: { type: 'string', enum: ['ADMIN', 'EDITOR', 'USER'] },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
      Event: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Semana de Tecnologia' },
          description: { type: 'string', example: 'Palestras e oficinas.' },
          location: { type: 'string', example: 'Auditório Central' },
          event_date: { type: 'string', format: 'date-time' },
          workload_hours: { type: 'integer', example: 8 },
          created_by: { type: 'integer', example: 1 },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      // Inscrição já com nome/e-mail do usuário e título/data do evento (resultado do JOIN)
      Subscription: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          user_id: { type: 'integer', example: 3 },
          event_id: { type: 'integer', example: 1 },
          created_at: { type: 'string', format: 'date-time' },
          user_name: { type: 'string', example: 'Usuário' },
          user_email: { type: 'string', example: 'user@teste.com' },
          event_title: { type: 'string', example: 'Semana de Tecnologia' },
          event_date: { type: 'string', format: 'date-time' },
        },
      },
      // Certificado: dados do certificado, do participante, do evento e o texto pronto
      Certificate: {
        type: 'object',
        properties: {
          certificate: {
            type: 'object',
            properties: {
              id: { type: 'integer', example: 1 },
              code: { type: 'string', example: 'CERT-2026-A1B2C3D4E5' },
              issued_at: { type: 'string', format: 'date-time' },
            },
          },
          participant: {
            type: 'object',
            properties: {
              id: { type: 'integer', example: 3 },
              name: { type: 'string', example: 'Usuário' },
              email: { type: 'string', example: 'user@teste.com' },
            },
          },
          event: {
            type: 'object',
            properties: {
              id: { type: 'integer', example: 1 },
              title: { type: 'string', example: 'Semana de Tecnologia' },
              event_date: { type: 'string', format: 'date-time' },
              workload_hours: { type: 'integer', example: 8 },
            },
          },
          text: {
            type: 'string',
            example: 'Certificamos que Usuário participou do evento "Semana de Tecnologia", com carga horária de 8 horas.',
          },
        },
      },
    },
  },

  // ---------- Endpoints ----------
  // Cada chave é uma URL; dentro dela, os métodos HTTP (get, post, put, patch, delete).
  // "security: bearer" = exige token. Sem essa linha, o endpoint é público.
  paths: {
    // ----- Autenticação -----
    '/auth/login': {
      post: {
        tags: ['Autenticação'],
        summary: 'Login e geração do token JWT',
        requestBody: {
          required: true,
          content: jsonBody({
            type: 'object',
            required: ['email', 'password'],
            properties: {
              email: { type: 'string', example: 'admin@teste.com' },
              password: { type: 'string', example: 'Admin@123' },
            },
          }),
        },
        responses: {
          200: {
            description: 'Login realizado',
            content: jsonBody({
              type: 'object',
              properties: { token: { type: 'string' }, user: ref('User') },
            }),
          },
          400: error('email e password são obrigatórios'),
          401: error('Credenciais inválidas'),
        },
      },
    },

    // ----- Usuários -----
    '/users/register': {
      post: {
        tags: ['Usuários'],
        summary: 'Cadastrar-se no sistema (público)',
        description: 'O cadastro público sempre cria um usuário com perfil USER.',
        requestBody: {
          required: true,
          content: jsonBody({
            type: 'object',
            required: ['name', 'email', 'password'],
            properties: {
              name: { type: 'string', example: 'Thiago' },
              email: { type: 'string', example: 'thiago@teste.com' },
              password: { type: 'string', example: '123456', description: 'Mínimo de 6 caracteres' },
            },
          }),
        },
        responses: {
          201: { description: 'Usuário criado', content: jsonBody(ref('User')) },
          400: error('Dados inválidos'),
          409: error('E-mail já cadastrado'),
        },
      },
    },

    '/users': {
      get: {
        tags: ['Usuários'],
        summary: 'Listar usuários (ADMIN e EDITOR)',
        security: bearer,
        parameters: [
          queryParam('name', 'Filtra por trecho do nome'),
          queryParam('email', 'Filtra por trecho do e-mail'),
          queryParam('role', 'Filtra por perfil', { type: 'string', enum: ['ADMIN', 'EDITOR', 'USER'] }),
          ...paginationParams,
        ],
        responses: {
          200: listResponse('User', 'Lista paginada de usuários'),
          400: error('Filtro inválido'),
          401: error('Token não informado, inválido ou expirado'),
          403: error('Acesso negado para este perfil'),
        },
      },
    },

    '/users/{id}': {
      // PUT e PATCH reaproveitam as variáveis definidas lá em cima
      put: {
        tags: ['Usuários'],
        summary: 'Editar usuário',
        description: userUpdateDescription,
        security: bearer,
        parameters: [idParam('ID do usuário')],
        requestBody: userUpdateBody,
        responses: userUpdateResponses,
      },
      patch: {
        tags: ['Usuários'],
        summary: 'Editar usuário (parcial)',
        description: userUpdateDescription,
        security: bearer,
        parameters: [idParam('ID do usuário')],
        requestBody: userUpdateBody,
        responses: userUpdateResponses,
      },
      delete: {
        tags: ['Usuários'],
        summary: 'Deletar usuário (somente ADMIN)',
        security: bearer,
        parameters: [idParam('ID do usuário')],
        responses: {
          204: { description: 'Usuário removido' }, // 204 = sucesso, sem corpo na resposta
          400: error('ID inválido ou tentativa de deletar a própria conta'),
          401: error('Token não informado, inválido ou expirado'),
          403: error('Acesso negado para este perfil'),
          404: error('Usuário não encontrado'),
        },
      },
    },

    // ----- Eventos -----
    '/events': {
      get: {
        // Sem "security": a listagem de eventos é PÚBLICA, como pede a matriz do enunciado
        tags: ['Eventos'],
        summary: 'Listar e buscar eventos (público)',
        parameters: [
          queryParam('title', 'Filtra por trecho do título'),
          queryParam('location', 'Filtra por trecho do local'),
          queryParam('dateFrom', 'Eventos a partir desta data (ex: 2026-12-01)'),
          queryParam('dateTo', 'Eventos até esta data (ex: 2026-12-31)'),
          ...paginationParams,
        ],
        responses: {
          200: listResponse('Event', 'Lista paginada de eventos'),
        },
      },
      post: {
        tags: ['Eventos'],
        summary: 'Criar evento (ADMIN e EDITOR)',
        security: bearer,
        requestBody: {
          required: true,
          content: jsonBody({
            type: 'object',
            required: ['title', 'event_date'], // campos obrigatórios
            properties: {
              title: { type: 'string', example: 'Hackathon Universitário' },
              description: { type: 'string', example: 'Maratona de programação de 24 horas.' },
              location: { type: 'string', example: 'Laboratório 1' },
              event_date: { type: 'string', example: '2026-12-20 09:00:00' },
              workload_hours: { type: 'integer', example: 24 },
            },
          }),
        },
        responses: {
          201: { description: 'Evento criado', content: jsonBody(ref('Event')) },
          400: error('Dados inválidos'),
          401: error('Token não informado, inválido ou expirado'),
          403: error('Acesso negado para este perfil'),
        },
      },
    },

    '/events/{id}': {
      get: {
        tags: ['Eventos'],
        summary: 'Buscar evento por ID (público)',
        parameters: [idParam('ID do evento')],
        responses: {
          200: { description: 'Evento encontrado', content: jsonBody(ref('Event')) },
          400: error('ID inválido'),
          404: error('Evento não encontrado'),
        },
      },
      put: {
        tags: ['Eventos'],
        summary: 'Editar evento (ADMIN e EDITOR)',
        description: 'Aceita atualização parcial: envie apenas os campos que mudam.',
        security: bearer,
        parameters: [idParam('ID do evento')],
        requestBody: {
          required: true,
          content: jsonBody({
            type: 'object',
            properties: {
              title: { type: 'string', example: 'Novo título' },
              description: { type: 'string' },
              location: { type: 'string', example: 'Auditório Central' },
              event_date: { type: 'string', example: '2026-12-21 10:00:00' },
              workload_hours: { type: 'integer', example: 8 },
            },
          }),
        },
        responses: {
          200: { description: 'Evento atualizado', content: jsonBody(ref('Event')) },
          400: error('Dados inválidos'),
          401: error('Token não informado, inválido ou expirado'),
          403: error('Acesso negado para este perfil'),
          404: error('Evento não encontrado'),
        },
      },
      delete: {
        tags: ['Eventos'],
        summary: 'Deletar evento (somente ADMIN)',
        security: bearer,
        parameters: [idParam('ID do evento')],
        responses: {
          204: { description: 'Evento removido' },
          400: error('ID inválido'),
          401: error('Token não informado, inválido ou expirado'),
          403: error('Acesso negado para este perfil'),
          404: error('Evento não encontrado'),
        },
      },
    },

    // ----- Inscrições -----
    '/subscriptions': {
      post: {
        tags: ['Inscrições'],
        summary: 'Inscrever-se em um evento (ADMIN, EDITOR e USER)',
        description: 'A inscrição é sempre do usuário logado: o user_id vem do token.',
        security: bearer,
        requestBody: {
          required: true,
          content: jsonBody({
            type: 'object',
            required: ['event_id'],
            properties: { event_id: { type: 'integer', example: 1 } },
          }),
        },
        responses: {
          201: { description: 'Inscrição criada', content: jsonBody(ref('Subscription')) },
          400: error('event_id inválido ou ausente'),
          401: error('Token não informado, inválido ou expirado'),
          404: error('Evento não encontrado'),
          409: error('Você já está inscrito neste evento'), // 409 = conflito (inscrição duplicada)
        },
      },
      get: {
        tags: ['Inscrições'],
        summary: 'Listar inscrições',
        description: 'ADMIN e EDITOR veem todas as inscrições. USER vê apenas as suas.',
        security: bearer,
        parameters: [
          queryParam('event_id', 'Filtra por evento', { type: 'integer' }),
          queryParam('user_id', 'Filtra por usuário (ignorado para USER)', { type: 'integer' }),
          ...paginationParams,
        ],
        responses: {
          200: listResponse('Subscription', 'Lista paginada de inscrições'),
          401: error('Token não informado, inválido ou expirado'),
        },
      },
    },

    // ----- Certificados -----
    '/certificates/{id}': {
      get: {
        tags: ['Certificados'],
        summary: 'Emitir / baixar certificado',
        description:
          'O id é o da INSCRIÇÃO. O certificado é emitido na primeira consulta e reaproveitado nas seguintes. ' +
          'ADMIN e EDITOR acessam qualquer um. USER acessa apenas os das suas inscrições.',
        security: bearer,
        parameters: [idParam('ID da inscrição')],
        responses: {
          200: { description: 'Certificado', content: jsonBody(ref('Certificate')) },
          400: error('ID inválido'),
          401: error('Token não informado, inválido ou expirado'),
          403: error('Você só pode acessar certificados das suas inscrições'),
          404: error('Inscrição não encontrada'),
        },
      },
    },
  },
};

module.exports = swaggerSpec;